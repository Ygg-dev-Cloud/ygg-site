/* ======================================================================
   YGG — Hero canvas
   Território expressivo: dithering em pontos + curva de crescimento ascendente
   com nós + "magnetic lens" no hover. Respeita prefers-reduced-motion.
   Spec: Fase 6 — Direção de Arte (Notion).
   ====================================================================== */
(function () {
  "use strict";

  var canvas = document.getElementById("heroCanvas");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var W = 0, H = 0;
  var dots = [];
  var GAP = 26;           // espaçamento da grade de dithering
  var ACCENT = "#378ADD"; // azul apex (dark)
  var INK = "#ffffff";

  var mouse = { x: -9999, y: -9999, active: false };
  var LENS_R = 130;       // raio do magnetic lens
  var startTime = null;
  var GROW_DUR = 2400;    // ms — linha desenha base→topo
  var nodes = [];         // nós na curva

  function rand(a, b) { return a + Math.random() * (b - a); }

  function buildDots() {
    dots = [];
    var cols = Math.ceil(W / GAP) + 1;
    var rows = Math.ceil(H / GAP) + 1;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var x = c * GAP;
        var y = r * GAP;
        // densidade diagonal ascendente: mais denso à direita / base
        var diag = (x / W) * 0.6 + (y / H) * 0.4;
        // probabilidade de existir o ponto (dithering)
        if (Math.random() > diag * 0.85 + 0.12) continue;
        dots.push({
          x: x, y: y,
          base: rand(0.6, 1.7),       // raio base
          amp: rand(0.25, 0.9),       // amplitude do "respiro"
          phase: rand(0, Math.PI * 2),
          diag: diag
        });
      }
    }
  }

  function buildCurve() {
    // curva diagonal ascendente (leitura de gráfico de crescimento) com nós
    nodes = [];
    var n = 6;
    for (var i = 0; i <= n; i++) {
      var t = i / n;
      var x = W * (0.08 + t * 0.86);
      var jitter = (i === 0 || i === n) ? 0 : rand(-0.04, 0.02);
      var y = H * (0.86 - t * 0.62 + jitter);
      nodes.push({ x: x, y: y });
    }
  }

  function resize() {
    var rect = canvas.getBoundingClientRect();
    W = rect.width; H = rect.height;
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    buildDots();
    buildCurve();
  }

  function drawDots(time) {
    for (var i = 0; i < dots.length; i++) {
      var d = dots[i];
      // respiro sutil em onda diagonal (~3.8s)
      var wave = Math.sin(time / 3800 * Math.PI * 2 + d.phase + d.diag * 3);
      var rad = d.base + (reduceMotion ? 0 : wave * d.amp * 0.6);
      var alpha = 0.18 + d.diag * 0.4;

      // magnetic lens: pontos perto do cursor incham e escurecem (tinta cheia)
      if (mouse.active && finePointer) {
        var dx = d.x - mouse.x, dy = d.y - mouse.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < LENS_R) {
          var f = 1 - dist / LENS_R;     // 0..1
          rad += f * 2.6;
          alpha = Math.min(1, alpha + f * 0.6);
        }
      }

      ctx.beginPath();
      ctx.fillStyle = "rgba(55,138,221," + alpha.toFixed(3) + ")";
      ctx.arc(d.x, d.y, Math.max(0.4, rad), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawCurve(progress, time) {
    if (nodes.length < 2) return;
    // quanto da curva desenhar (0..1)
    var total = nodes.length - 1;
    var drawn = progress * total;

    ctx.lineWidth = 1.6;
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath();
    ctx.moveTo(nodes[0].x, nodes[0].y);
    for (var i = 1; i < nodes.length; i++) {
      var seg = drawn - (i - 1);
      if (seg <= 0) break;
      var p0 = nodes[i - 1], p1 = nodes[i];
      var f = Math.min(1, seg);
      ctx.lineTo(p0.x + (p1.x - p0.x) * f, p0.y + (p1.y - p0.y) * f);
    }
    ctx.stroke();

    // nós acendem conforme a linha passa
    for (var j = 0; j < nodes.length; j++) {
      if (j > drawn + 0.001) break;
      var pulse = reduceMotion ? 0 : Math.sin(time / 1500 + j) * 0.6 + 0.6;
      ctx.beginPath();
      ctx.fillStyle = ACCENT;
      ctx.arc(nodes[j].x, nodes[j].y, 3 + pulse * 0.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.strokeStyle = "rgba(255,255,255,0.5)";
      ctx.lineWidth = 1;
      ctx.arc(nodes[j].x, nodes[j].y, 6, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawPackets(time) {
    if (reduceMotion || nodes.length < 2) return;
    // pacotes viajantes sobem a curva (período 7s) com fade nas pontas
    var period = 7000;
    var count = 2;
    for (var k = 0; k < count; k++) {
      var t = ((time + k * period / count) % period) / period; // 0..1
      var total = nodes.length - 1;
      var seg = t * total;
      var idx = Math.floor(seg);
      if (idx >= total) idx = total - 1;
      var f = seg - idx;
      var p0 = nodes[idx], p1 = nodes[idx + 1];
      var x = p0.x + (p1.x - p0.x) * f;
      var y = p0.y + (p1.y - p0.y) * f;
      var fade = Math.sin(t * Math.PI); // fade nas pontas
      ctx.beginPath();
      ctx.fillStyle = "rgba(255,255,255," + (fade * 0.9).toFixed(3) + ")";
      ctx.arc(x, y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function frame(now) {
    if (startTime === null) startTime = now;
    var elapsed = now - startTime;
    var progress = reduceMotion ? 1 : Math.min(1, easeOutCubic(elapsed / GROW_DUR));

    ctx.clearRect(0, 0, W, H);
    drawDots(now);
    drawCurve(progress, now);
    drawPackets(now);

    if (!reduceMotion) requestAnimationFrame(frame);
  }

  function easeOutCubic(t) { t = Math.min(1, t); return 1 - Math.pow(1 - t, 3); }

  // ---- eventos ----
  if (finePointer && !reduceMotion) {
    canvas.parentElement.addEventListener("mousemove", function (e) {
      var rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    });
    canvas.parentElement.addEventListener("mouseleave", function () {
      mouse.active = false; mouse.x = -9999; mouse.y = -9999;
    });
  }

  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { resize(); if (reduceMotion) frame(performance.now()); }, 180);
  });

  // init
  resize();
  if (reduceMotion) {
    frame(performance.now()); // estado estático
  } else {
    requestAnimationFrame(frame);
  }
})();
