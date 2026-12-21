/* ======================================================================
   YGG v2 — hero-dither.js
   Canvas território expressivo: grade dithering ascendente (terreno/dados)
   + constelação Yggdrasil + linha de crescimento com nós + pacotes
   + "magnetic lens" no cursor + cruzetas HUD + varredura.
   Respeita prefers-reduced-motion e só faz hover com ponteiro fino.
   ====================================================================== */
(function () {
  "use strict";

  var canvas = document.getElementById("heroCanvas");
  if (!canvas) return;
  var ctx = canvas.getContext("2d", { alpha: true });

  var APEX = "#378ADD";
  var APEX_RGB = [55, 138, 221];
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var W = 0, H = 0;
  var GAP = 26;          // espaçamento da grade
  var dots = [];         // grade dithering
  var nodes = [];        // constelação
  var curve = [];        // pontos da linha de crescimento
  var packets = [];
  var mouse = { x: -9999, y: -9999, active: false };
  var t0 = performance.now();

  function rand(a, b) { return a + Math.random() * (b - a); }
  function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }

  function resize() {
    var r = canvas.getBoundingClientRect();
    W = r.width; H = r.height;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    build();
  }

  function build() {
    // grade de pontos
    dots = [];
    for (var y = GAP; y < H - 8; y += GAP) {
      for (var x = GAP; x < W - 8; x += GAP) {
        // densidade cresce em direção ao canto inferior-direito (terreno/dados)
        var dx = x / W, dy = y / H;
        var density = (dx * 0.6 + dy * 0.7);          // 0..~1.3
        dots.push({ x: x, y: y, base: 0.9 + density * 1.7, ph: rand(0, Math.PI * 2) });
      }
    }
    // constelação (alguns nós conectados) — canto direito superior
    nodes = [];
    var n = Math.max(5, Math.round(W / 240));
    for (var i = 0; i < n; i++) {
      nodes.push({ x: rand(W * 0.45, W * 0.96), y: rand(H * 0.12, H * 0.6) });
    }
    // linha de crescimento ascendente (base-esquerda -> topo-direita)
    curve = [];
    var segs = 7;
    var x0 = W * 0.06, y0 = H * 0.9, x1 = W * 0.9, y1 = H * 0.2;
    for (var s = 0; s <= segs; s++) {
      var p = s / segs;
      var px = x0 + (x1 - x0) * p;
      var jitter = (s === 0 || s === segs) ? 0 : rand(-H * 0.05, H * 0.05);
      var py = y0 + (y1 - y0) * easeOutCubic(p) + jitter;
      curve.push({ x: px, y: py });
    }
    packets = [];
    for (var k = 0; k < 3; k++) packets.push({ t: k / 3 });
  }

  function rgba(rgb, a) { return "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + a + ")"; }

  function curvePoint(tt) {
    // interpola ao longo da polilinha curve por t (0..1)
    var seg = tt * (curve.length - 1);
    var i = Math.floor(seg);
    if (i >= curve.length - 1) return curve[curve.length - 1];
    var f = seg - i;
    return {
      x: curve[i].x + (curve[i + 1].x - curve[i].x) * f,
      y: curve[i].y + (curve[i + 1].y - curve[i].y) * f
    };
  }

  function draw(now) {
    var elapsed = (now - t0) / 1000;
    var intro = reduce ? 1 : easeOutCubic(Math.min(elapsed / 2.4, 1)); // desenho da linha
    var breathe = reduce ? 0 : elapsed;

    ctx.clearRect(0, 0, W, H);

    /* ---- grade dithering ---- */
    var R = 130; // raio da lente magnética
    for (var d = 0; d < dots.length; d++) {
      var p = dots[d];
      var size = p.base;
      var alpha = 0.16 + (p.base / 4) * 0.22;

      // respiração diagonal sutil
      if (!reduce) {
        var wob = Math.sin(breathe * 1.4 - (p.x + p.y) * 0.004 + p.ph);
        size += wob * 0.35;
        alpha += wob * 0.04;
      }

      var px = p.x, py = p.y;
      // magnetic lens
      if (mouse.active && finePointer) {
        var ddx = p.x - mouse.x, ddy = p.y - mouse.y;
        var dist = Math.sqrt(ddx * ddx + ddy * ddy);
        if (dist < R) {
          var pull = (1 - dist / R);
          size += pull * 2.6;
          alpha += pull * 0.5;
          px -= (ddx / (dist || 1)) * pull * 4.5;
          py -= (ddy / (dist || 1)) * pull * 4.5;
        }
      }

      ctx.beginPath();
      ctx.fillStyle = "rgba(255,255,255," + Math.min(alpha, 0.9) + ")";
      ctx.fillRect(px - size / 2, py - size / 2, size, size);
    }

    /* ---- constelação ---- */
    ctx.lineWidth = 1;
    for (var a = 0; a < nodes.length; a++) {
      for (var b = a + 1; b < nodes.length; b++) {
        var na = nodes[a], nb = nodes[b];
        var dd = Math.hypot(na.x - nb.x, na.y - nb.y);
        if (dd < W * 0.22) {
          ctx.strokeStyle = rgba([255, 255, 255], (1 - dd / (W * 0.22)) * 0.10);
          ctx.beginPath(); ctx.moveTo(na.x, na.y); ctx.lineTo(nb.x, nb.y); ctx.stroke();
        }
      }
    }
    for (var c = 0; c < nodes.length; c++) {
      ctx.fillStyle = rgba([255, 255, 255], 0.5);
      ctx.fillRect(nodes[c].x - 1.5, nodes[c].y - 1.5, 3, 3);
    }

    /* ---- linha de crescimento (desenha no intro) ---- */
    ctx.lineWidth = 2;
    ctx.strokeStyle = rgba(APEX_RGB, 0.9);
    ctx.shadowColor = APEX; ctx.shadowBlur = 14;
    ctx.beginPath();
    var total = curve.length - 1;
    var drawnTo = intro * total;
    ctx.moveTo(curve[0].x, curve[0].y);
    for (var s2 = 1; s2 < curve.length; s2++) {
      if (s2 <= drawnTo) {
        ctx.lineTo(curve[s2].x, curve[s2].y);
      } else {
        // ponto parcial no segmento atual
        var f = drawnTo - (s2 - 1);
        if (f > 0) {
          ctx.lineTo(curve[s2 - 1].x + (curve[s2].x - curve[s2 - 1].x) * f,
                     curve[s2 - 1].y + (curve[s2].y - curve[s2 - 1].y) * f);
        }
        break;
      }
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // nós da linha acendem conforme passa
    for (var s3 = 0; s3 < curve.length; s3++) {
      if (s3 <= drawnTo) {
        ctx.fillStyle = APEX;
        ctx.beginPath(); ctx.arc(curve[s3].x, curve[s3].y, 3, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = rgba(APEX_RGB, 0.4);
        ctx.beginPath(); ctx.arc(curve[s3].x, curve[s3].y, 6, 0, Math.PI * 2); ctx.stroke();
      }
    }

    /* ---- pacotes subindo a curva ---- */
    if (!reduce && intro >= 1) {
      for (var pk = 0; pk < packets.length; pk++) {
        packets[pk].t += 0.0016;
        if (packets[pk].t > 1) packets[pk].t -= 1;
        var pt = curvePoint(packets[pk].t);
        var edgeFade = Math.sin(packets[pk].t * Math.PI); // fade nas pontas
        ctx.fillStyle = rgba(APEX_RGB, 0.9 * edgeFade);
        ctx.shadowColor = APEX; ctx.shadowBlur = 10 * edgeFade;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, 2.4, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      }
    }

    /* ---- cruzetas HUD nos cantos ---- */
    drawCross(28, 28); drawCross(W - 28, 28);
    drawCross(28, H - 28); drawCross(W - 28, H - 28);

    if (!reduce) requestAnimationFrame(draw);
  }

  function drawCross(x, y) {
    ctx.strokeStyle = rgba([255, 255, 255], 0.25);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - 7, y); ctx.lineTo(x + 7, y);
    ctx.moveTo(x, y - 7); ctx.lineTo(x, y + 7);
    ctx.stroke();
  }

  // eventos
  window.addEventListener("resize", resize);
  if (finePointer) {
    canvas.parentElement.addEventListener("pointermove", function (e) {
      var r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.active = true;
    });
    canvas.parentElement.addEventListener("pointerleave", function () { mouse.active = false; mouse.x = -9999; mouse.y = -9999; });
  }

  resize();
  requestAnimationFrame(draw);
})();
