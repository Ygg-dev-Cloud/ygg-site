/* @ds-bundle: {"format":3,"namespace":"YGGGroupDesignSystem_012208","components":[],"sourceHashes":{"assets/ygg-isometric.js":"cc8971125f76","assets/ygg-textures.js":"5ea02a79a5e3","ui_kits/portal/app.jsx":"e2e063764a58","ui_kits/portal/icons.jsx":"14ba67b75b4f","ui_kits/portal/shell.jsx":"11c2d801ef27","ui_kits/portal/views.jsx":"ad8c27ec1b28","ui_kits/website/app.jsx":"e2ed4e5199e5","ui_kits/website/components.jsx":"735fa1201ddd","ui_kits/website/icons.jsx":"564608f546b7","ui_kits/website/sections.jsx":"9c573ba7b5e1"},"inlinedExternals":[],"unexposedExports":[]} */

(() => {

const __ds_ns = (window.YGGGroupDesignSystem_012208 = window.YGGGroupDesignSystem_012208 || {});

const __ds_scope = {};

(__ds_ns.__errors = __ds_ns.__errors || []);

// assets/ygg-isometric.js
try { (() => {
/* ============================================================
   YGG GROUP — ygg-isometric.js
   Tier-1 conceptual illustrations. Thin-line isometric (true 2:1,
   30°), monochromatic + a single blue accent. One shared visual
   ruler for all six: same projection, same stroke px (non-scaling),
   square joins. Auto-fits each scene to its own viewBox.
   API: window.YGGIso.render(name, { dark }) -> <svg> string
        window.YGGIso.NAMES -> [ ...ids ]
   ============================================================ */
(function () {
  const PAL = {
    black: '#1A1A1A',
    blue: '#1E3A8A',
    white: '#FFFFFF',
    apex: '#378ADD'
  };
  const S = 20; /* world unit -> px */
  const COS = Math.cos(Math.PI / 6); /* 0.866 — iso 30° */
  const SIN = Math.sin(Math.PI / 6); /* 0.5 */

  function Builder(theme) {
    const stroke = theme.dark ? PAL.white : PAL.black;
    const accent = theme.dark ? PAL.apex : PAL.blue;
    const bg = theme.dark ? PAL.black : PAL.white;
    const accentSoft = theme.dark ? 'rgba(55,138,221,0.20)' : 'rgba(30,58,138,0.10)';
    const parts = [];
    const pts = [];
    const P = (x, y, z) => {
      const sx = (x - y) * COS * S;
      const sy = (x + y) * SIN * S - z * S;
      pts.push([sx, sy]);
      return sx.toFixed(2) + ',' + sy.toFixed(2);
    };
    const poly = (coords, {
      acc = false,
      fill
    } = {}) => {
      const f = fill !== undefined ? fill : acc ? accentSoft : bg;
      parts.push(`<polygon points="${coords.join(' ')}" fill="${f}" stroke="${acc ? accent : stroke}"/>`);
    };
    /* a cuboid: draws the three visible faces (left, right, top).
       fills = { top, side } overrides face fills (subtle monochrome shading). */
    const box = (x, y, z, w, d, h, acc = false, fills = null) => {
      const sf = fills ? fills.side : undefined;
      const tf = fills ? fills.top : undefined;
      // left face (y+d)
      poly([P(x, y + d, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x, y + d, z)], {
        acc,
        fill: sf
      });
      // right face (x+w)
      poly([P(x + w, y, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x + w, y, z)], {
        acc,
        fill: sf
      });
      // top face (z+h)
      poly([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], {
        acc,
        fill: tf
      });
    };
    /* shaded slab — equal-size floating layer with top/side tints */
    const slabTop = theme.dark ? '#242424' : '#FFFFFF';
    const slabSide = theme.dark ? '#151515' : '#E8E8E8';
    const accTop = theme.dark ? '#17273f' : '#FFFFFF';
    const accSide = theme.dark ? 'rgba(55,138,221,0.20)' : 'rgba(30,58,138,0.09)';
    const slab = (x, y, z, w, d, h, acc = false) => box(x, y, z, w, d, h, acc, acc ? {
      top: accTop,
      side: accSide
    } : {
      top: slabTop,
      side: slabSide
    });
    const line = (a, b, acc = false) => {
      parts.push(`<polyline points="${P(...a)} ${P(...b)}" fill="none" stroke="${acc ? accent : stroke}"/>`);
    };
    const path = (coords, acc = false) => {
      parts.push(`<polyline points="${coords.map(c => P(...c)).join(' ')}" fill="none" stroke="${acc ? accent : stroke}"/>`);
    };
    const dot = (x, y, z, r, acc = false) => {
      const [sx, sy] = [(x - y) * COS * S, (x + y) * SIN * S - z * S];
      pts.push([sx - r, sy - r], [sx + r, sy + r]);
      parts.push(`<circle cx="${sx.toFixed(2)}" cy="${sy.toFixed(2)}" r="${r}" fill="${acc ? accent : bg}" stroke="${acc ? accent : stroke}"/>`);
    };
    const node = (x, y, z, r, acc = false) => {
      const sx = (x - y) * COS * S,
        sy = (x + y) * SIN * S - z * S;
      pts.push([sx - r, sy - r], [sx + r, sy + r]);
      parts.push(`<circle cx="${sx.toFixed(2)}" cy="${sy.toFixed(2)}" r="${r}" fill="${bg}" stroke="${acc ? accent : stroke}"/>`);
    };
    const label = (x, y, z, text) => {
      const sx = (x - y) * COS * S,
        sy = (x + y) * SIN * S - z * S;
      pts.push([sx - 4, sy - 4], [sx + text.length * 5, sy + 4]);
      parts.push(`<text x="${sx.toFixed(2)}" y="${sy.toFixed(2)}" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="11" letter-spacing="1" fill="${accent}">${text}</text>`);
    };
    const finish = () => {
      const xs = pts.map(p => p[0]),
        ys = pts.map(p => p[1]);
      const pad = 16;
      const minx = Math.min(...xs) - pad,
        miny = Math.min(...ys) - pad;
      const w = Math.max(...xs) - Math.min(...xs) + pad * 2;
      const h = Math.max(...ys) - Math.min(...ys) + pad * 2;
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minx.toFixed(1)} ${miny.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;display:block;background:${bg}">` + `<g stroke-width="1.6" stroke-linejoin="miter" stroke-linecap="square" vector-effect="non-scaling-stroke" style="vector-effect:non-scaling-stroke">` + parts.join('') + `</g></svg>`;
    };
    return {
      box,
      slab,
      line,
      path,
      dot,
      node,
      label,
      finish,
      _accent: accent,
      _stroke: stroke
    };
  }
  const SCENES = {
    /* 1 — Integração de sistemas: junta de dentes — sistema cinza + azul meshing */
    integration(b) {
      b.slab(0, 0, 0, 3.4, 3, 1.6); // system A (gray) body
      b.box(3.4, 0, 0, 1.2, 1.0, 1.6, true); // system B finger (back)
      b.slab(3.4, 1.0, 0, 1.2, 1.0, 1.6); // system A finger (center)
      b.box(4.6, 0, 0, 3.4, 3, 1.6, true); // system B (accent) body
      b.box(3.4, 2.0, 0, 1.2, 1.0, 1.6, true); // system B finger (front)
    },
    /* 2 — Automação de fluxo: esteira + caixas + robô de pórtico (cubo azul) */
    automation(b) {
      b.slab(0, 0, 0, 8.5, 3, 0.5); // conveyor deck (shaded)
      b.slab(0.7, 0.9, 0.5, 1.5, 1.5, 1.5); // box A (left)
      b.slab(4.5, 2.5, 0.5, 0.45, 0.45, 3.0); // gantry post — back
      b.slab(2.9, 1.3, 0.5, 1.3, 1.3, 1.3); // box B (mid, back)
      b.box(4.35, 1.05, 0.5, 1.0, 1.0, 1.0, true); // accent cube (being picked)
      b.line([4.75, 1.3, 3.3], [4.75, 1.3, 2.55]); // actuator rod
      b.slab(4.45, 1.0, 1.7, 0.6, 0.6, 0.85); // pick head / carriage
      b.slab(4.5, 0.45, 3.3, 0.45, 2.5, 0.45); // top beam (spans depth)
      b.slab(4.5, 0.45, 0.5, 0.45, 0.45, 3.0); // gantry post — front
      b.slab(6.1, 0.8, 0.5, 1.5, 1.5, 1.5); // box C (right, front)
    },
    /* 3 — Arquitetura de software: 4 lajes iguais flutuando (topo azul) */
    architecture(b) {
      const W = 5,
        T = 0.42;
      [0, 1.0, 2.0].forEach(z => {
        // three stacked gray slabs
        b.slab(0, 0, z, W, W, T);
        b.node(W, W * 0.7, z + T * 0.5, 3.2); // via on front-right face
      });
      b.slab(0, 0, 3.3, W, W, T, true); // accent top, larger gap
      b.node(W, W * 0.7, 3.3 + T * 0.5, 3.2, true);
    },
    /* 4 — Inteligência artificial: chip/processador com núcleo azul */
    ai(b) {
      b.box(0, 0, 0, 5, 5, 0.5); // chip substrate
      // pins on right (x=5) and left (y=5) visible faces — denser
      for (let k = 0.5; k < 5; k += 0.62) {
        b.line([5, k, 0.18], [5.6, k, 0.18]);
        b.line([k, 5, 0.18], [k, 5.6, 0.18]);
      }
      // die-seat ring inset on the top surface
      b.path([[0.5, 0.5, 0.5], [4.5, 0.5, 0.5], [4.5, 4.5, 0.5], [0.5, 4.5, 0.5], [0.5, 0.5, 0.5]]);
      // pin-1 indicator
      b.dot(0.9, 0.9, 0.5, 2, false);
      // circuit traces routed from core footprint out to the edges, with vias
      b.path([[3.3, 2.5, 0.5], [4.3, 2.5, 0.5]]);
      b.dot(4.3, 2.5, 0.5, 2.2);
      b.path([[2.5, 3.3, 0.5], [2.5, 4.3, 0.5]]);
      b.dot(2.5, 4.3, 0.5, 2.2);
      b.path([[1.7, 2.1, 0.5], [0.7, 2.1, 0.5]]);
      b.dot(0.7, 2.1, 0.5, 2.2);
      b.path([[2.1, 1.7, 0.5], [2.1, 0.7, 0.5]]);
      b.dot(2.1, 0.7, 0.5, 2.2);
      b.path([[3.3, 1.9, 0.5], [4.0, 1.9, 0.5], [4.0, 1.2, 0.5]]);
      b.dot(4.0, 1.2, 0.5, 2.2);
      b.path([[1.9, 3.3, 0.5], [1.9, 4.0, 0.5], [1.2, 4.0, 0.5]]);
      b.dot(1.2, 4.0, 0.5, 2.2);
      // small SMD components on the board
      b.box(0.75, 3.5, 0.5, 0.7, 0.5, 0.22);
      b.box(3.5, 0.75, 0.5, 0.5, 0.7, 0.22);
      // two-tier core (accent) — drawn last so it occludes traces beneath it
      b.box(1.6, 1.6, 0.5, 1.8, 1.8, 0.7, true);
      b.box(2.0, 2.0, 1.2, 1.0, 1.0, 0.45, true);
    },
    /* 5 — Dados / analytics: skyline de blocos (mais alto azul) */
    data(b) {
      b.box(-0.4, -0.4, -0.4, 8.2, 1.8, 0.4); // base platform
      const bars = [[0, 2.2], [1.5, 3.7], [3.0, 2.6], [4.5, 5.0, true], [6.0, 3.2]];
      bars.forEach(([x, h, acc]) => b.box(x, 0, 0, 1.1, 1.1, h, !!acc));
    },
    /* 6 — Segurança / robustez: BUNKER.A — pirâmide escalonada concêntrica */
    security(b) {
      b.box(0, 0, 0, 6, 6, 1);
      b.box(1, 1, 1, 4, 4, 1);
      b.box(2, 2, 2, 2, 2, 1, true); // apex accent
      b.label(2.4, 7.2, -0.2, 'BUNKER.A');
    }
  };
  const NAMES = ['integration', 'automation', 'architecture', 'ai', 'data', 'security'];
  function render(name, opts = {}) {
    const b = Builder({
      dark: !!opts.dark
    });
    (SCENES[name] || SCENES.integration)(b);
    return b.finish();
  }
  window.YGGIso = {
    render,
    NAMES,
    PAL
  };
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "assets/ygg-isometric.js", error: String((e && e.message) || e) }); }

// assets/ygg-textures.js
try { (() => {
/* ============================================================
   YGG GROUP — ygg-textures.js
   Tier-1 signature brand textures, generated on <canvas> / ASCII.
   Official palette only. Deterministic (seeded) so previews are stable.
   API: window.YGGTextures.{ dither, constellation, topo, asciiMountain }
   ============================================================ */
(function () {
  const PAL = {
    black: '#1A1A1A',
    blue: '#1E3A8A',
    purple: '#5B21B6',
    white: '#FFFFFF',
    grayL: '#E8E8E8',
    grayM: '#6B6B6B',
    apex: '#378ADD'
  };

  /* seeded RNG so textures render identically every time */
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = a + 0x6D2B79F5 | 0;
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
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    return {
      ctx,
      W,
      H
    };
  }

  /* Bayer 8×8 ordered-dither matrix */
  const BAYER = [[0, 32, 8, 40, 2, 34, 10, 42], [48, 16, 56, 24, 50, 18, 58, 26], [12, 44, 4, 36, 14, 46, 6, 38], [60, 28, 52, 20, 62, 30, 54, 22], [3, 35, 11, 43, 1, 33, 9, 41], [51, 19, 59, 27, 49, 17, 57, 25], [15, 47, 7, 39, 13, 45, 5, 37], [63, 31, 55, 23, 61, 29, 53, 21]];

  /* 1 — DITHERING DE DADOS · diagonal Bayer dot gradient */
  function dither(canvas, opt = {}) {
    const {
      ctx,
      W,
      H
    } = setup(canvas);
    const dark = !!opt.dark;
    const gap = opt.gap || 7,
      dot = opt.dot || 3.2;
    ctx.fillStyle = dark ? PAL.black : PAL.white;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = opt.fg || (dark ? PAL.apex : PAL.blue);
    const cols = Math.ceil(W / gap),
      rows = Math.ceil(H / gap);
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const g = (i / cols + j / rows) / 2; /* diagonal 0..1 */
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
    const {
      ctx,
      W,
      H
    } = setup(canvas);
    const dark = !!opt.dark;
    ctx.fillStyle = dark ? PAL.black : PAL.white;
    ctx.fillRect(0, 0, W, H);
    const rnd = rng(opt.seed || 11);
    const n = Math.max(10, Math.round(W * H / 2400));
    const pts = [];
    for (let i = 0; i < n; i++) pts.push({
      x: rnd() * W,
      y: rnd() * H,
      a: rnd() < 0.18
    });
    const maxD = 74;
    ctx.lineWidth = 1;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[i].x - pts[j].x,
          dy = pts[i].y - pts[j].y;
        const d = Math.hypot(dx, dy);
        if (d < maxD) {
          const al = (1 - d / maxD) * (dark ? 0.5 : 0.32);
          ctx.strokeStyle = dark ? `rgba(55,138,221,${al})` : `rgba(30,58,138,${al})`;
          ctx.beginPath();
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(pts[j].x, pts[j].y);
          ctx.stroke();
        }
      }
    }
    for (const p of pts) {
      ctx.fillStyle = p.a ? dark ? PAL.apex : PAL.blue : dark ? 'rgba(255,255,255,0.5)' : 'rgba(26,26,26,0.42)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.a ? 2.4 : 1.5, 0, 7);
      ctx.fill();
    }
  }

  /* 3 — GRID TOPOGRÁFICO · contour lines + corner ticks + mono label */
  function topo(canvas, opt = {}) {
    const {
      ctx,
      W,
      H
    } = setup(canvas);
    const dark = opt.dark !== false; /* default dark */
    ctx.fillStyle = dark ? PAL.black : PAL.white;
    ctx.fillRect(0, 0, W, H);
    const rnd = rng(opt.seed || 7);
    const bumps = [];
    /* jittered grid placement guarantees peaks spread across the frame */
    const gx = [0.16, 0.5, 0.84],
      gy = [0.28, 0.72];
    for (const cy of gy) for (const cx of gx) {
      bumps.push({
        x: (cx + (rnd() - 0.5) * 0.18) * W,
        y: (cy + (rnd() - 0.5) * 0.22) * H,
        s: 110 + rnd() * 90,
        a: 0.8 + rnd() * 0.7
      });
    }
    const field = (x, y) => {
      let v = 0;
      for (const b of bumps) {
        const dx = x - b.x,
          dy = y - b.y;
        v += b.a * Math.exp(-(dx * dx + dy * dy) / (2 * b.s * b.s));
      }
      return v;
    };
    const res = 6,
      cols = Math.ceil(W / res),
      rows = Math.ceil(H / res);
    const grid = [];
    let lo = Infinity,
      hi = -Infinity;
    for (let j = 0; j <= rows; j++) {
      grid[j] = [];
      for (let i = 0; i <= cols; i++) {
        const v = field(i * res, j * res);
        grid[j][i] = v;
        if (v < lo) lo = v;
        if (v > hi) hi = v;
      }
    }
    ctx.strokeStyle = dark ? 'rgba(55,138,221,0.55)' : 'rgba(30,58,138,0.40)';
    ctx.lineWidth = 1;
    /* adaptive iso-levels evenly spaced across the actual field range */
    const N = 12,
      levels = [];
    for (let k = 1; k <= N; k++) levels.push(lo + (hi - lo) * (k / (N + 1)));
    for (const lv of levels) {
      ctx.beginPath();
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const tl = grid[j][i],
            tr = grid[j][i + 1],
            br = grid[j + 1][i + 1],
            bl = grid[j + 1][i];
          let idx = 0;
          if (tl > lv) idx |= 8;
          if (tr > lv) idx |= 4;
          if (br > lv) idx |= 2;
          if (bl > lv) idx |= 1;
          if (idx === 0 || idx === 15) continue;
          const x = i * res,
            y = j * res,
            ip = (a, b) => (lv - a) / (b - a);
          const top = [x + res * ip(tl, tr), y],
            right = [x + res, y + res * ip(tr, br)];
          const bot = [x + res * ip(bl, br), y + res],
            left = [x, y + res * ip(tl, bl)];
          const seg = (p, q) => {
            ctx.moveTo(p[0], p[1]);
            ctx.lineTo(q[0], q[1]);
          };
          switch (idx) {
            case 1:
            case 14:
              seg(left, bot);
              break;
            case 2:
            case 13:
              seg(bot, right);
              break;
            case 3:
            case 12:
              seg(left, right);
              break;
            case 4:
            case 11:
              seg(top, right);
              break;
            case 6:
            case 9:
              seg(top, bot);
              break;
            case 7:
            case 8:
              seg(left, top);
              break;
            case 5:
              seg(left, top);
              seg(bot, right);
              break;
            case 10:
              seg(top, right);
              seg(left, bot);
              break;
          }
        }
      }
      ctx.stroke();
    }
    /* corner crosses */
    ctx.strokeStyle = dark ? 'rgba(255,255,255,0.5)' : 'rgba(26,26,26,0.45)';
    const m = 13,
      len = 6;
    [[m, m], [W - m, m], [m, H - m], [W - m, H - m]].forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.moveTo(cx - len, cy);
      ctx.lineTo(cx + len, cy);
      ctx.moveTo(cx, cy - len);
      ctx.lineTo(cx, cy + len);
      ctx.stroke();
    });
    /* mono label */
    ctx.fillStyle = dark ? 'rgba(255,255,255,0.6)' : 'rgba(26,26,26,0.55)';
    ctx.font = '10px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillText('TOPO · 47.219N  9.521E', m + 10, H - m + 3.5);
  }

  /* 4 — MONTANHA ASCII · character silhouette, dense base → sparse peak */
  function asciiMountain(opt = {}) {
    const cols = opt.cols || 120,
      rows = opt.rows || 28,
      rnd = rng(opt.seed || 5);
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
        if (r < top) {
          line += ' ';
          continue;
        }
        const depth = (r - top) / Math.max(1, rows - top); /* 0 peak → 1 base */
        let idx = Math.floor(depth * depth * (ramp.length - 1)) + 1;
        if (rnd() < 0.12) idx -= 1; /* grain */
        idx = Math.max(1, Math.min(ramp.length - 1, idx));
        line += ramp[idx];
      }
      out += line + '\n';
    }
    return out;
  }
  window.YGGTextures = {
    dither,
    constellation,
    topo,
    asciiMountain,
    PAL
  };
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "assets/ygg-textures.js", error: String((e && e.message) || e) }); }

