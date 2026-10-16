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
  const PAL = { black: '#1A1A1A', blue: '#1E3A8A', white: '#FFFFFF', apex: '#378ADD' };
  const S = 20;                          /* world unit -> px */
  const COS = Math.cos(Math.PI / 6);     /* 0.866 — iso 30° */
  const SIN = Math.sin(Math.PI / 6);     /* 0.5 */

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
    const poly = (coords, { acc = false, fill } = {}) => {
      const f = fill !== undefined ? fill : (acc ? accentSoft : bg);
      parts.push(`<polygon points="${coords.join(' ')}" fill="${f}" stroke="${acc ? accent : stroke}"/>`);
    };
    /* a cuboid: draws the three visible faces (left, right, top).
       fills = { top, side } overrides face fills (subtle monochrome shading). */
    const box = (x, y, z, w, d, h, acc = false, fills = null) => {
      const sf = fills ? fills.side : undefined;
      const tf = fills ? fills.top : undefined;
      // left face (y+d)
      poly([P(x, y + d, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x, y + d, z)], { acc, fill: sf });
      // right face (x+w)
      poly([P(x + w, y, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x + w, y, z)], { acc, fill: sf });
      // top face (z+h)
      poly([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], { acc, fill: tf });
    };
    /* shaded slab — equal-size floating layer with top/side tints */
    const slabTop = theme.dark ? '#242424' : '#FFFFFF';
    const slabSide = theme.dark ? '#151515' : '#E8E8E8';
    const accTop = theme.dark ? '#17273f' : '#FFFFFF';
    const accSide = theme.dark ? 'rgba(55,138,221,0.20)' : 'rgba(30,58,138,0.09)';
    const slab = (x, y, z, w, d, h, acc = false) =>
      box(x, y, z, w, d, h, acc, acc ? { top: accTop, side: accSide } : { top: slabTop, side: slabSide });
    const line = (a, b, acc = false) => {
      parts.push(`<polyline points="${P(...a)} ${P(...b)}" fill="none" stroke="${acc ? accent : stroke}"/>`);
    };
    const path = (coords, acc = false) => {
      parts.push(`<polyline points="${coords.map((c) => P(...c)).join(' ')}" fill="none" stroke="${acc ? accent : stroke}"/>`);
    };
    const dot = (x, y, z, r, acc = false) => {
      const [sx, sy] = [(x - y) * COS * S, (x + y) * SIN * S - z * S];
      pts.push([sx - r, sy - r], [sx + r, sy + r]);
      parts.push(`<circle cx="${sx.toFixed(2)}" cy="${sy.toFixed(2)}" r="${r}" fill="${acc ? accent : bg}" stroke="${acc ? accent : stroke}"/>`);
    };
    const node = (x, y, z, r, acc = false) => {
      const sx = (x - y) * COS * S, sy = (x + y) * SIN * S - z * S;
      pts.push([sx - r, sy - r], [sx + r, sy + r]);
      parts.push(`<circle cx="${sx.toFixed(2)}" cy="${sy.toFixed(2)}" r="${r}" fill="${bg}" stroke="${acc ? accent : stroke}"/>`);
    };
    const label = (x, y, z, text) => {
      const sx = (x - y) * COS * S, sy = (x + y) * SIN * S - z * S;
      pts.push([sx - 4, sy - 4], [sx + text.length * 5, sy + 4]);
      parts.push(`<text x="${sx.toFixed(2)}" y="${sy.toFixed(2)}" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="11" letter-spacing="1" fill="${accent}">${text}</text>`);
    };
    const finish = () => {
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      const pad = 16;
      const minx = Math.min(...xs) - pad, miny = Math.min(...ys) - pad;
      const w = Math.max(...xs) - Math.min(...xs) + pad * 2;
      const h = Math.max(...ys) - Math.min(...ys) + pad * 2;
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minx.toFixed(1)} ${miny.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;display:block;background:${bg}">`
        + `<g stroke-width="1.6" stroke-linejoin="miter" stroke-linecap="square" vector-effect="non-scaling-stroke" style="vector-effect:non-scaling-stroke">`
        + parts.join('') + `</g></svg>`;
    };
    return { box, slab, line, path, dot, node, label, finish, _accent: accent, _stroke: stroke };
  }

  const SCENES = {
    /* 1 — Integração de sistemas: junta de dentes — sistema cinza + azul meshing */
    integration(b) {
      b.slab(0, 0, 0, 3.4, 3, 1.6);                 // system A (gray) body
      b.box(3.4, 0, 0, 1.2, 1.0, 1.6, true);        // system B finger (back)
      b.slab(3.4, 1.0, 0, 1.2, 1.0, 1.6);           // system A finger (center)
      b.box(4.6, 0, 0, 3.4, 3, 1.6, true);          // system B (accent) body
      b.box(3.4, 2.0, 0, 1.2, 1.0, 1.6, true);      // system B finger (front)
    },
    /* 2 — Automação de fluxo: esteira + caixas + robô de pórtico (cubo azul) */
    automation(b) {
      b.slab(0, 0, 0, 8.5, 3, 0.5);                 // conveyor deck (shaded)
      b.slab(0.7, 0.9, 0.5, 1.5, 1.5, 1.5);         // box A (left)
      b.slab(4.5, 2.5, 0.5, 0.45, 0.45, 3.0);       // gantry post — back
      b.slab(2.9, 1.3, 0.5, 1.3, 1.3, 1.3);         // box B (mid, back)
      b.box(4.35, 1.05, 0.5, 1.0, 1.0, 1.0, true);  // accent cube (being picked)
      b.line([4.75, 1.3, 3.3], [4.75, 1.3, 2.55]);  // actuator rod
      b.slab(4.45, 1.0, 1.7, 0.6, 0.6, 0.85);       // pick head / carriage
      b.slab(4.5, 0.45, 3.3, 0.45, 2.5, 0.45);      // top beam (spans depth)
      b.slab(4.5, 0.45, 0.5, 0.45, 0.45, 3.0);      // gantry post — front
      b.slab(6.1, 0.8, 0.5, 1.5, 1.5, 1.5);         // box C (right, front)
    },
    /* 3 — Arquitetura de software: 4 lajes iguais flutuando (topo azul) */
    architecture(b) {
      const W = 5, T = 0.42;
      [0, 1.0, 2.0].forEach((z) => {              // three stacked gray slabs
        b.slab(0, 0, z, W, W, T);
        b.node(W, W * 0.7, z + T * 0.5, 3.2);     // via on front-right face
      });
      b.slab(0, 0, 3.3, W, W, T, true);           // accent top, larger gap
      b.node(W, W * 0.7, 3.3 + T * 0.5, 3.2, true);
    },
    /* 4 — Inteligência artificial: chip/processador com núcleo azul */
    ai(b) {
      b.box(0, 0, 0, 5, 5, 0.5);               // chip substrate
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
      b.path([[3.3, 2.5, 0.5], [4.3, 2.5, 0.5]]); b.dot(4.3, 2.5, 0.5, 2.2);
      b.path([[2.5, 3.3, 0.5], [2.5, 4.3, 0.5]]); b.dot(2.5, 4.3, 0.5, 2.2);
      b.path([[1.7, 2.1, 0.5], [0.7, 2.1, 0.5]]); b.dot(0.7, 2.1, 0.5, 2.2);
      b.path([[2.1, 1.7, 0.5], [2.1, 0.7, 0.5]]); b.dot(2.1, 0.7, 0.5, 2.2);
      b.path([[3.3, 1.9, 0.5], [4.0, 1.9, 0.5], [4.0, 1.2, 0.5]]); b.dot(4.0, 1.2, 0.5, 2.2);
      b.path([[1.9, 3.3, 0.5], [1.9, 4.0, 0.5], [1.2, 4.0, 0.5]]); b.dot(1.2, 4.0, 0.5, 2.2);
      // small SMD components on the board
      b.box(0.75, 3.5, 0.5, 0.7, 0.5, 0.22);
      b.box(3.5, 0.75, 0.5, 0.5, 0.7, 0.22);
      // two-tier core (accent) — drawn last so it occludes traces beneath it
      b.box(1.6, 1.6, 0.5, 1.8, 1.8, 0.7, true);
      b.box(2.0, 2.0, 1.2, 1.0, 1.0, 0.45, true);
    },
    /* 5 — Dados / analytics: skyline de blocos (mais alto azul) */
    data(b) {
      b.box(-0.4, -0.4, -0.4, 8.2, 1.8, 0.4);  // base platform
      const bars = [[0, 2.2], [1.5, 3.7], [3.0, 2.6], [4.5, 5.0, true], [6.0, 3.2]];
      bars.forEach(([x, h, acc]) => b.box(x, 0, 0, 1.1, 1.1, h, !!acc));
    },
    /* 6 — Segurança / robustez: BUNKER.A — pirâmide escalonada concêntrica */
    security(b) {
      b.box(0, 0, 0, 6, 6, 1);
      b.box(1, 1, 1, 4, 4, 1);
      b.box(2, 2, 2, 2, 2, 1, true);           // apex accent
      b.label(2.4, 7.2, -0.2, 'BUNKER.A');
    },
  };

  const NAMES = ['integration', 'automation', 'architecture', 'ai', 'data', 'security'];

  function render(name, opts = {}) {
    const b = Builder({ dark: !!opts.dark });
    (SCENES[name] || SCENES.integration)(b);
    return b.finish();
  }

  window.YGGIso = { render, NAMES, PAL };
})();
