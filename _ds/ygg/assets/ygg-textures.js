/* ============================================================
   YGG GROUP — ygg-textures.js
   Tier-1 signature brand textures, generated on <canvas> / ASCII.
   Official palette only. Deterministic (seeded) so previews are stable.
   API: window.YGGTextures.{ dither, constellation, topo, asciiMountain }
   ============================================================ */
(function () {
  const PAL = {
    black: '#1A1A1A', blue: '#1E3A8A', purple: '#5B21B6',
    white: '#FFFFFF', grayL: '#E8E8E8', grayM: '#6B6B6B', apex: '#378ADD',
  };

  /* seeded RNG so textures render identically every time */
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function setup(canvas) {
    const dpr = window.devicePixelRatio || 1;
    const r = canvas.getBoundingClientRect();
    const W = Math.max(1, Math.round(r.width));
    const H = Math.max(1, Math.round(r.height));
    canvas.width = W * dpr; canvas.height = H * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    return { ctx, W, H };
  }

  /* Bayer 8×8 ordered-dither matrix */
  const BAYER = [
    [0, 32, 8, 40, 2, 34, 10, 42], [48, 16, 56, 24, 50, 18, 58, 26],
    [12, 44, 4, 36, 14, 46, 6, 38], [60, 28, 52, 20, 62, 30, 54, 22],
    [3, 35, 11, 43, 1, 33, 9, 41], [51, 19, 59, 27, 49, 17, 57, 25],
    [15, 47, 7, 39, 13, 45, 5, 37], [63, 31, 55, 23, 61, 29, 53, 21],
  ];

  /* 1 — DITHERING DE DADOS · diagonal Bayer dot gradient */
  function dither(canvas, opt = {}) {
    const { ctx, W, H } = setup(canvas);
    const dark = !!opt.dark;
    const gap = opt.gap || 7, dot = opt.dot || 3.2;
    ctx.fillStyle = dark ? PAL.black : PAL.white;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = opt.fg || (dark ? PAL.apex : PAL.blue);
    const cols = Math.ceil(W / gap), rows = Math.ceil(H / gap);
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const g = ((i / cols) + (j / rows)) / 2;        /* diagonal 0..1 */
        const th = (BAYER[j % 8][i % 8] + 0.5) / 64;
        if (g > th) {
          ctx.beginPath();
          ctx.arc(i * gap + gap / 2, j * gap + gap / 2, dot / 2, 0, 7);
          ctx.fill();
        }
      }
    }
  }

  /* 2 — CONSTELAÇÃO · connected point network */
  function constellation(canvas, opt = {}) {
    const { ctx, W, H } = setup(canvas);
    const dark = !!opt.dark;
    ctx.fillStyle = dark ? PAL.black : PAL.white;
    ctx.fillRect(0, 0, W, H);
    const rnd = rng(opt.seed || 11);
    const n = Math.max(10, Math.round(W * H / 2400));
    const pts = [];
    for (let i = 0; i < n; i++) pts.push({ x: rnd() * W, y: rnd() * H, a: rnd() < 0.18 });
    const maxD = 74;
    ctx.lineWidth = 1;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
        const d = Math.hypot(dx, dy);
        if (d < maxD) {
          const al = (1 - d / maxD) * (dark ? 0.5 : 0.32);
          ctx.strokeStyle = dark ? `rgba(55,138,221,${al})` : `rgba(30,58,138,${al})`;
          ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
        }
      }
    }
    for (const p of pts) {
      ctx.fillStyle = p.a ? (dark ? PAL.apex : PAL.blue)
        : (dark ? 'rgba(255,255,255,0.5)' : 'rgba(26,26,26,0.42)');
      ctx.beginPath(); ctx.arc(p.x, p.y, p.a ? 2.4 : 1.5, 0, 7); ctx.fill();
    }
  }

  /* 3 — GRID TOPOGRÁFICO · contour lines + corner ticks + mono label */
  function topo(canvas, opt = {}) {
    const { ctx, W, H } = setup(canvas);
    const dark = opt.dark !== false; /* default dark */
    ctx.fillStyle = dark ? PAL.black : PAL.white;
    ctx.fillRect(0, 0, W, H);
    const rnd = rng(opt.seed || 7);
    const bumps = [];
    /* jittered grid placement guarantees peaks spread across the frame */
    const gx = [0.16, 0.5, 0.84], gy = [0.28, 0.72];
    for (const cy of gy) for (const cx of gx) {
      bumps.push({
        x: (cx + (rnd() - 0.5) * 0.18) * W,
        y: (cy + (rnd() - 0.5) * 0.22) * H,
        s: 110 + rnd() * 90, a: 0.8 + rnd() * 0.7,
      });
    }
    const field = (x, y) => {
      let v = 0;
      for (const b of bumps) { const dx = x - b.x, dy = y - b.y; v += b.a * Math.exp(-(dx * dx + dy * dy) / (2 * b.s * b.s)); }
      return v;
    };
    const res = 6, cols = Math.ceil(W / res), rows = Math.ceil(H / res);
    const grid = [];
    let lo = Infinity, hi = -Infinity;
    for (let j = 0; j <= rows; j++) {
      grid[j] = [];
      for (let i = 0; i <= cols; i++) { const v = field(i * res, j * res); grid[j][i] = v; if (v < lo) lo = v; if (v > hi) hi = v; }
    }
    ctx.strokeStyle = dark ? 'rgba(55,138,221,0.55)' : 'rgba(30,58,138,0.40)';
    ctx.lineWidth = 1;
    /* adaptive iso-levels evenly spaced across the actual field range */
    const N = 12, levels = [];
    for (let k = 1; k <= N; k++) levels.push(lo + (hi - lo) * (k / (N + 1)));
    for (const lv of levels) {
      ctx.beginPath();
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const tl = grid[j][i], tr = grid[j][i + 1], br = grid[j + 1][i + 1], bl = grid[j + 1][i];
          let idx = 0; if (tl > lv) idx |= 8; if (tr > lv) idx |= 4; if (br > lv) idx |= 2; if (bl > lv) idx |= 1;
          if (idx === 0 || idx === 15) continue;
          const x = i * res, y = j * res, ip = (a, b) => (lv - a) / (b - a);
          const top = [x + res * ip(tl, tr), y], right = [x + res, y + res * ip(tr, br)];
          const bot = [x + res * ip(bl, br), y + res], left = [x, y + res * ip(tl, bl)];
          const seg = (p, q) => { ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); };
          switch (idx) {
            case 1: case 14: seg(left, bot); break;
            case 2: case 13: seg(bot, right); break;
            case 3: case 12: seg(left, right); break;
            case 4: case 11: seg(top, right); break;
            case 6: case 9: seg(top, bot); break;
            case 7: case 8: seg(left, top); break;
            case 5: seg(left, top); seg(bot, right); break;
            case 10: seg(top, right); seg(left, bot); break;
          }
        }
      }
      ctx.stroke();
    }
    /* corner crosses */
    ctx.strokeStyle = dark ? 'rgba(255,255,255,0.5)' : 'rgba(26,26,26,0.45)';
    const m = 13, len = 6;
    [[m, m], [W - m, m], [m, H - m], [W - m, H - m]].forEach(([cx, cy]) => {
      ctx.beginPath(); ctx.moveTo(cx - len, cy); ctx.lineTo(cx + len, cy);
      ctx.moveTo(cx, cy - len); ctx.lineTo(cx, cy + len); ctx.stroke();
    });
    /* mono label */
    ctx.fillStyle = dark ? 'rgba(255,255,255,0.6)' : 'rgba(26,26,26,0.55)';
    ctx.font = '10px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillText('TOPO · 47.219N  9.521E', m + 10, H - m + 3.5);
  }

  /* 4 — MONTANHA ASCII · character silhouette, dense base → sparse peak */
  function asciiMountain(opt = {}) {
    const cols = opt.cols || 120, rows = opt.rows || 28, rnd = rng(opt.seed || 5);
    const h = [];
    for (let x = 0; x < cols; x++) {
      const t = x / cols;
      let y = 0.34;
      y += 0.22 * Math.sin(t * 6.0 + 1.2);
      y += 0.12 * Math.sin(t * 13.0 + 0.5);
      y += 0.06 * Math.sin(t * 27.0 + 2.0);
      h[x] = Math.max(0.06, Math.min(0.95, y));
    }
    const ramp = ' .:-=+*#%@'; /* sparse → dense */
    let out = '';
    for (let r = 0; r < rows; r++) {
      let line = '';
      for (let x = 0; x < cols; x++) {
        const top = Math.round(h[x] * rows);
        if (r < top) { line += ' '; continue; }
        const depth = (r - top) / Math.max(1, rows - top); /* 0 peak → 1 base */
        let idx = Math.floor(depth * depth * (ramp.length - 1)) + 1;
        if (rnd() < 0.12) idx -= 1;                          /* grain */
        idx = Math.max(1, Math.min(ramp.length - 1, idx));
        line += ramp[idx];
      }
      out += line + '\n';
    }
    return out;
  }

  window.YGGTextures = { dither, constellation, topo, asciiMountain, PAL };
})();