// ui_kits/portal/app.jsx
try { (() => {
/* YGG portal — app assembly + routing. */
const {
  useState: useStateAp
} = React;
const AI = window.PIcon;
function PortalApp() {
  const [authed, setAuthed] = useStateAp(false);
  const [view, setView] = useStateAp("overview");
  if (!authed) return /*#__PURE__*/React.createElement(Login, {
    onLogin: () => {
      setAuthed(true);
      setView("overview");
    }
  });
  const titles = {
    overview: "Overview",
    projects: "Projects",
    agents: "AI agents",
    automations: "Automations",
    reports: "Reports",
    settings: "Settings"
  };
  const body = {
    overview: /*#__PURE__*/React.createElement(Overview, null),
    projects: /*#__PURE__*/React.createElement(Placeholder, {
      icon: AI.folder,
      title: "Projects",
      note: "Every engagement YGG runs for your team \u2014 timelines, owners, and status. Connected to live delivery data."
    }),
    agents: /*#__PURE__*/React.createElement(Placeholder, {
      icon: AI.bot,
      title: "AI agents",
      note: "Configure, monitor, and pause the production AI agents working inside your systems."
    }),
    automations: /*#__PURE__*/React.createElement(Placeholder, {
      icon: AI.workflow,
      title: "Automations",
      note: "Orchestrated workflows that remove repetitive work \u2014 with run history and observability."
    }),
    reports: /*#__PURE__*/React.createElement(Placeholder, {
      icon: AI.chart,
      title: "Reports",
      note: "Throughput, reliability, and impact metrics across all your YGG-built systems."
    }),
    settings: /*#__PURE__*/React.createElement(Placeholder, {
      icon: AI.settings,
      title: "Settings",
      note: "Team access, SSO, and notification preferences."
    })
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      height: "100vh",
      overflow: "hidden",
      fontFamily: "var(--font-body)",
      color: "var(--ygg-black)"
    }
  }, /*#__PURE__*/React.createElement(Sidebar, {
    active: view,
    onSelect: setView,
    onLogout: () => setAuthed(false)
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      display: "flex",
      flexDirection: "column",
      minWidth: 0,
      background: "var(--bg-2)"
    }
  }, /*#__PURE__*/React.createElement(Topbar, {
    title: titles[view]
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      overflow: "auto"
    }
  }, body[view])));
}
ReactDOM.createRoot(document.getElementById("root")).render(/*#__PURE__*/React.createElement(PortalApp, null));
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/portal/app.jsx", error: String((e && e.message) || e) }); }

