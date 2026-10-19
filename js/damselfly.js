/* =========================================
   ARTNEST TREASURES — PEN & INK DAMSELFLY
   Drawn after Veda's "Wings of Serenity": a broad head with large
   round eyes, raised front legs, a crosshatched thorax, a long
   dotted and segmented abdomen, outer wings in a brick-net pattern
   and inner wings in fish-scale pattern with dotted tips.

   window.drawDamselfly(parent, defs, opts) draws it into `parent`
   (an SVG <g>), head toward -y, tail toward +y, centred on the
   thorax. Each wing sits in its own group of class `wingClass`
   whose origin is the wing root (for beating animations).
   About 120 units long and 125 wide.
   ========================================= */

(() => {
  const NS = "http://www.w3.org/2000/svg";
  const r = (v) => Math.round(v * 100) / 100;
  const el = (name, attrs, parent) => {
    const n = document.createElementNS(NS, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    parent.appendChild(n);
    return n;
  };

  let uid = 0;

  window.drawDamselfly = (parent, defs, opts = {}) => {
    const INK = opts.ink || "#2E2E2B";
    const PAPER = opts.paper || "#F8F5EC";
    const wingClass = opts.wingClass || "wing";
    const id = `df${++uid}`;
    const line = { fill: "none", stroke: INK, "stroke-linecap": "round", "stroke-linejoin": "round" };

    // ----- patterns: brick net, fish scales, dots, crosshatch -----
    const pat = (name, w, h, draw) => {
      const p = el("pattern", { id: `${id}-${name}`, width: w, height: h, patternUnits: "userSpaceOnUse" }, defs);
      el("rect", { width: w, height: h, fill: PAPER }, p);
      draw(p);
      return `url(#${id}-${name})`;
    };
    const BRICK = pat("brick", 4, 2.6, (p) =>
      el("path", { ...line, "stroke-width": 0.32, d: "M0 0H4M0 1.3H4M0 0V1.3M2 1.3V2.6" }, p));
    const SCALES = pat("scales", 4, 2.4, (p) =>
      el("path", { ...line, "stroke-width": 0.36, d: "M0 2.4A2 2 0 0 1 4 2.4M-2 1.2A2 2 0 0 1 2 1.2M2 1.2A2 2 0 0 1 6 1.2" }, p));
    const DOTS = pat("dots", 1.8, 1.8, (p) => {
      el("circle", { cx: 0.45, cy: 0.45, r: 0.42, fill: "none", stroke: INK, "stroke-width": 0.22 }, p);
      el("circle", { cx: 1.35, cy: 1.35, r: 0.42, fill: "none", stroke: INK, "stroke-width": 0.22 }, p);
    });
    const HATCH = pat("hatch", 1.6, 1.6, (p) =>
      el("path", { ...line, "stroke-width": 0.26, d: "M0 0L1.6 1.6M1.6 0L0 1.6" }, p));

    // ----- wings: long paddles, narrow at the root, rounded at the tip -----
    const wingPath = (L, W) =>
      `M0 0 C${r(L * 0.22)} ${r(-W * 0.4)} ${r(L * 0.5)} ${r(-W)} ${r(L * 0.82)} ${r(-W * 0.95)} ` +
      `C${r(L * 1.03)} ${r(-W * 0.9)} ${r(L * 1.03)} ${r(W * 0.75)} ${r(L * 0.82)} ${r(W * 0.8)} ` +
      `C${r(L * 0.5)} ${r(W * 0.85)} ${r(L * 0.22)} ${r(W * 0.35)} 0 0Z`;

    const wing = (x, y, angle, L, W, inner) => {
      const root = el("g", { transform: `translate(${x} ${y}) rotate(${angle})` }, parent);
      const g = el("g", { class: wingClass }, root);
      const d = wingPath(L, W);
      el("path", { d, fill: inner ? SCALES : BRICK }, g);
      if (inner) {
        // dotted tip and a few scale panels, kept inside the wing
        const cid = `${id}-clip${uid++}`;
        el("path", { d }, el("clipPath", { id: cid }, defs));
        const c = el("g", { "clip-path": `url(#${cid})` }, g);
        el("ellipse", { cx: r(L * 0.92), cy: r(-W * 0.05), rx: r(L * 0.16), ry: r(W * 1.1), fill: DOTS }, c);
        el("path", { ...line, "stroke-width": 0.45, d: `M${r(L * 0.76)} ${r(-W)} Q${r(L * 0.7)} 0 ${r(L * 0.76)} ${r(W)}` }, c);
        el("path", { ...line, "stroke-width": 0.4, d: `M${r(L * 0.3)} ${r(-W)} Q${r(L * 0.45)} 0 ${r(L * 0.32)} ${r(W)}M${r(L * 0.5)} ${r(-W)} Q${r(L * 0.62)} 0 ${r(L * 0.5)} ${r(W)}` }, c);
        el("ellipse", { cx: r(L * 0.4), cy: r(-W * 0.25), rx: r(L * 0.08), ry: r(W * 0.3), fill: DOTS, stroke: INK, "stroke-width": 0.35 }, c);
      }
      // outline: a fine line edged with tiny beads, as in the drawing
      el("path", { ...line, d, "stroke-width": 1.1 }, g);
      for (let k = 1; k < 12; k++) {
        const t = k / 12;
        el("circle", { cx: r(L * t * 0.98), cy: r(-W * 0.92 * Math.sin(t * Math.PI * 0.95)), r: 0.45, fill: INK }, g);
      }
    };

    // outer (larger) wings sweep down and out; inner wings lie close to the body
    wing(-2, -4, 136, 62, 13, false);
    wing(2, -4, 44, 62, 13, false);
    wing(-1.5, 0, 108, 54, 9.5, true);
    wing(1.5, 0, 72, 54, 9.5, true);

    // ----- legs: front pair raised, the others out to the sides -----
    const leg = (pts) => {
      const d = "M" + pts.map((p) => p.join(" ")).join("L");
      el("path", { ...line, d, "stroke-width": 1.2 }, parent);
      el("path", { ...line, d, "stroke-width": 0.5, stroke: PAPER, "stroke-dasharray": "0.1 1.3" }, parent);
    };
    leg([[-3, -14], [-14, -27], [-17, -40], [-14, -42]]);
    leg([[3, -14], [14, -27], [17, -40], [14, -42]]);
    leg([[-3, -9], [-15, -2], [-24, 16], [-21, 19]]);
    leg([[3, -9], [15, -2], [24, 16], [21, 19]]);

    // ----- abdomen: long and slim, dotted, segmented -----
    const abd = "M-2.4 2 L-2 82 Q0 88 2 82 L2.4 2Z";
    el("path", { d: abd, fill: DOTS, stroke: INK, "stroke-width": 1.1, "stroke-linejoin": "round" }, parent);
    for (let k = 0; k < 8; k++) {
      const y = 8 + k * 9.5;
      el("path", { ...line, "stroke-width": 0.7, d: `M-2.3 ${y}H2.3` }, parent);
    }

    // ----- thorax: crosshatched, a little wider -----
    el("path", { d: "M-4.6 -16 C-6 -8 -5.4 -1 -2.6 3 L2.6 3 C5.4 -1 6 -8 4.6 -16Z", fill: HATCH, stroke: INK, "stroke-width": 1.1, "stroke-linejoin": "round" }, parent);
    // collar of beads
    el("rect", { x: -4, y: -20.5, width: 8, height: 4.6, rx: 2.2, fill: DOTS, stroke: INK, "stroke-width": 1 }, parent);

    // ----- head: broad, with two large eyes and short antennae -----
    el("path", { ...line, "stroke-width": 0.8, d: "M-2.5 -27L-4.6 -32M2.5 -27L4.6 -32" }, parent);
    el("path", { d: "M-9 -23.5 C-9 -29 9 -29 9 -23.5 C9 -20 -9 -20 -9 -23.5Z", fill: DOTS, stroke: INK, "stroke-width": 1 }, parent);
    [-1, 1].forEach((s) => {
      el("circle", { cx: s * 8.6, cy: -24.6, r: 4.2, fill: INK }, parent);
      el("circle", { cx: s * 8.6, cy: -24.6, r: 2.6, fill: "none", stroke: PAPER, "stroke-width": 0.5 }, parent);
      el("circle", { cx: s * 8.6 - s * 1.1, cy: -26, r: 1, fill: PAPER }, parent);
    });
  };
})();
