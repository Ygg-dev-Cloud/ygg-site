/* ============================================================
   YGG FORGE — Interactive Neural Vortex (WebGL)
   Black background, terracotta neural threads (Forge identity).
   Drives the hero (#vortex) AND any [data-vortex] mini-canvas
   (e.g. the contact panel) so the vortex "breathes" through the page.
   Each instance has its own GL context + rAF, paused when offscreen.
   ============================================================ */
(function () {
  "use strict";
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const VS = "precision mediump float; attribute vec2 a_position; varying vec2 vUv;" +
    "void main(){ vUv = .5 * (a_position + 1.); gl_Position = vec4(a_position, 0.0, 1.0); }";

  // Forge palette: terracotta #B3543A → #D67D5F + deep ember
  const FS = "precision mediump float; varying vec2 vUv;" +
    "uniform float u_time; uniform float u_ratio; uniform vec2 u_pointer_position; uniform float u_scroll_progress; uniform float u_intensity;" +
    "vec2 rotate(vec2 uv, float th){ return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv; }" +
    "float neuro_shape(vec2 uv, float t, float p){" +
    "  vec2 sine_acc = vec2(0.); vec2 res = vec2(0.); float scale = 8.;" +
    "  for(int j = 0; j < 15; j++){" +
    "    uv = rotate(uv, 1.); sine_acc = rotate(sine_acc, 1.);" +
    "    vec2 layer = uv * scale + float(j) + sine_acc - t;" +
    "    sine_acc += sin(layer) + 2.4 * p;" +
    "    res += (.5 + .5 * cos(layer)) / scale;" +
    "    scale *= 1.2;" +
    "  } return res.x + res.y; }" +
    "void main(){" +
    "  vec2 uv = .5 * vUv; uv.x *= u_ratio;" +
    "  vec2 pointer = vUv - u_pointer_position; pointer.x *= u_ratio;" +
    "  float p = clamp(length(pointer), 0., 1.); p = .5 * pow(1. - p, 2.);" +
    "  float t = .001 * u_time;" +
    "  float noise = neuro_shape(uv, t, p);" +
    "  noise = 1.25 * pow(noise, 3.); noise += pow(noise, 10.); noise = max(.0, noise - .42);" +
    "  noise *= (1. - 0.82 * length(vUv - .5));" +
    "  noise *= u_intensity;" +
    "  vec3 color = vec3(0.70, 0.33, 0.23);" +
    "  color = mix(color, vec3(0.85, 0.50, 0.38), 0.34 + 0.16 * sin(2.0 * u_scroll_progress + 1.2));" +
    "  color += vec3(0.34, 0.13, 0.05) * sin(2.0 * u_scroll_progress + 1.5);" +
    "  color = color * noise;" +
    "  gl_FragColor = vec4(color, noise);" +
    "}";

  function initVortex(canvas, opts) {
    opts = opts || {};
    const host = canvas.parentElement;
    let gl;
    try {
      gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false, antialias: true })
        || canvas.getContext("experimental-webgl", { alpha: true, premultipliedAlpha: false });
    } catch (e) { /* noop */ }
    if (!gl) { host.classList.add("no-webgl"); return; }

    function compile(src, type) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.warn("[vortex] shader:", gl.getShaderInfoLog(s)); gl.deleteShader(s); return null;
      }
      return s;
    }
    const vsh = compile(VS, gl.VERTEX_SHADER);
    const fsh = compile(FS, gl.FRAGMENT_SHADER);
    if (!vsh || !fsh) { host.classList.add("no-webgl"); return; }

    const prog = gl.createProgram();
    gl.attachShader(prog, vsh); gl.attachShader(prog, fsh); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { host.classList.add("no-webgl"); return; }
    gl.useProgram(prog);

    const verts = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a_position");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, "u_time");
    const uRatio = gl.getUniformLocation(prog, "u_ratio");
    const uPtr = gl.getUniformLocation(prog, "u_pointer_position");
    const uScroll = gl.getUniformLocation(prog, "u_scroll_progress");
    const uIntensity = gl.getUniformLocation(prog, "u_intensity");
    gl.uniform1f(uIntensity, opts.intensity == null ? 1.0 : opts.intensity);

    const ptr = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(uRatio, canvas.width / canvas.height);
    }
    resize();
    let rt;
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 120); });
    setTimeout(resize, 220);
    setTimeout(resize, 700);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize);

    function move(e) {
      const r = canvas.getBoundingClientRect();
      ptr.tx = (e.clientX - r.left);
      ptr.ty = (e.clientY - r.top);
    }
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("touchmove", (e) => { if (e.touches[0]) move(e.touches[0]); }, { passive: true });

    let raf = 0, running = true;
    function frame() {
      const now = performance.now();
      const r = canvas.getBoundingClientRect();
      ptr.x += (ptr.tx - ptr.x) * 0.16;
      ptr.y += (ptr.ty - ptr.y) * 0.16;
      gl.uniform1f(uTime, reduce ? 9000 : now);
      gl.uniform2f(uPtr, ptr.x / Math.max(1, r.width), 1 - ptr.y / Math.max(1, r.height));
      gl.uniform1f(uScroll, window.pageYOffset / (2 * Math.max(1, window.innerHeight)));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!reduce && running) raf = requestAnimationFrame(frame);
    }
    frame();

    if ("IntersectionObserver" in window && !reduce) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          const was = running; running = en.isIntersecting;
          if (running && !was) { cancelAnimationFrame(raf); frame(); }
        });
      }, { threshold: 0 });
      io.observe(host);
    }
  }

  function boot() {
    const hero = document.getElementById("vortex");
    if (hero) initVortex(hero, { intensity: 1.0 });
    document.querySelectorAll("[data-vortex]").forEach((c) => {
      if (c.id === "vortex") return;
      initVortex(c, { intensity: 1.15 });
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