// ui_kits/portal/icons.jsx
try { (() => {
/* YGG portal — icon set (thin-stroke 1.75 outline, Lucide-style). */
(function () {
  const S = ({
    children,
    size = 18,
    style
  }) => /*#__PURE__*/React.createElement("svg", {
    xmlns: "http://www.w3.org/2000/svg",
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.75",
    strokeLinecap: "square",
    strokeLinejoin: "miter",
    style: style,
    "aria-hidden": "true"
  }, children);
  const Icon = {
    grid: p => /*#__PURE__*/React.createElement(S, p, /*#__PURE__*/React.createElement("rect", {
      x: "3",
      y: "3",
      width: "7",
      height: "7"
    }), /*#__PURE__*/React.createElement("rect", {
      x: "14",
      y: "3",
      width: "7",
      height: "7"
    }), /*#__PURE__*/React.createElement("rect", {
      x: "3",
      y: "14",
      width: "7",
      height: "7"
    }), /*#__PURE__*/React.createElement("rect", {
      x: "14",
      y: "14",
      width: "7",
      height: "7"
    })),
    folder: p => /*#__PURE__*/React.createElement(S, p, /*#__PURE__*/React.createElement("path", {
      d: "M3 6 H9 L11 9 H21 V19 H3 Z"
    })),
    bot: p => /*#__PURE__*/React.createElement(S, p, /*#__PURE__*/React.createElement("rect", {
      x: "5",
      y: "8",
      width: "14",
      height: "11"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "12",
      y1: "4",
      x2: "12",
      y2: "8"
    }), /*#__PURE__*/React.createElement("circle", {
      cx: "12",
      cy: "4",
      r: "1"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "9",
      y1: "13",
      x2: "9",
      y2: "14.5"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "15",
      y1: "13",
      x2: "15",
      y2: "14.5"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "2.5",
      y1: "12",
      x2: "5",
      y2: "12"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "19",
      y1: "12",
      x2: "21.5",
      y2: "12"
    })),
    workflow: p => /*#__PURE__*/React.createElement(S, p, /*#__PURE__*/React.createElement("rect", {
      x: "3",
      y: "4",
      width: "7",
      height: "6"
    }), /*#__PURE__*/React.createElement("rect", {
      x: "14",
      y: "14",
      width: "7",
      height: "6"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M6.5 10 v4 a2 2 0 0 0 2 2 H14"
    })),
    chart: p => /*#__PURE__*/React.createElement(S, p, /*#__PURE__*/React.createElement("line", {
      x1: "4",
      y1: "20",
      x2: "20",
      y2: "20"
    }), /*#__PURE__*/React.createElement("rect", {
      x: "6",
      y: "11",
      width: "3",
      height: "6"
    }), /*#__PURE__*/React.createElement("rect", {
      x: "11",
      y: "7",
      width: "3",
      height: "10"
    }), /*#__PURE__*/React.createElement("rect", {
      x: "16",
      y: "13",
      width: "3",
      height: "4"
    })),
    settings: p => /*#__PURE__*/React.createElement(S, p, /*#__PURE__*/React.createElement("circle", {
      cx: "12",
      cy: "12",
      r: "3"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M12 2 v3 M12 19 v3 M2 12 h3 M19 12 h3 M5 5 l2 2 M17 17 l2 2 M19 5 l-2 2 M7 17 l-2 2"
    })),
    search: p => /*#__PURE__*/React.createElement(S, p, /*#__PURE__*/React.createElement("circle", {
      cx: "11",
      cy: "11",
      r: "7"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "16",
      y1: "16",
      x2: "21",
      y2: "21"
    })),
    bell: p => /*#__PURE__*/React.createElement(S, p, /*#__PURE__*/React.createElement("path", {
      d: "M6 9 a6 6 0 0 1 12 0 c0 5 2 6 2 6 H4 s2 -1 2 -6"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M10 20 a2 2 0 0 0 4 0"
    })),
    plus: p => /*#__PURE__*/React.createElement(S, p, /*#__PURE__*/React.createElement("line", {
      x1: "12",
      y1: "5",
      x2: "12",
      y2: "19"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "5",
      y1: "12",
      x2: "19",
      y2: "12"
    })),
    arrowRight: p => /*#__PURE__*/React.createElement(S, p, /*#__PURE__*/React.createElement("line", {
      x1: "4",
      y1: "12",
      x2: "19",
      y2: "12"
    }), /*#__PURE__*/React.createElement("polyline", {
      points: "13 6 19 12 13 18"
    })),
    check: p => /*#__PURE__*/React.createElement(S, p, /*#__PURE__*/React.createElement("polyline", {
      points: "4 12 10 18 20 6"
    })),
    dot: p => /*#__PURE__*/React.createElement(S, p, /*#__PURE__*/React.createElement("circle", {
      cx: "12",
      cy: "12",
      r: "4",
      fill: "currentColor",
      stroke: "none"
    })),
    clock: p => /*#__PURE__*/React.createElement(S, p, /*#__PURE__*/React.createElement("circle", {
      cx: "12",
      cy: "12",
      r: "8"
    }), /*#__PURE__*/React.createElement("polyline", {
      points: "12 7 12 12 16 14"
    })),
    external: p => /*#__PURE__*/React.createElement(S, p, /*#__PURE__*/React.createElement("path", {
      d: "M14 4 h6 v6"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "20",
      y1: "4",
      x2: "11",
      y2: "13"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M18 14 v6 H4 V6 h6"
    })),
    logout: p => /*#__PURE__*/React.createElement(S, p, /*#__PURE__*/React.createElement("path", {
      d: "M14 4 H6 V20 H14"
    }), /*#__PURE__*/React.createElement("polyline", {
      points: "16 8 20 12 16 16"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "20",
      y1: "12",
      x2: "9",
      y2: "12"
    }))
  };
  window.PIcon = Icon;
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/portal/icons.jsx", error: String((e && e.message) || e) }); }

// ui_kits/portal/shell.jsx
try { (() => {
/* YGG portal — app shell: Sidebar + Topbar. */
const {
  useState: useStateS
} = React;
const PI = window.PIcon;
function Sidebar({
  active,
  onSelect,
  onLogout
}) {
  const nav = [["overview", "Overview", PI.grid], ["projects", "Projects", PI.folder], ["agents", "AI agents", PI.bot], ["automations", "Automations", PI.workflow], ["reports", "Reports", PI.chart]];
  return /*#__PURE__*/React.createElement("aside", {
    style: {
      width: 232,
      flex: "none",
      background: "var(--ygg-black)",
      display: "flex",
      flexDirection: "column",
      height: "100%"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      padding: "20px 20px 24px",
      borderBottom: "1px solid #2c2c2c"
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "../../assets/ygg-trinity-horizontal-dark.svg",
    alt: "YGG Group",
    style: {
      height: 26
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      letterSpacing: ".1em",
      textTransform: "uppercase",
      color: "#6B6B6B",
      marginTop: 12,
      fontWeight: 600
    }
  }, "Client portal")), /*#__PURE__*/React.createElement("nav", {
    style: {
      padding: 12,
      display: "flex",
      flexDirection: "column",
      gap: 2,
      flex: 1
    }
  }, nav.map(([id, label, Ico]) => {
    const on = active === id;
    return /*#__PURE__*/React.createElement("button", {
      key: id,
      onClick: () => onSelect(id),
      style: {
        display: "flex",
        alignItems: "center",
        gap: 11,
        padding: "10px 12px",
        borderRadius: 6,
        border: "none",
        cursor: "pointer",
        textAlign: "left",
        fontFamily: "var(--font-body)",
        fontSize: 14,
        fontWeight: on ? 600 : 500,
        color: on ? "#fff" : "#B4B4B8",
        background: on ? "#262626" : "transparent",
        transition: "background .15s, color .15s"
      },
      onMouseEnter: e => {
        if (!on) e.currentTarget.style.background = "#1f1f1f";
      },
      onMouseLeave: e => {
        if (!on) e.currentTarget.style.background = "transparent";
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        color: on ? "#378ADD" : "#6B6B6B",
        display: "flex"
      }
    }, /*#__PURE__*/React.createElement(Ico, {
      size: 18
    })), label);
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 12,
      borderTop: "1px solid #2c2c2c"
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => onSelect("settings"),
    style: navBtn(active === "settings")
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: "#6B6B6B",
      display: "flex"
    }
  }, /*#__PURE__*/React.createElement(PI.settings, {
    size: 18
  })), "Settings"), /*#__PURE__*/React.createElement("button", {
    onClick: onLogout,
    style: navBtn(false)
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: "#6B6B6B",
      display: "flex"
    }
  }, /*#__PURE__*/React.createElement(PI.logout, {
    size: 18
  })), "Sign out")));
}
function navBtn(on) {
  return {
    display: "flex",
    alignItems: "center",
    gap: 11,
    padding: "10px 12px",
    borderRadius: 6,
    width: "100%",
    border: "none",
    cursor: "pointer",
    textAlign: "left",
    fontFamily: "var(--font-body)",
    fontSize: 14,
    fontWeight: on ? 600 : 500,
    color: on ? "#fff" : "#B4B4B8",
    background: on ? "#262626" : "transparent"
  };
}
function Topbar({
  title
}) {
  const [q, setQ] = useStateS("");
  return /*#__PURE__*/React.createElement("header", {
    style: {
      height: 64,
      flex: "none",
      borderBottom: "1px solid var(--border-1)",
      background: "#fff",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "0 28px"
    }
  }, /*#__PURE__*/React.createElement("h1", {
    style: {
      fontFamily: "var(--font-display)",
      fontSize: 22,
      letterSpacing: "-.01em",
      color: "var(--ygg-black)",
      margin: 0
    }
  }, title), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: "relative",
      display: "flex",
      alignItems: "center"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      position: "absolute",
      left: 11,
      color: "var(--fg-3)",
      display: "flex"
    }
  }, /*#__PURE__*/React.createElement(PI.search, {
    size: 16
  })), /*#__PURE__*/React.createElement("input", {
    value: q,
    onChange: e => setQ(e.target.value),
    placeholder: "Search\u2026",
    style: {
      fontFamily: "var(--font-body)",
      fontSize: 14,
      padding: "8px 12px 8px 34px",
      width: 220,
      border: "1px solid var(--border-2)",
      borderRadius: 6,
      outline: "none",
      background: "var(--bg-2)"
    }
  })), /*#__PURE__*/React.createElement("button", {
    style: {
      background: "none",
      border: "none",
      cursor: "pointer",
      color: "var(--fg-1)",
      position: "relative",
      display: "flex"
    }
  }, /*#__PURE__*/React.createElement(PI.bell, {
    size: 20
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      position: "absolute",
      top: -1,
      right: -1,
      width: 7,
      height: 7,
      borderRadius: 999,
      background: "var(--ygg-blue)"
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 9,
      paddingLeft: 6
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 32,
      height: 32,
      borderRadius: 999,
      background: "var(--ygg-blue)",
      color: "#fff",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontWeight: 700,
      fontSize: 13
    }
  }, "HV"), /*#__PURE__*/React.createElement("div", {
    style: {
      lineHeight: 1.2
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      fontWeight: 600,
      color: "var(--ygg-black)"
    }
  }, "Helena V."), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "var(--fg-2)"
    }
  }, "Meridian")))));
}
Object.assign(window, {
  Sidebar,
  Topbar
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/portal/shell.jsx", error: String((e && e.message) || e) }); }

// ui_kits/portal/views.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/* YGG portal — views: Login + content pages. */
const {
  useState: useStateV
} = React;
const V = window.PIcon;

/* ---------- shared bits ---------- */
function StatusDot({
  kind
}) {
  const c = {
    live: "#1E8A5B",
    running: "#1E3A8A",
    paused: "#6B6B6B",
    warn: "#B45309"
  }[kind] || "#6B6B6B";
  return /*#__PURE__*/React.createElement("span", {
    style: {
      width: 7,
      height: 7,
      borderRadius: 999,
      background: c,
      display: "inline-block",
      flex: "none"
    }
  });
}
function Pill({
  children,
  tone = "neutral"
}) {
  const tones = {
    neutral: {
      bg: "var(--bg-3)",
      fg: "var(--fg-1)"
    },
    blue: {
      bg: "var(--ygg-blue-tint)",
      fg: "var(--ygg-blue)"
    },
    ai: {
      bg: "var(--ygg-purple-tint)",
      fg: "var(--ygg-purple)"
    },
    green: {
      bg: "#E7F3EC",
      fg: "#1E8A5B"
    }
  }[tone];
  return /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      fontWeight: 600,
      padding: "3px 9px",
      borderRadius: 999,
      background: tones.bg,
      color: tones.fg,
      display: "inline-flex",
      alignItems: "center",
      gap: 6
    }
  }, children);
}

