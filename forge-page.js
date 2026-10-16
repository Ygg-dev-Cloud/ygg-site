/* ============================================================
   YGG FORGE — page interactions + signature textures
   Textures ported from forge-textures.js (density/line, no gradient/glow).
   Terracota is the only accent. Neutral dominates; accent punctuates.
   ============================================================ */
(function () {
  "use strict";

  const INK = "#1A1A1A";
  const ARM_L = "#B3543A";
  const ARM_D = "#D67D5F";
  const arm = (dark) => (dark ? ARM_D : ARM_L);
  const neutral = (dark, a) => (dark ? `rgba(255,255,255,${a})` : `rgba(26,26,26,${a})`);

  /* deterministic rng (seeded) */
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function setup(canvas) {
    const dpr = window.devicePixelRatio || 1;
    const r = canvas.getBoundingClientRect();
    const W = Math.max(1, Math.round(r.width));
    const H = Math.max(1, Math.round(r.height));
    canvas.width = W * dpr; canvas.height = H * dpr;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, W, H };
  }
  function fillBg(ctx, W, H, dark, transparent) {
    if (transparent) { ctx.clearRect(0, 0, W, H); return; }
    ctx.fillStyle = dark ? INK : "#FFFFFF";
    ctx.fillRect(0, 0, W, H);
  }

  /* ── SPARKS · signature · dense at base-left (the forge) → sparse rising ── */
  function sparks(canvas, opt) {
    opt = opt || {};
    const { ctx, W, H } = setup(canvas);
    const dark = !!opt.dark;
    fillBg(ctx, W, H, dark, opt.transparent);
    const rnd = rng(opt.seed || 7);
    const n = Math.round(W * H / 80);
    const ox = opt.originX == null ? 0 : opt.originX; // 0 = left source
    for (let k = 0; k < n; k++) {
      const x = rnd() * W, y = rnd() * H;
      const fromX = ox === 1 ? (x / W) : (1 - x / W);
      const dens = (y / H) * 0.70 + fromX * 0.46;
      if (rnd() > dens * 1.05) continue;
      const hot = rnd() < 0.27 * dens;
      const rad = hot ? 0.7 + rnd() * 2.0 : 0.4 + rnd() * 1.0;
      ctx.globalAlpha = hot ? 0.55 + rnd() * 0.4 : (dark ? 0.4 : 0.32) * (0.45 + dens);
      ctx.fillStyle = hot ? arm(dark) : (dark ? "#FFFFFF" : INK);
      ctx.beginPath(); ctx.arc(x, y, rad, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  /* ── PERFORATED · regular hole grid + diagonal terracotta band ── */
  function perforated(canvas, opt) {
    opt = opt || {};
    const { ctx, W, H } = setup(canvas);
    const dark = !!opt.dark;
    fillBg(ctx, W, H, dark, opt.transparent);
    const gap = 13, r = 2.6;
    const cols = Math.ceil(W / gap) + 1, rows = Math.ceil(H / gap) + 1;
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const cx = i * gap + gap / 2, cy = j * gap + gap / 2;
        const band = ((i + j) % 14);
        const isAcc = band === 0 || band === 1;
        ctx.fillStyle = isAcc ? arm(dark) : neutral(dark, dark ? 0.10 : 0.13);
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
      }
    }
  }

  /* ── BLUEPRINT · technical grid + 45° hatch + terracotta dimension marks ── */
  function blueprint(canvas, opt) {
    opt = opt || {};
    const { ctx, W, H } = setup(canvas);
    const dark = !!opt.dark;
    fillBg(ctx, W, H, dark, opt.transparent);
    ctx.lineWidth = 1;
    const minor = 15;
    ctx.strokeStyle = neutral(dark, dark ? 0.10 : 0.09);
    ctx.beginPath();
    for (let x = 0; x <= W; x += minor) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, H); }
    for (let y = 0; y <= H; y += minor) { ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); }
    ctx.stroke();
    const major = 75;
    ctx.strokeStyle = neutral(dark, dark ? 0.18 : 0.15);
    ctx.beginPath();
    for (let x = 0; x <= W; x += major) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, H); }
    for (let y = 0; y <= H; y += major) { ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); }
    ctx.stroke();
    ctx.strokeStyle = neutral(dark, dark ? 0.12 : 0.10);
    ctx.beginPath();
    for (let d = -H; d < W; d += 9) { ctx.moveTo(d, 0); ctx.lineTo(d + H, H); }
    ctx.stroke();
    // terracotta dimension line + corner crop marks
    ctx.strokeStyle = arm(dark); ctx.fillStyle = arm(dark); ctx.lineWidth = 1.4;
    const dy = H - 16;
    ctx.beginPath(); ctx.moveTo(20, dy); ctx.lineTo(W - 20, dy); ctx.stroke();
    [[20, 1], [W - 20, -1]].forEach(([x, s]) => {
      ctx.beginPath(); ctx.moveTo(x, dy); ctx.lineTo(x + s * 6, dy - 4); ctx.lineTo(x + s * 6, dy + 4); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + 0.5, dy - 7); ctx.lineTo(x + 0.5, dy + 7); ctx.stroke();
    });
    const m = 12;
    [[14, 14], [W - 14, 14], [14, H - 30], [W - 14, H - 30]].forEach(([x, y]) => {
      ctx.beginPath(); ctx.moveTo(x - m / 2, y); ctx.lineTo(x + m / 2, y); ctx.moveTo(x, y - m / 2); ctx.lineTo(x, y + m / 2); ctx.stroke();
    });
  }

  const TEX = { sparks, perforated, blueprint };
  window.ForgePageTex = TEX;

  /* ── auto-init every [data-tex] canvas, redraw on resize ── */
  function paint(canvas) {
    const fn = canvas.getAttribute("data-tex") || "sparks";
    const dark = canvas.getAttribute("data-dark") === "1";
    const transparent = canvas.getAttribute("data-transparent") === "1";
    const seed = parseInt(canvas.getAttribute("data-seed") || "7", 10);
    const originX = canvas.getAttribute("data-origin") === "right" ? 1 : 0;
    if (TEX[fn]) TEX[fn](canvas, { dark, transparent, seed, originX });
  }
  function paintAll() {
    document.querySelectorAll("canvas[data-tex]").forEach(paint);
  }

  /* ── Technology selector: list ↔ viz panel ── */
  function initTechSelector() {
    const root = document.getElementById("tech-selector");
    if (!root) return;
    const items = Array.from(root.querySelectorAll(".tech-item"));
    const vizCanvas = document.getElementById("tech-viz-canvas");
    const titleEl = document.getElementById("tech-viz-title");
    const descEl = document.getElementById("tech-viz-desc");
    const idxEl = document.getElementById("tech-viz-idx");
    const counterEl = document.getElementById("tech-counter");
    const TEXES = ["sparks", "blueprint", "perforated", "sparks"];
    let cur = 0;

    function select(i) {
      cur = i;
      items.forEach((it, k) => it.classList.toggle("active", k === i));
      const it = items[i];
      if (titleEl) titleEl.textContent = it.dataset.title;
      if (descEl) descEl.textContent = it.dataset.desc;
      if (idxEl) idxEl.textContent = "/ " + String(i + 1).padStart(3, "0");
      if (counterEl) counterEl.textContent = (i + 1) + "/" + items.length;
      if (vizCanvas) {
        vizCanvas.setAttribute("data-tex", TEXES[i % TEXES.length]);
        vizCanvas.setAttribute("data-seed", String(11 + i * 7));
        paint(vizCanvas);
      }
    }
    items.forEach((it, i) => it.addEventListener("click", () => select(i)));
    select(0);
  }

  /* ── FAQ accordion ── */
  function initFaq() {
    document.querySelectorAll(".faq-q").forEach((q) => {
      q.addEventListener("click", () => {
        const row = q.closest(".faq-row");
        const open = row.classList.contains("open");
        document.querySelectorAll(".faq-row.open").forEach((r) => r.classList.remove("open"));
        if (!open) row.classList.add("open");
      });
    });
  }

  /* ── reveal on scroll ── */
  function initReveal() {
    const els = document.querySelectorAll("[data-reveal]");
    if (!("IntersectionObserver" in window) || !els.length) {
      els.forEach((e) => e.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.16 });
    els.forEach((e) => io.observe(e));
  }

  /* ── debounced resize repaint ── */
  let rt;
  window.addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(paintAll, 140);
  });

  function boot() {
    paintAll();
    initTechSelector();
    initFaq();
    initReveal();
    // repaint after fonts/layout settle
    setTimeout(paintAll, 120);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
