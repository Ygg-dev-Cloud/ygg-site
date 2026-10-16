/* ============================================================
   YGG CLOUD — "Dotted Surface" (Three.js)
   A perspective grid of dots rippling like an ocean/data surface.
   Black background, dots in the Cloud brand blue (#378ADD).
   Ported from the React/three component to scoped vanilla JS:
   sized to the .hero container (not the window), paused offscreen.
   ============================================================ */
(function () {
  "use strict";
  function boot() {
    const host = document.getElementById("dotted-surface");
    if (!host) return;
    if (typeof THREE === "undefined") { host.classList.add("no-webgl"); return; }
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const SEPARATION = 150, AMOUNTX = 40, AMOUNTY = 60;
    const BLUE = new THREE.Color(0x378add);

    function size() {
      return {
        w: Math.max(1, host.clientWidth || window.innerWidth),
        h: Math.max(1, host.clientHeight || window.innerHeight),
      };
    }

    const scene = new THREE.Scene();
    // fog fades distant dots into the black abyss
    scene.fog = new THREE.Fog(0x05080d, 1600, 5200);
    if (document.documentElement.getAttribute("data-theme") === "light") {
      scene.fog.color.set(0xeaf1f8);
    }
    window.YGGCloudSurface = {
      setFog: function (hex) { if (scene.fog) scene.fog.color.set(hex); }
    };

    let { w, h } = size();
    const camera = new THREE.PerspectiveCamera(60, w / h, 1, 10000);
    camera.position.set(0, 320, 1180);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch (e) { host.classList.add("no-webgl"); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    // build the dot grid on the XZ plane (Y animated)
    const positions = [];
    for (let ix = 0; ix < AMOUNTX; ix++) {
      for (let iy = 0; iy < AMOUNTY; iy++) {
        const x = ix * SEPARATION - (AMOUNTX * SEPARATION) / 2;
        const z = iy * SEPARATION - (AMOUNTY * SEPARATION) / 2;
        positions.push(x, 0, z);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: BLUE,
      size: 7.5,
      transparent: true,
      opacity: 0.92,
      sizeAttenuation: true,
      depthWrite: false,
    });
    const points = new THREE.Points(geometry, material);
    scene.add(points);

    // subtle mouse parallax on the camera (serene, slow)
    const aim = { x: 0, y: 320, tx: 0, ty: 320 };
    window.addEventListener("pointermove", (e) => {
      const r = renderer.domElement.getBoundingClientRect();
      const nx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
      const ny = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
      aim.tx = nx * 220;
      aim.ty = 320 - ny * 120;
    }, { passive: true });

    let count = 0, raf = 0, running = true;
    const posAttr = geometry.attributes.position;
    const arr = posAttr.array;

    function render() {
      let i = 0;
      for (let ix = 0; ix < AMOUNTX; ix++) {
        for (let iy = 0; iy < AMOUNTY; iy++) {
          const index = i * 3;
          arr[index + 1] =
            Math.sin((ix + count) * 0.3) * 50 +
            Math.sin((iy + count) * 0.5) * 50;
          i++;
        }
      }
      posAttr.needsUpdate = true;
      aim.x += (aim.tx - aim.x) * 0.04;
      aim.y += (aim.ty - aim.y) * 0.04;
      camera.position.x = aim.x;
      camera.position.y = aim.y;
      camera.lookAt(0, -40, 0);
      renderer.render(scene, camera);
      count += 0.04; // metade da velocidade — ondas mais lentas/serenas
    }

    function loop() {
      render();
      if (!reduce && running) raf = requestAnimationFrame(loop);
    }
    if (reduce) { render(); } else { loop(); }

    let rt;
    function onResize() {
      const s = size();
      camera.aspect = s.w / s.h;
      camera.updateProjectionMatrix();
      renderer.setSize(s.w, s.h);
    }
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(onResize, 120); });
    setTimeout(onResize, 240);
    setTimeout(onResize, 760);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(onResize);

    if ("IntersectionObserver" in window && !reduce) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          const was = running; running = en.isIntersecting;
          if (running && !was) { cancelAnimationFrame(raf); loop(); }
        });
      }, { threshold: 0 });
      io.observe(host);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