/* ---------- LOGIN ---------- */
function Login({
  onLogin
}) {
  const [focus, setFocus] = useStateV(null);
  const fld = n => ({
    onFocus: () => setFocus(n),
    onBlur: () => setFocus(null),
    style: {
      width: "100%",
      boxSizing: "border-box",
      fontFamily: "var(--font-body)",
      fontSize: 15,
      padding: "11px 13px",
      border: "1px solid " + (focus === n ? "var(--ygg-blue)" : "var(--border-2)"),
      outline: focus === n ? "2px solid #378ADD" : "none",
      outlineOffset: 1,
      borderRadius: 4,
      background: "#fff"
    }
  });
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: "100vh",
      display: "grid",
      gridTemplateColumns: "1fr 1fr"
    },
    className: "ygg-login"
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 40
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: "100%",
      maxWidth: 360
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "../../assets/ygg-trinity-horizontal-light.svg",
    alt: "YGG Group",
    style: {
      height: 30,
      marginBottom: 40
    }
  }), /*#__PURE__*/React.createElement("h1", {
    style: {
      fontFamily: "var(--font-display)",
      fontSize: 30,
      letterSpacing: "-.02em",
      margin: "0 0 8px"
    }
  }, "Sign in to your portal."), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 15,
      color: "var(--fg-2)",
      margin: "0 0 32px"
    }
  }, "Track your projects, agents, and automations."), /*#__PURE__*/React.createElement("form", {
    onSubmit: e => {
      e.preventDefault();
      onLogin();
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: lbl
  }, "Work email"), /*#__PURE__*/React.createElement("input", _extends({}, fld("email"), {
    type: "email",
    defaultValue: "helena@meridian.com",
    style: {
      ...fld("email").style,
      marginBottom: 16
    }
  })), /*#__PURE__*/React.createElement("label", {
    style: lbl
  }, "Password"), /*#__PURE__*/React.createElement("input", _extends({}, fld("pw"), {
    type: "password",
    defaultValue: "password",
    style: {
      ...fld("pw").style,
      marginBottom: 24
    }
  })), /*#__PURE__*/React.createElement("button", {
    type: "submit",
    style: {
      width: "100%",
      background: "var(--ygg-blue)",
      color: "#fff",
      fontFamily: "var(--font-body)",
      fontWeight: 600,
      fontSize: 15,
      padding: "13px",
      border: "none",
      borderRadius: 4,
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 8
    }
  }, "Sign in ", /*#__PURE__*/React.createElement(V.arrowRight, {
    size: 18
  }))), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 13,
      color: "var(--fg-3)",
      marginTop: 24,
      textAlign: "center"
    }
  }, "Protected by enterprise SSO \xB7 SOC 2"))), /*#__PURE__*/React.createElement("div", {
    style: {
      background: "var(--ygg-black)",
      position: "relative",
      overflow: "hidden",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 40
    },
    className: "ygg-login-aside"
  }, /*#__PURE__*/React.createElement("img", {
    src: "../../assets/ygg-trinity-symbol-dark.svg",
    alt: "",
    "aria-hidden": "true",
    style: {
      position: "absolute",
      right: -120,
      bottom: -100,
      width: 480,
      opacity: .08
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: "relative",
      maxWidth: 360
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-display)",
      fontSize: 28,
      lineHeight: 1.2,
      letterSpacing: "-.02em",
      color: "#fff"
    }
  }, "Every system, one view."), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 15,
      lineHeight: 1.65,
      color: "#9a9aa0",
      marginTop: 16
    }
  }, "The portal connects the software, automations, and AI agents YGG runs for your team \u2014 observable, in real time."))));
}
const lbl = {
  display: "block",
  fontSize: 13,
  fontWeight: 600,
  color: "var(--ygg-black)",
  marginBottom: 7
};

