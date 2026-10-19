/* =========================================
   ARTNEST TREASURES — ABOUT INTRO ARTWORK CYCLE
   1 · Once the background template has drawn, its right half fills
       with dots, ring by ring. The dotted half then turns slowly with
       the template; it fades out as it passes to the left (behind the
       text) and reappears as it comes round to the right.
   2 · A dark peepal (heart) leaf draws itself with a warm dot mandala
       (after Veda's painted leaf).
   3 · A pen & ink dragonfly flies in, rests on the leaf, then flies
       off and disappears.
   ========================================= */

(() => {
  const host = document.querySelector(".intro-cycle");
  if (!host) return;

  const NS = "http://www.w3.org/2000/svg";
  const TAU = Math.PI * 2;
  const r1 = (v) => Math.round(v * 10) / 10;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const el = (name, attrs, parent) => {
    const n = document.createElementNS(NS, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    parent.appendChild(n);
    return n;
  };

  // each view tracks its last animation time, so it knows how long to hold
  const makeView = (label) => {
    const svg = el("svg", { class: "icv", viewBox: "-500 -500 1000 1000", focusable: "false", "aria-label": label }, host);
    const defs = el("defs", {}, svg);
    const view = { svg, defs, end: 0 };
    view.mark = (t, dur = 400) => { view.end = Math.max(view.end, t + dur); };
    view.line = ({ tag = "path", ...attrs }, parent, d, t = 1200) => {
      view.mark(d, t);
      return el(tag, { ...attrs, class: "cv-line", pathLength: 1, style: `--d:${Math.round(d)}ms;--t:${t}ms` }, parent);
    };
    view.fade = (tag, attrs, parent, d, o = 1) => {
      view.mark(d, 800);
      return el(tag, { ...attrs, class: "cv-fade", style: `--d:${Math.round(d)}ms;--o:${o}` }, parent);
    };
    view.dot = (cx, cy, r, fill, parent, d) => {
      view.mark(d, 360);
      return el("circle", { class: "cv-dot", cx: r1(cx), cy: r1(cy), r: r1(r), fill, style: `--d:${Math.round(d)}ms` }, parent);
    };
    // one ring of dots, laid clockwise from 12 o'clock
    view.ring = (cx, cy, rad, n, size, colors, parent, t0, sweep = 700, offset = 0) => {
      for (let k = 0; k < n; k++) {
        const a = ((k + offset) / n) * TAU - Math.PI / 2;
        view.dot(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, size, colors[k % colors.length], parent, t0 + (k / n) * sweep);
      }
    };
    // raised, painted look for dots
    view.raised = () => {
      const f = el("filter", { id: `raise-${label.length}-${Math.random().toString(36).slice(2, 6)}`, x: "-30%", y: "-30%", width: "160%", height: "160%" }, defs);
      el("feDropShadow", { dx: 0, dy: 1.5, stdDeviation: 1.2, "flood-color": "#000", "flood-opacity": 0.45 }, f);
      return `url(#${f.id})`;
    };
    return view;
  };

  /* ---------- 1 · Dots fill the right half of the background template ---------- */
  const tpl = document.querySelector(".intro-mandala--dots");
  let dotsDone = 0;
  if (tpl) {
    const COLORS = ["#2E2E2B", "#2F5D3A", "#C45A2E", "#8A6A45"];
    const T0 = 2600; // after the template's rings have drawn
    let row = 0, t = T0;
    for (let r = 120; r <= 545; r += 20, row++) {
      const size = 3 + (r / 545) * 6.5;
      const span = Math.PI; // right half: from 12 o'clock round to 6 o'clock
      const n = Math.max(6, Math.round((span * r) / (size * 2.9)));
      for (let k = 0; k <= n; k++) {
        const a = -Math.PI / 2 + (k / n) * span + (row % 2) * (span / n / 2);
        if (a > Math.PI / 2) continue;
        el("circle", {
          class: "cv-dot", cx: r1(Math.cos(a) * r), cy: r1(Math.sin(a) * r), r: r1(size),
          fill: COLORS[row % COLORS.length], style: `--d:${Math.round(t + (k / n) * 650)}ms`,
        }, tpl);
      }
      t += 120;
    }
    dotsDone = t + 900;
    requestAnimationFrame(() => tpl.classList.add("is-shown"));
  }

  let peepal = null;

  /* ---------- 2 · Dark peepal (heart) leaf with a warm dot mandala ---------- */
  {
    const v = makeView("Dot mandala in red, orange and yellow on a dark peepal leaf");
    peepal = v;
    const g = el("g", { transform: "rotate(-28) translate(0 10)" }, v.svg);
    const LEAF = "M0 -300 C-60 -385 -320 -390 -355 -170 C-385 40 -200 220 -62 370 C-32 410 -12 460 0 530 C12 460 32 410 62 370 C200 220 385 40 355 -170 C320 -390 60 -385 0 -300 Z";

    const rg = el("radialGradient", { id: "peepal", cx: "40%", cy: "30%", r: "80%" }, v.defs);
    [["0%", "#3B2720"], ["60%", "#21140F"], ["100%", "#120A07"]].forEach(([o, c]) => el("stop", { offset: o, "stop-color": c }, rg));
    el("path", { d: LEAF }, el("clipPath", { id: "peepal-clip" }, v.defs));

    v.line({ d: LEAF, fill: "none", stroke: "#5B3A2C", "stroke-width": 4 }, g, 0, 1300);
    v.fade("path", { d: LEAF, fill: "url(#peepal)" }, g, 800);
    const inner = el("g", { "clip-path": "url(#peepal-clip)" }, g);
    // soft sheen and faint veins
    v.fade("ellipse", { cx: -120, cy: -170, rx: 170, ry: 110, fill: "#FFFFFF", transform: "rotate(-30 -120 -170)" }, inner, 1000, 0.05);
    v.line({ d: "M0 -300 C2 -100 2 200 0 520", fill: "none", stroke: "#6B4A3A", "stroke-width": 3, opacity: 0.6 }, inner, 900, 1000);
    for (let k = 0; k < 6; k++) {
      const y = -230 + k * 105;
      [-1, 1].forEach((sd) => v.line({ d: `M0 ${y} C${sd * 90} ${y - 20} ${sd * 200} ${y - 10} ${sd * 300} ${y + 50}`, fill: "none", stroke: "#6B4A3A", "stroke-width": 1.8, opacity: 0.45 }, inner, 1000 + k * 60, 700));
    }
    // stem
    v.line({ d: "M0 -300 C10 -360 30 -420 70 -470", fill: "none", stroke: "#3A2A20", "stroke-width": 8, "stroke-linecap": "round" }, g, 700, 600);

    // dots: small centre rings growing to large red dots at the edge
    const dots = el("g", { filter: v.raised() }, inner);
    const RED = "#D7263D", ORANGE = "#F08A24", YELLOW = "#F6D23C", MAGENTA = "#C2185B", WHITE = "#FFF6E6";
    const cx = 0, cy = -25;
    let t = 2000;
    v.dot(cx, cy, 22, RED, dots, t); t += 150;
    v.dot(cx, cy, 8, YELLOW, dots, t); t += 150;
    [[38, 12, 5, [YELLOW]], [55, 16, 7, [ORANGE]], [74, 18, 5, [WHITE]], [94, 22, 9, [RED]],
     [118, 28, 6, [YELLOW]], [142, 26, 11, [ORANGE]], [170, 36, 6, [MAGENTA, YELLOW]],
     [198, 30, 13, [YELLOW]], [230, 28, 17, [RED]], [262, 60, 4, [WHITE, YELLOW]]]
      .forEach(([rad, n, size, colors], i) => { v.ring(cx, cy, rad, n, size, colors, dots, t, 700, (i % 2) * 0.5); t += 270; });
  }

  /* ---------- 3 · A pen & ink dragonfly visits the leaf, then flies away ---------- */
  const INK = "#2E2E2B", PAPER = "#F8F5EC";
  let fly = null;
  if (peepal) {
    // perched on the leaf's upper lobe, head toward the tip;
    // drawn after Veda's "Wings of Serenity" damselfly (js/damselfly.js)
    const perch = el("g", { transform: "translate(70 -250) rotate(28) scale(3.1)" }, peepal.svg);
    fly = el("g", { class: "ic-fly" }, perch);
    if (window.drawDamselfly) window.drawDamselfly(fly, peepal.defs, { ink: INK, paper: PAPER, wingClass: "ic-wing" });
  }

  /* ---------- Sequence ---------- */
  const leaf = host.querySelector(".icv");
  const show = () => leaf && leaf.classList.add("is-shown");

  if (reduce) { if (tpl) tpl.classList.add("is-shown"); show(); return; }

  const drawTime = () => {
    let max = 0;
    leaf.querySelectorAll("[style]").forEach((n) => {
      const d = parseFloat(n.style.getPropertyValue("--d")) || 0;
      const t = parseFloat(n.style.getPropertyValue("--t")) || 800;
      max = Math.max(max, d + t);
    });
    return max + 450;
  };

  // leaf once the template's dots are in; then the dragonfly visits:
  // flies in (wings beating), rests, then flies off and disappears
  setTimeout(() => {
    show();
    if (!fly) return;
    const t = drawTime() + 300;
    setTimeout(() => fly.classList.add("is-arriving", "is-beating"), t);
    setTimeout(() => fly.classList.remove("is-beating"), t + 2400);
    setTimeout(() => fly.classList.add("is-beating", "is-leaving"), t + 5600);
  }, dotsDone);
})();