/* ---------- OVERVIEW ---------- */
function Overview() {
  const tiles = [["Active projects", "6", "blue"], ["Agents live", "4", "ai"], ["Automations", "23", "neutral"], ["Uptime · 30d", "99.98%", "green"]];
  const projects = [["Payments integration", "On track", "running", 72, "blue"], ["Data warehouse migration", "On track", "running", 45, "blue"], ["Support AI rollout", "In review", "warn", 88, "ai"]];
  const agents = [["Support triage", "1,284 tickets routed today", "live"], ["Invoice reconciliation", "Last run 4m ago · 0 errors", "live"], ["Report drafting", "Paused by Helena", "paused"]];
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 28,
      overflow: "auto"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "repeat(4,1fr)",
      gap: 16,
      marginBottom: 24
    },
    className: "ygg-tiles"
  }, tiles.map(([l, v, tone]) => /*#__PURE__*/React.createElement("div", {
    key: l,
    style: {
      background: "#fff",
      border: "1px solid var(--border-1)",
      borderRadius: 8,
      padding: "18px 20px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: "var(--fg-2)",
      marginBottom: 10
    }
  }, l), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "baseline",
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-display)",
      fontSize: 34,
      letterSpacing: "-.02em",
      color: "var(--ygg-black)",
      lineHeight: 1
    }
  }, v))))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1.5fr 1fr",
      gap: 16
    },
    className: "ygg-ov-grid"
  }, /*#__PURE__*/React.createElement(Panel, {
    title: "Active projects",
    action: "View all"
  }, projects.map(([name, status, dot, pct, tone], i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      padding: "16px 0",
      borderTop: i ? "1px solid var(--border-1)" : "none"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 15,
      fontWeight: 600,
      color: "var(--ygg-black)"
    }
  }, name), /*#__PURE__*/React.createElement(Pill, {
    tone: dot === "warn" ? "ai" : "blue"
  }, /*#__PURE__*/React.createElement(StatusDot, {
    kind: dot
  }), status)), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      height: 6,
      background: "var(--bg-3)",
      borderRadius: 999,
      overflow: "hidden"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: pct + "%",
      height: "100%",
      background: tone === "ai" ? "var(--ygg-purple)" : "var(--ygg-blue)"
    }
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      fontFamily: "var(--font-mono)",
      color: "var(--fg-2)",
      width: 36,
      textAlign: "right"
    }
  }, pct, "%"))))), /*#__PURE__*/React.createElement(Panel, {
    title: "AI agents",
    action: "Manage"
  }, agents.map(([name, meta, kind], i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      display: "flex",
      alignItems: "flex-start",
      gap: 12,
      padding: "14px 0",
      borderTop: i ? "1px solid var(--border-1)" : "none"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 34,
      height: 34,
      flex: "none",
      borderRadius: 6,
      background: "var(--ygg-purple-tint)",
      color: "var(--ygg-purple)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center"
    }
  }, /*#__PURE__*/React.createElement(V.bot, {
    size: 18
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 7
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 14,
      fontWeight: 600,
      color: "var(--ygg-black)"
    }
  }, name), /*#__PURE__*/React.createElement(StatusDot, {
    kind: kind
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12.5,
      color: "var(--fg-2)",
      marginTop: 3
    }
  }, meta)))))));
}
function Panel({
  title,
  action,
  children
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      background: "#fff",
      border: "1px solid var(--border-1)",
      borderRadius: 8,
      padding: "18px 20px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 4
    }
  }, /*#__PURE__*/React.createElement("h3", {
    style: {
      fontSize: 15,
      fontWeight: 700,
      color: "var(--ygg-black)",
      margin: 0
    }
  }, title), action && /*#__PURE__*/React.createElement("a", {
    href: "#",
    onClick: e => e.preventDefault(),
    style: {
      fontSize: 13,
      fontWeight: 600,
      color: "var(--ygg-blue)",
      textDecoration: "none",
      display: "inline-flex",
      alignItems: "center",
      gap: 4
    }
  }, action, " ", /*#__PURE__*/React.createElement(V.arrowRight, {
    size: 14
  }))), children);
}

/* ---------- GENERIC PLACEHOLDER VIEW ---------- */
function Placeholder({
  icon: Ico,
  title,
  note
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 28,
      height: "100%",
      boxSizing: "border-box"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      background: "#fff",
      border: "1px dashed var(--border-2)",
      borderRadius: 8,
      height: "100%",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
      color: "var(--fg-2)",
      gap: 12,
      minHeight: 360
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--ygg-gray-400)"
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    size: 36
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 17,
      fontWeight: 700,
      color: "var(--ygg-black)"
    }
  }, title), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 14,
      maxWidth: 360,
      margin: 0
    }
  }, note)));
}
Object.assign(window, {
  Login,
  Overview,
  Placeholder,
  StatusDot,
  Pill,
  Panel
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/portal/views.jsx", error: String((e && e.message) || e) }); }

// ui_kits/website/app.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/* YGG website — contact page + app assembly. */
const {
  useState: useStateA
} = React;
const I3 = window.YGGIcon;
function ContactPage({
  onNav
}) {
  const [sent, setSent] = useStateA(false);
  const [focus, setFocus] = useStateA(null);
  const field = name => ({
    onFocus: () => setFocus(name),
    onBlur: () => setFocus(null),
    style: {
      width: "100%",
      boxSizing: "border-box",
      fontFamily: "var(--font-body)",
      fontSize: 15,
      padding: "11px 13px",
      border: "1px solid " + (focus === name ? "var(--ygg-blue)" : "var(--border-2)"),
      outline: focus === name ? "2px solid #378ADD" : "none",
      outlineOffset: 1,
      borderRadius: 4,
      color: "var(--ygg-black)",
      background: "#fff",
      transition: "border-color .15s"
    }
  });
  const label = {
    display: "block",
    fontSize: 13,
    fontWeight: 600,
    color: "var(--ygg-black)",
    marginBottom: 7
  };
  return /*#__PURE__*/React.createElement("section", {
    style: {
      background: "#fff"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 1200,
      margin: "0 auto",
      padding: "80px 32px 96px",
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 72
    },
    className: "ygg-contact-grid"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(Eyebrow, null, "Contact"), /*#__PURE__*/React.createElement("h1", {
    style: {
      fontFamily: "var(--font-display)",
      fontSize: 48,
      lineHeight: 1.05,
      letterSpacing: "-.02em",
      margin: "16px 0 0"
    }
  }, "Talk to our team."), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 17,
      lineHeight: 1.65,
      color: "var(--fg-2)",
      margin: "20px 0 0",
      maxWidth: 420
    }
  }, "Tell us what you're building or integrating. A senior partner \u2014 not a sales rep \u2014 will reply within one business day."), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 40,
      display: "flex",
      flexDirection: "column",
      gap: 18
    }
  }, [["Direct", "partners@ygg.group"], ["Offices", "São Paulo · Lisbon · remote"]].map(([k, v]) => /*#__PURE__*/React.createElement("div", {
    key: k
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      letterSpacing: ".1em",
      textTransform: "uppercase",
      color: "var(--fg-3)",
      fontWeight: 600
    }
  }, k), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 15,
      color: "var(--ygg-black)",
      marginTop: 4
    }
  }, v))))), /*#__PURE__*/React.createElement("div", {
    style: {
      background: "var(--bg-2)",
      border: "1px solid var(--border-1)",
      borderRadius: 10,
      padding: 32
    }
  }, sent ? /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      height: "100%",
      textAlign: "center",
      padding: "40px 0"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 52,
      height: 52,
      borderRadius: 999,
      background: "var(--ygg-blue-tint)",
      color: "var(--ygg-blue)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 18
    }
  }, /*#__PURE__*/React.createElement(I3.check, {
    size: 26
  })), /*#__PURE__*/React.createElement("h3", {
    style: {
      fontFamily: "var(--font-display)",
      fontSize: 24,
      letterSpacing: "-.01em",
      margin: 0
    }
  }, "Message received."), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 15,
      color: "var(--fg-2)",
      margin: "10px 0 24px"
    }
  }, "We'll be in touch within one business day."), /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    onClick: () => setSent(false)
  }, "Send another")) : /*#__PURE__*/React.createElement("form", {
    onSubmit: e => {
      e.preventDefault();
      setSent(true);
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 16,
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: label
  }, "Name"), /*#__PURE__*/React.createElement("input", _extends({}, field("name"), {
    required: true,
    defaultValue: "",
    placeholder: "Helena V\xF6ssen"
  }))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: label
  }, "Work email"), /*#__PURE__*/React.createElement("input", _extends({}, field("email"), {
    type: "email",
    required: true,
    placeholder: "you@company.com"
  })))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: label
  }, "Company"), /*#__PURE__*/React.createElement("input", _extends({}, field("company"), {
    placeholder: "Acme Industries"
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: label
  }, "What do you need?"), /*#__PURE__*/React.createElement("div", {
    style: {
      position: "relative"
    }
  }, /*#__PURE__*/React.createElement("select", _extends({}, field("topic"), {
    style: {
      ...field("topic").style,
      appearance: "none"
    }
  }), /*#__PURE__*/React.createElement("option", null, "Systems integration"), /*#__PURE__*/React.createElement("option", null, "Software development"), /*#__PURE__*/React.createElement("option", null, "AI & automation"), /*#__PURE__*/React.createElement("option", null, "Strategy & architecture")), /*#__PURE__*/React.createElement("span", {
    style: {
      position: "absolute",
      right: 12,
      top: "50%",
      transform: "translateY(-50%)",
      color: "var(--fg-2)",
      pointerEvents: "none"
    }
  }, /*#__PURE__*/React.createElement(I3.chevronDown, {
    size: 18
  })))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 22
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: label
  }, "Project details"), /*#__PURE__*/React.createElement("textarea", _extends({}, field("msg"), {
    rows: 4,
    style: {
      ...field("msg").style,
      resize: "vertical"
    },
    placeholder: "A few lines on what you're building or connecting\u2026"
  }))), /*#__PURE__*/React.createElement(Button, {
    size: "lg",
    onClick: () => {}
  }, "Send message ", /*#__PURE__*/React.createElement(I3.arrowRight, {
    size: 18
  }))))));
}

/* ---------- APP ---------- */
function App() {
  const [page, setPage] = useStateA("home");
  const scrollToId = id => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({
      top: el.getBoundingClientRect().top + window.scrollY - 68,
      behavior: "smooth"
    });
  };
  const onNav = id => {
    if (id === "contact") {
      setPage("contact");
      window.scrollTo({
        top: 0
      });
      return;
    }
    if (id === "home") {
      setPage("home");
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
      return;
    }
    if (page !== "home") {
      setPage("home");
      setTimeout(() => scrollToId(id), 80);
    } else scrollToId(id);
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-body)",
      color: "var(--ygg-black)"
    }
  }, /*#__PURE__*/React.createElement(Nav, {
    onNav: onNav,
    page: page
  }), page === "home" ? /*#__PURE__*/React.createElement("main", null, /*#__PURE__*/React.createElement(Hero, {
    onNav: onNav
  }), /*#__PURE__*/React.createElement(ClientStrip, null), /*#__PURE__*/React.createElement(Services, {
    onNav: onNav
  }), /*#__PURE__*/React.createElement(Metrics, null), /*#__PURE__*/React.createElement(AISection, {
    onNav: onNav
  }), /*#__PURE__*/React.createElement(CaseQuote, null), /*#__PURE__*/React.createElement(CTABand, {
    onNav: onNav
  })) : /*#__PURE__*/React.createElement("main", null, /*#__PURE__*/React.createElement(ContactPage, {
    onNav: onNav
  })), /*#__PURE__*/React.createElement(Footer, {
    onNav: onNav
  }));
}
ReactDOM.createRoot(document.getElementById("root")).render(/*#__PURE__*/React.createElement(App, null));
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/website/app.jsx", error: String((e && e.message) || e) }); }

// ui_kits/website/components.jsx
try { (() => {
/* YGG website — shared presentational components.
   Depends on window.YGGIcon (icons.jsx). Exports to window. */
const {
  useState
} = React;
const I = window.YGGIcon;

/* ---------- primitives ---------- */
function Eyebrow({
  children,
  dark
}) {
  return /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      fontWeight: 600,
      letterSpacing: ".12em",
      textTransform: "uppercase",
      color: dark ? "#378ADD" : "var(--ygg-blue)",
      display: "inline-flex",
      alignItems: "center",
      gap: 8
    }
  }, children);
}
function Button({
  children,
  variant = "primary",
  size = "md",
  onClick,
  href
}) {
  const base = {
    fontFamily: "var(--font-body)",
    fontWeight: 600,
    cursor: "pointer",
    borderRadius: 4,
    border: "1px solid transparent",
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    lineHeight: 1,
    textDecoration: "none",
    transition: "background .18s, color .18s, border-color .18s",
    fontSize: size === "lg" ? 16 : 15,
    padding: size === "lg" ? "14px 24px" : "11px 18px"
  };
  const variants = {
    primary: {
      background: "var(--ygg-blue)",
      color: "#fff"
    },
    ai: {
      background: "var(--ygg-purple)",
      color: "#fff"
    },
    secondary: {
      background: "#fff",
      color: "var(--ygg-black)",
      borderColor: "var(--border-2)"
    },
    ghost: {
      background: "transparent",
      color: "var(--ygg-blue)",
      padding: size === "lg" ? "14px 8px" : "11px 6px"
    },
    onDark: {
      background: "#fff",
      color: "var(--ygg-black)"
    }
  };
  const [h, setH] = useState(false);
  const hover = {
    primary: {
      background: "var(--accent-hover)"
    },
    ai: {
      background: "var(--accent-2-hover)"
    },
    secondary: {
      background: "var(--bg-2)"
    },
    ghost: {
      background: "transparent"
    },
    onDark: {
      background: "#E8E8E8"
    }
  };
  const El = href ? "a" : "button";
  return /*#__PURE__*/React.createElement(El, {
    href: href,
    onClick: onClick,
    onMouseEnter: () => setH(true),
    onMouseLeave: () => setH(false),
    style: {
      ...base,
      ...variants[variant],
      ...(h ? hover[variant] : {})
    }
  }, children);
}

/* ---------- nav ---------- */
function Nav({
  onNav,
  page
}) {
  const [open, setOpen] = useState(false);
  const links = [["Services", "services"], ["AI & automation", "ai"], ["Work", "work"], ["About", "about"]];
  return /*#__PURE__*/React.createElement("header", {
    style: {
      position: "sticky",
      top: 0,
      zIndex: 50,
      background: "rgba(255,255,255,.88)",
      backdropFilter: "blur(8px)",
      borderBottom: "1px solid var(--border-1)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 1200,
      margin: "0 auto",
      padding: "0 32px",
      height: 68,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between"
    }
  }, /*#__PURE__*/React.createElement("a", {
    href: "#",
    onClick: e => {
      e.preventDefault();
      onNav("home");
    },
    style: {
      display: "flex",
      alignItems: "center"
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "../../assets/ygg-trinity-horizontal-light.svg",
    alt: "YGG Group",
    style: {
      height: 30
    }
  })), /*#__PURE__*/React.createElement("nav", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 32
    },
    className: "ygg-desktop-nav"
  }, links.map(([label, id]) => /*#__PURE__*/React.createElement("a", {
    key: id,
    href: "#",
    onClick: e => {
      e.preventDefault();
      onNav(id);
    },
    style: {
      fontSize: 14,
      fontWeight: 500,
      color: page === id ? "var(--ygg-blue)" : "var(--ygg-black)",
      textDecoration: "none"
    }
  }, label)), /*#__PURE__*/React.createElement(Button, {
    size: "md",
    onClick: () => onNav("contact")
  }, "Talk to our team")), /*#__PURE__*/React.createElement("button", {
    className: "ygg-mobile-toggle",
    onClick: () => setOpen(!open),
    style: {
      display: "none",
      background: "none",
      border: "none",
      cursor: "pointer",
      color: "var(--ygg-black)"
    }
  }, open ? /*#__PURE__*/React.createElement(I.close, null) : /*#__PURE__*/React.createElement(I.menu, null))), open && /*#__PURE__*/React.createElement("div", {
    style: {
      borderTop: "1px solid var(--border-1)",
      padding: "12px 32px 20px",
      display: "flex",
      flexDirection: "column",
      gap: 4
    }
  }, links.map(([label, id]) => /*#__PURE__*/React.createElement("a", {
    key: id,
    href: "#",
    onClick: e => {
      e.preventDefault();
      onNav(id);
      setOpen(false);
    },
    style: {
      fontSize: 16,
      fontWeight: 500,
      color: "var(--ygg-black)",
      textDecoration: "none",
      padding: "10px 0"
    }
  }, label)), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 8
    }
  }, /*#__PURE__*/React.createElement(Button, {
    onClick: () => {
      onNav("contact");
      setOpen(false);
    }
  }, "Talk to our team"))));
}

/* ---------- footer ---------- */
function Footer({
  onNav
}) {
  const cols = [["Company", ["About", "Careers", "Contact"]], ["Services", ["Software", "Systems integration", "AI & automation"]], ["Resources", ["Case studies", "Insights", "Security"]]];
  return /*#__PURE__*/React.createElement("footer", {
    style: {
      background: "var(--ygg-black)",
      color: "#fff",
      padding: "72px 32px 40px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 1200,
      margin: "0 auto"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1.4fr 1fr 1fr 1fr",
      gap: 40
    },
    className: "ygg-footer-grid"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("img", {
    src: "../../assets/ygg-trinity-horizontal-dark.svg",
    alt: "YGG Group",
    style: {
      height: 30,
      marginBottom: 18
    }
  }), /*#__PURE__*/React.createElement("p", {
    style: {
      color: "#9a9aa0",
      fontSize: 14,
      lineHeight: 1.6,
      maxWidth: 280,
      margin: 0
    }
  }, "Strategic technology, engineered to connect. Software, systems, automation, and AI for enterprise teams.")), cols.map(([title, items]) => /*#__PURE__*/React.createElement("div", {
    key: title
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      letterSpacing: ".12em",
      textTransform: "uppercase",
      color: "#6B6B6B",
      fontWeight: 600,
      marginBottom: 16
    }
  }, title), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      gap: 11
    }
  }, items.map(it => /*#__PURE__*/React.createElement("a", {
    key: it,
    href: "#",
    onClick: e => e.preventDefault(),
    style: {
      color: "#C9C9CE",
      fontSize: 14,
      textDecoration: "none"
    }
  }, it)))))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 56,
      paddingTop: 24,
      borderTop: "1px solid #2c2c2c",
      display: "flex",
      justifyContent: "space-between",
      color: "#6B6B6B",
      fontSize: 13
    }
  }, /*#__PURE__*/React.createElement("span", null, "\xA9 2026 YGG Group. All rights reserved."), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)"
    }
  }, "Yggdrasil \u2014 the tree that connects worlds"))));
}
Object.assign(window, {
  Eyebrow,
  Button,
  Nav,
  Footer
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/website/components.jsx", error: String((e && e.message) || e) }); }

// ui_kits/website/icons.jsx
try { (() => {
/* YGG icon set — thin-stroke (1.75) Lucide-style outline icons.
   Inline SVG so they render reliably inside React (no CDN timing).
   Matches the brand's geometric, straight-corner, miter-join feel. */
(function () {
  const S = ({
    children,
    size = 20,
    style,
    className
  }) => /*#__PURE__*/React.createElement("svg", {
    xmlns: "http://www.w3.org/2000/svg",
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.75",
    strokeLinecap: "square",
    strokeLinejoin: "miter",
    style: style,
    className: className,
    "aria-hidden": "true"
  }, children);
  const Icon = {
    arrowRight: p => /*#__PURE__*/React.createElement(S, p, /*#__PURE__*/React.createElement("line", {
      x1: "4",
      y1: "12",
      x2: "19",
      y2: "12"
    }), /*#__PURE__*/React.createElement("polyline", {
      points: "13 6 19 12 13 18"
    })),
    arrowUpRight: p => /*#__PURE__*/React.createElement(S, p, /*#__PURE__*/React.createElement("line", {
      x1: "7",
      y1: "17",
      x2: "17",
      y2: "7"
    }), /*#__PURE__*/React.createElement("polyline", {
      points: "8 7 17 7 17 16"
    })),
    check: p => /*#__PURE__*/React.createElement(S, p, /*#__PURE__*/React.createElement("polyline", {
      points: "4 12 10 18 20 6"
    })),
    menu: p => /*#__PURE__*/React.createElement(S, p, /*#__PURE__*/React.createElement("line", {
      x1: "3",
      y1: "6",
      x2: "21",
      y2: "6"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "3",
      y1: "12",
      x2: "21",
      y2: "12"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "3",
      y1: "18",
      x2: "21",
      y2: "18"
    })),
    close: p => /*#__PURE__*/React.createElement(S, p, /*#__PURE__*/React.createElement("line", {
      x1: "5",
      y1: "5",
      x2: "19",
      y2: "19"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "19",
      y1: "5",
      x2: "5",
      y2: "19"
    })),
    layers: p => /*#__PURE__*/React.createElement(S, p, /*#__PURE__*/React.createElement("polygon", {
      points: "12 3 21 8 12 13 3 8 12 3"
    }), /*#__PURE__*/React.createElement("polyline", {
      points: "3 13 12 18 21 13"
    })),
    cpu: p => /*#__PURE__*/React.createElement(S, p, /*#__PURE__*/React.createElement("rect", {
      x: "6",
      y: "6",
      width: "12",
      height: "12"
    }), /*#__PURE__*/React.createElement("rect", {
      x: "9.5",
      y: "9.5",
      width: "5",
      height: "5"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "9",
      y1: "3",
      x2: "9",
      y2: "6"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "15",
      y1: "3",
      x2: "15",
      y2: "6"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "9",
      y1: "18",
      x2: "9",
      y2: "21"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "15",
      y1: "18",
      x2: "15",
      y2: "21"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "18",
      y1: "9",
      x2: "21",
      y2: "9"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "18",
      y1: "15",
      x2: "21",
      y2: "15"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "3",
      y1: "9",
      x2: "6",
      y2: "9"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "3",
      y1: "15",
      x2: "6",
      y2: "15"
    })),
    workflow: p => /*#__PURE__*/React.createElement(S, p, /*#__PURE__*/React.createElement("rect", {
      x: "3",
      y: "4",
      width: "7",
      height: "6"
    }), /*#__PURE__*/React.createElement("rect", {
      x: "14",
      y: "14",
      width: "7",
      height: "6"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M6.5 10 v4 a2 2 0 0 0 2 2 H14"
    })),
    shield: p => /*#__PURE__*/React.createElement(S, p, /*#__PURE__*/React.createElement("path", {
      d: "M12 3 20 6 V11 C20 16 16.5 19.5 12 21 C7.5 19.5 4 16 4 11 V6 Z"
    }), /*#__PURE__*/React.createElement("polyline", {
      points: "8.5 12 11 14.5 15.5 9.5"
    })),
    gauge: p => /*#__PURE__*/React.createElement(S, p, /*#__PURE__*/React.createElement("path", {
      d: "M4 18 A8 8 0 1 1 20 18"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "12",
      y1: "14",
      x2: "16",
      y2: "9"
    })),
    git: p => /*#__PURE__*/React.createElement(S, p, /*#__PURE__*/React.createElement("circle", {
      cx: "6",
      cy: "6",
      r: "2.4"
    }), /*#__PURE__*/React.createElement("circle", {
      cx: "6",
      cy: "18",
      r: "2.4"
    }), /*#__PURE__*/React.createElement("circle", {
      cx: "18",
      cy: "9",
      r: "2.4"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M6 8.4 V15.6"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M15.7 10.2 A6 6 0 0 1 8.4 16"
    })),
    sparkles: p => /*#__PURE__*/React.createElement(S, p, /*#__PURE__*/React.createElement("path", {
      d: "M12 4 L13.4 9 L18 10.5 L13.4 12 L12 17 L10.6 12 L6 10.5 L10.6 9 Z"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M18 15 L18.7 17 L20.5 17.7 L18.7 18.4 L18 20.5 L17.3 18.4 L15.5 17.7 L17.3 17 Z"
    })),
    quote: p => /*#__PURE__*/React.createElement(S, p, /*#__PURE__*/React.createElement("path", {
      d: "M7 7 H11 V12 C11 14.5 9.5 16 7 16.5"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M14 7 H18 V12 C18 14.5 16.5 16 14 16.5"
    })),
    chevronDown: p => /*#__PURE__*/React.createElement(S, p, /*#__PURE__*/React.createElement("polyline", {
      points: "6 9 12 15 18 9"
    }))
  };
  window.YGGIcon = Icon;
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/website/icons.jsx", error: String((e && e.message) || e) }); }

// ui_kits/website/sections.jsx
try { (() => {
/* YGG website — page sections. Depends on window primitives + YGGIcon. */
const I2 = window.YGGIcon;
function Section({
  children,
  dark,
  style,
  id
}) {
  return /*#__PURE__*/React.createElement("section", {
    id: id,
    style: {
      background: dark ? "var(--ygg-black)" : "#fff",
      ...style
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 1200,
      margin: "0 auto",
      padding: "96px 32px"
    }
  }, children));
}

/* ---------- HERO ---------- */
function Hero({
  onNav
}) {
  return /*#__PURE__*/React.createElement("section", {
    style: {
      background: "#fff",
      borderBottom: "1px solid var(--border-1)",
      position: "relative",
      overflow: "hidden"
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "../../assets/ygg-trinity-symbol-light.svg",
    alt: "",
    "aria-hidden": "true",
    style: {
      position: "absolute",
      right: -80,
      top: 40,
      width: 520,
      opacity: .05,
      pointerEvents: "none"
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 1200,
      margin: "0 auto",
      padding: "120px 32px 110px",
      position: "relative"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 760
    }
  }, /*#__PURE__*/React.createElement(Eyebrow, null, "Strategic technology consultancy"), /*#__PURE__*/React.createElement("h1", {
    style: {
      fontFamily: "var(--font-display)",
      fontSize: 72,
      lineHeight: 1.0,
      letterSpacing: "-.02em",
      color: "var(--ygg-black)",
      margin: "20px 0 0"
    }
  }, "Strategic technology, engineered to connect."), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 20,
      lineHeight: 1.6,
      color: "var(--fg-2)",
      margin: "26px 0 0",
      maxWidth: 600
    }
  }, "We design, build, and integrate the software, automation, and AI that move enterprise teams forward."), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 14,
      marginTop: 36,
      flexWrap: "wrap"
    }
  }, /*#__PURE__*/React.createElement(Button, {
    size: "lg",
    onClick: () => onNav("contact")
  }, "Talk to our team ", /*#__PURE__*/React.createElement(I2.arrowRight, {
    size: 18
  })), /*#__PURE__*/React.createElement(Button, {
    size: "lg",
    variant: "secondary",
    onClick: () => onNav("services")
  }, "See how it works")))));
}

/* ---------- CLIENT STRIP ---------- */
function ClientStrip() {
  const names = ["NORDLINK", "Meridian", "ATLAS BANK", "Vorne", "KAUFMANN", "Helio"];
  return /*#__PURE__*/React.createElement("div", {
    style: {
      background: "var(--bg-2)",
      borderBottom: "1px solid var(--border-1)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 1200,
      margin: "0 auto",
      padding: "28px 32px",
      display: "flex",
      alignItems: "center",
      gap: 40,
      flexWrap: "wrap",
      justifyContent: "space-between"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      letterSpacing: ".1em",
      textTransform: "uppercase",
      color: "var(--fg-3)",
      fontWeight: 600
    }
  }, "Trusted by enterprise teams"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 40,
      flexWrap: "wrap"
    }
  }, names.map(n => /*#__PURE__*/React.createElement("span", {
    key: n,
    style: {
      fontFamily: "var(--font-display)",
      fontSize: 18,
      color: "var(--ygg-gray-400)",
      letterSpacing: "-.01em"
    }
  }, n)))));
}

/* ---------- SERVICES ---------- */
function Services({
  onNav
}) {
  const items = [[I2.layers, "Software development", "Custom platforms and products, built to your architecture and shipped on real timelines."], [I2.workflow, "Systems integration", "We connect the platforms your business already runs into one reliable, observable layer."], [I2.cpu, "Automation", "Remove the repetitive work that slows teams down — orchestrated, monitored, and resilient."], [I2.sparkles, "AI agents", "Production AI that triages, drafts, and decides inside your workflows. Specific, measurable, safe.", true], [I2.shield, "Security & reliability", "Engineering-grade practices: observability, access control, and uptime you can put in a contract."], [I2.gauge, "Strategy & architecture", "Senior partners who map the system before a line of code — so the build scales with you."]];
  return /*#__PURE__*/React.createElement(Section, {
    id: "services"
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 640
    }
  }, /*#__PURE__*/React.createElement(Eyebrow, null, "What we do"), /*#__PURE__*/React.createElement("h2", {
    style: {
      fontFamily: "var(--font-display)",
      fontSize: 40,
      lineHeight: 1.1,
      letterSpacing: "-.02em",
      margin: "16px 0 0"
    }
  }, "Connected systems, fewer moving parts.")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "repeat(3, 1fr)",
      gap: 20,
      marginTop: 48
    },
    className: "ygg-services-grid"
  }, items.map(([Ico, title, desc, ai], i) => /*#__PURE__*/React.createElement(ServiceCard, {
    key: i,
    Ico: Ico,
    title: title,
    desc: desc,
    ai: ai
  }))));
}
function ServiceCard({
  Ico,
  title,
  desc,
  ai
}) {
  const [h, setH] = React.useState(false);
  return /*#__PURE__*/React.createElement("div", {
    onMouseEnter: () => setH(true),
    onMouseLeave: () => setH(false),
    style: {
      background: "#fff",
      border: "1px solid " + (h ? "var(--border-2)" : "var(--border-1)"),
      borderRadius: 8,
      padding: 26,
      transition: "border-color .18s, box-shadow .18s, transform .18s",
      boxShadow: h ? "var(--shadow-md)" : "none",
      transform: h ? "translateY(-2px)" : "none"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 40,
      height: 40,
      borderRadius: 6,
      background: ai ? "var(--ygg-purple-tint)" : "var(--ygg-blue-tint)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: ai ? "var(--ygg-purple)" : "var(--ygg-blue)",
      marginBottom: 18
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    size: 22
  })), /*#__PURE__*/React.createElement("h3", {
    style: {
      fontSize: 19,
      fontWeight: 700,
      color: "var(--ygg-black)",
      margin: "0 0 8px"
    }
  }, title), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 14,
      lineHeight: 1.6,
      color: "var(--fg-2)",
      margin: 0
    }
  }, desc));
}

/* ---------- AI SECTION (dark) ---------- */
function AISection({
  onNav
}) {
  return /*#__PURE__*/React.createElement("section", {
    style: {
      background: "var(--ygg-black)",
      position: "relative",
      overflow: "hidden"
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "../../assets/ygg-trinity-dark-neon.svg",
    alt: "",
    "aria-hidden": "true",
    style: {
      position: "absolute",
      left: -60,
      bottom: -60,
      width: 420,
      opacity: .12,
      pointerEvents: "none"
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 1200,
      margin: "0 auto",
      padding: "96px 32px",
      position: "relative",
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 64,
      alignItems: "center"
    },
    className: "ygg-ai-grid"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(Eyebrow, {
    dark: true
  }, /*#__PURE__*/React.createElement(I2.sparkles, {
    size: 14
  }), " AI & automation"), /*#__PURE__*/React.createElement("h2", {
    style: {
      fontFamily: "var(--font-display)",
      fontSize: 40,
      lineHeight: 1.1,
      letterSpacing: "-.02em",
      color: "#fff",
      margin: "16px 0 0"
    }
  }, "AI agents that do the work, not the demo."), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 17,
      lineHeight: 1.65,
      color: "#B4B4B8",
      margin: "20px 0 0",
      maxWidth: 460
    }
  }, "We put AI where it earns its place \u2014 triaging tickets, reconciling data, drafting reports \u2014 inside the systems you already run, with the guardrails enterprise demands."), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 32
    }
  }, /*#__PURE__*/React.createElement(Button, {
    size: "lg",
    variant: "ai",
    onClick: () => onNav("contact")
  }, "Explore AI capability ", /*#__PURE__*/React.createElement(I2.arrowRight, {
    size: 18
  })))), /*#__PURE__*/React.createElement("div", {
    style: {
      background: "#222",
      border: "1px solid #2c2c2c",
      borderRadius: 10,
      padding: 22,
      fontFamily: "var(--font-mono)",
      fontSize: 13.5,
      lineHeight: 1.9,
      color: "#C9C9CE"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      color: "#6B6B6B"
    }
  }, "# support-triage agent \xB7 live"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    style: {
      color: "#378ADD"
    }
  }, "ingest"), " ticket #48213 \u2192 classify"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    style: {
      color: "#A78BFA"
    }
  }, "route"), " \u2192 billing \xB7 priority ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: "#378ADD"
    }
  }, "P2")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    style: {
      color: "#A78BFA"
    }
  }, "draft"), " reply \xB7 attach KB#221"), /*#__PURE__*/React.createElement("div", {
    style: {
      color: "#1E8A5B"
    }
  }, "\u2713 resolved in 1.4s \xB7 human-approved"), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 10,
      paddingTop: 10,
      borderTop: "1px solid #2c2c2c",
      color: "#6B6B6B"
    }
  }, "40% fewer manual steps \xB7 99.98% uptime"))));
}

/* ---------- METRICS ---------- */
function Metrics() {
  const stats = [["40%", "fewer manual steps"], ["99.98%", "platform uptime"], ["18", "enterprise integrations"], ["6 wks", "to first production ship"]];
  return /*#__PURE__*/React.createElement(Section, null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "repeat(4,1fr)",
      gap: 32
    },
    className: "ygg-metrics-grid"
  }, stats.map(([n, l]) => /*#__PURE__*/React.createElement("div", {
    key: l,
    style: {
      borderTop: "2px solid var(--ygg-blue)",
      paddingTop: 18
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-display)",
      fontSize: 48,
      letterSpacing: "-.02em",
      color: "var(--ygg-black)",
      lineHeight: 1
    }
  }, n), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      color: "var(--fg-2)",
      marginTop: 8
    }
  }, l)))));
}

/* ---------- CASE / QUOTE ---------- */
function CaseQuote() {
  return /*#__PURE__*/React.createElement(Section, {
    style: {
      background: "var(--bg-2)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 860
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--ygg-blue)"
    }
  }, /*#__PURE__*/React.createElement(I2.quote, {
    size: 36
  })), /*#__PURE__*/React.createElement("p", {
    style: {
      fontFamily: "var(--font-display)",
      fontSize: 32,
      lineHeight: 1.25,
      letterSpacing: "-.015em",
      color: "var(--ygg-black)",
      margin: "18px 0 0"
    }
  }, "YGG connected four legacy systems we'd been told couldn't talk to each other. Six weeks later it was in production."), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 12,
      marginTop: 28
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 40,
      height: 40,
      borderRadius: 999,
      background: "var(--ygg-gray-300)"
    }
  }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      fontWeight: 600,
      color: "var(--ygg-black)"
    }
  }, "Helena V\xF6ssen"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: "var(--fg-2)"
    }
  }, "CTO, Meridian Logistics")))));
}

/* ---------- CTA ---------- */
function CTABand({
  onNav
}) {
  return /*#__PURE__*/React.createElement("section", {
    style: {
      background: "var(--ygg-blue)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 1200,
      margin: "0 auto",
      padding: "72px 32px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 32,
      flexWrap: "wrap"
    }
  }, /*#__PURE__*/React.createElement("h2", {
    style: {
      fontFamily: "var(--font-display)",
      fontSize: 34,
      letterSpacing: "-.02em",
      color: "#fff",
      margin: 0,
      maxWidth: 620,
      lineHeight: 1.15
    }
  }, "Let's map the systems that move your business."), /*#__PURE__*/React.createElement(Button, {
    size: "lg",
    variant: "onDark",
    onClick: () => onNav("contact")
  }, "Talk to our team ", /*#__PURE__*/React.createElement(I2.arrowRight, {
    size: 18
  }))));
}
Object.assign(window, {
  Section,
  Hero,
  ClientStrip,
  Services,
  ServiceCard,
  AISection,
  Metrics,
  CaseQuote,
  CTABand
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/website/sections.jsx", error: String((e && e.message) || e) }); }

})();
