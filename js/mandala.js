/* =========================================
   ARTNEST TREASURES — HERO MANDALA
   A faint mandala layout template draws itself in. As soon as it is
   complete (or earlier, on hover / tap), a charcoal plate grows over the whole
   template, the template lines sketch in again in white on the
   plate, and then the dot mandala draws itself:
   fine dotted rings → lotus petal band → wide outer dot border,
   each ring travelling around the full circle, out to the plate's edge.
   It draws once per page visit and then stays; after that, hovering
   tilts the plate toward the pointer.
   Colours come from the brand design tokens.
   ========================================= */

(() => {
  const NS = "http://www.w3.org/2000/svg";
  const toggle = document.querySelector("[data-mandala]");
  if (!toggle) return;
  const templateSvg = toggle.querySelector(".mandala--template");
  const artSvg = toggle.querySelector(".mandala--art");

  const css = getComputedStyle(document.documentElement);
  const token = (name, fallback) => css.getPropertyValue(name).trim() || fallback;

  const C = {
    plate: token("--color-neutral-charcoal", "#2E2E2B"),
    orange: token("--color-brand-burnt-orange", "#C45A2E"),
    ivory: token("--color-brand-warm-ivory", "#F8F5EC"),
    green: token("--color-brand-forest-green", "#2F5D3A"),
    sand: token("--color-neutral-warm-sand", "#DCC9B0"),
    sage: token("--color-neutral-soft-sage", "#A9B89E"),
  };

  const PLATE = 472;   // edge of the painted mandala
  const OUTER = 620;   // edge of the layout template = the full black circle
  const TAU = Math.PI * 2;
  const round = (v) => Math.round(v * 100) / 100;

  const el = (name, attrs, parent) => {
    const node = document.createElementNS(NS, name);
    for (const key in attrs) node.setAttribute(key, attrs[key]);
    parent.appendChild(node);
    return node;
  };


  /* ---------- Background layout template ---------- */

  const TEMPLATE_RINGS = [124, 150, 185, 229, 285, 337, 397, 457, PLATE, 540, OUTER];
  const SPOKES = 32;
  const wire = el("g", { class: "mandala__wire" }, templateSvg);

  for (let k = 0; k < SPOKES; k++) {
    const a = (k / SPOKES) * TAU;
    el("line", {
      class: "wire-spoke",
      x1: round(Math.cos(a) * 30), y1: round(Math.sin(a) * 30),
      x2: round(Math.cos(a) * OUTER), y2: round(Math.sin(a) * OUTER),
      style: `--i:${k}`,
    }, wire);
  }

  // The outermost ring is the last line of the template to finish drawing
  let lastTemplateLine = null;
  TEMPLATE_RINGS.forEach((r, i) => {
    lastTemplateLine = el("circle", { class: "wire-line", r, pathLength: 1, style: `--i:${i + 1}` }, wire);
  });

  [285, 337].forEach((r) => {
    for (let k = 0; k < SPOKES; k++) {
      const a = (k / SPOKES) * TAU;
      el("circle", {
        class: "wire-node",
        cx: round(Math.cos(a) * r), cy: round(Math.sin(a) * r), r: 2.6,
      }, wire);
    }
  });

  el("circle", { class: "wire-line", r: 22, pathLength: 1, style: "--i:0" }, wire);
  el("line", { class: "wire-spoke", x1: -12, y1: 0, x2: 12, y2: 0, style: "--i:0" }, wire);
  el("line", { class: "wire-spoke", x1: 0, y1: -12, x2: 0, y2: 12, style: "--i:0" }, wire);


  /* ---------- Dot-mandala plate, sketched on hover ---------- */

  const art = el("g", { class: "mandala__art" }, artSvg);
  el("circle", { class: "art-base", r: OUTER, fill: C.plate }, art);
  const layer = el("g", {}, art);

  // Drawing timeline: every dot and guide line is registered with
  // its start time, then a single animation loop draws them in order
  // (far cheaper than thousands of delayed CSS transitions).
  const timeline = [];

  // --- White layout template, sketched on the plate once it is full ---
  // The plate takes ~1.1s to grow; the white lines follow, then the dots.
  const LINES_AT = 950;
  const DOTS_AT = 1250; // first dot lands at ~1.9s

  const lines = el("g", { class: "art-lines" }, layer);

  for (let k = 0; k < SPOKES; k++) {
    const a = (k / SPOKES) * TAU;
    const node = el("line", {
      class: "art-spoke",
      x1: round(Math.cos(a) * 30), y1: round(Math.sin(a) * 30),
      x2: round(Math.cos(a) * OUTER), y2: round(Math.sin(a) * OUTER),
      stroke: C.ivory,
    }, lines);
    timeline.push({ node, delay: LINES_AT + 300 + k * 18, duration: 600, kind: "fade" });
  }

  [22, ...TEMPLATE_RINGS].forEach((r, i) => {
    const node = el("circle", {
      class: "art-guide", r, pathLength: 1, stroke: C.ivory,
      "stroke-dasharray": 1, "stroke-dashoffset": 1,
    }, lines);
    timeline.push({ node, delay: LINES_AT + i * 55, duration: 1000, kind: "guide" });
  });

  // --- Dots ---
  const dot = (cx, cy, size, fill, delay) => {
    const node = el("circle", { cx: round(cx), cy: round(cy), r: 0, fill }, layer);
    timeline.push({ node, delay: DOTS_AT + delay, duration: 340, kind: "dot", size });
  };

  // One ring of dots placed in order around the full circle
  const dotRing = ({ r, count, size, color, delay, sweep, offset = 0 }) => {
    for (let k = 0; k < count; k++) {
      const a = ((k + offset) / count) * TAU - Math.PI / 2; // start at 12 o'clock
      dot(Math.cos(a) * r, Math.sin(a) * r, size,
          typeof color === "function" ? color(k) : color,
          delay + (k / count) * sweep);
    }
  };

  // --- 1. Fine dotted rings around the open centre ---
  dotRing({ r: 132, count: 88, size: 2.2, color: C.sage, delay: 650, sweep: 1300 });
  dotRing({ r: 141, count: 94, size: 2.4, color: C.sand, delay: 850, sweep: 1300 });
  dotRing({ r: 150, count: 100, size: 2.6, color: C.orange, delay: 1050, sweep: 1300 });

  // --- 2. Lotus petal band ---
  // Main petals grow outward from small to large dots, with a second,
  // offset set of petals nested between them (as in the painted plate).
  const PETALS = 40;
  const PETAL_START = 1500;
  const PETAL_GAP = 260;
  const PETAL_SWEEP = 1500;


  const mainRows = [
    { r: 166, size: 4.6, color: C.sage },
    { r: 185, size: 5.8, color: C.sand },
    { r: 206, size: 7.0, color: C.orange },
    { r: 229, size: 8.2, color: C.ivory },
    { r: 255, size: 9.6, color: C.sage },
    { r: 285, size: 12, color: C.orange },
  ];

  const nestedRows = [
    { r: 175, size: 3.8, color: C.ivory },
    { r: 195, size: 5.0, color: C.orange },
    { r: 217, size: 6.2, color: C.sage },
    { r: 241, size: 7.4, color: C.sand },
    { r: 268, size: 8.6, color: C.ivory },
  ];

  mainRows.forEach((row, i) => {
    dotRing({ ...row, count: PETALS, delay: PETAL_START + i * PETAL_GAP, sweep: PETAL_SWEEP });
  });

  nestedRows.forEach((row, i) => {
    dotRing({
      ...row, count: PETALS, offset: 0.5,
      delay: PETAL_START + 130 + i * PETAL_GAP, sweep: PETAL_SWEEP,
    });
  });

  // Lotus tips: a Forest Green heart in each large dot,
  // and a fine ivory dotted halo around its outer edge
  const tipDelay = PETAL_START + (mainRows.length - 1) * PETAL_GAP;
  dotRing({ r: 285, count: PETALS, size: 5.4, color: C.green, delay: tipDelay + 220, sweep: PETAL_SWEEP });

  for (let k = 0; k < PETALS; k++) {
    const a = (k / PETALS) * TAU - Math.PI / 2;
    const cx = Math.cos(a) * 285;
    const cy = Math.sin(a) * 285;
    for (let h = 0; h < 9; h++) {
      const t = a + ((-100 + h * 25) * Math.PI) / 180;
      dot(cx + Math.cos(t) * 18, cy + Math.sin(t) * 18, 2.1, C.ivory,
          tipDelay + 380 + (k / PETALS) * PETAL_SWEEP + h * 18);
    }
  }

  // --- 3. Wide outer border of dots ---
  // Honeycomb rows of dots, sketched row by row outward. Colours run
  // on the diagonal, giving the gentle spiral weave of the painted plate.
  const BAND_START = tipDelay + 900;
  const BAND_ROWS = 9;
  const BAND_COUNT = 112;
  const BAND_COLORS = [C.sand, C.orange, C.sage];

  dotRing({ r: 320, count: 150, size: 2, color: C.ivory, delay: BAND_START - 200, sweep: 1500 });

  for (let i = 0; i < BAND_ROWS; i++) {
    dotRing({
      r: 337 + i * 15,
      count: BAND_COUNT,
      size: round(6.2 + i * 0.28),
      color: (k) => BAND_COLORS[(k + i) % 3],
      offset: (i % 2) * 0.5,
      delay: BAND_START + i * 280,
      sweep: 1600,
    });
  }

  // --- 4. Second border, carrying the dots out to the plate's edge ---
  const RIM_START = BAND_START + BAND_ROWS * 280 + 100;
  const RIM_ROWS = 8;

  dotRing({ r: 476, count: 190, size: 2, color: C.ivory, delay: RIM_START - 200, sweep: 1500 });

  for (let i = 0; i < RIM_ROWS; i++) {
    dotRing({
      r: 491 + i * 15,
      count: 156,
      size: 6.4,
      color: (k) => BAND_COLORS[(k + i + 1) % 3],
      offset: (i % 2) * 0.5,
      delay: RIM_START + i * 260,
      sweep: 1600,
    });
  }

  dotRing({ r: 611, count: 240, size: 2, color: C.ivory, delay: RIM_START + RIM_ROWS * 260, sweep: 1500 });


  timeline.sort((a, b) => a.delay - b.delay);


  /* ---------- Drawing loop ---------- */

  const SPEED = 1.5; // timeline playback rate
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  // Gentle overshoot, like paint settling as the dot is pressed down
  const settle = (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);

  const paint = (item, p) => {
    if (item.kind === "dot") {
      item.node.setAttribute("r", round(item.size * settle(p)));
    } else if (item.kind === "fade") {
      item.node.style.opacity = round(p);
    } else {
      item.node.setAttribute("stroke-dashoffset", round(1 - easeInOut(p)));
      item.node.style.opacity = p > 0 ? 1 : 0;
    }
  };

  let startedAt = 0;
  let next = 0;
  let active = [];

  const tick = (now) => {
    const t = (now - startedAt) * SPEED;

    while (next < timeline.length && timeline[next].delay <= t) {
      active.push(timeline[next++]);
    }

    active = active.filter((item) => {
      const p = Math.min(1, (t - item.delay) / item.duration);
      paint(item, p);
      return p < 1;
    });

    if (next < timeline.length || active.length) {
      requestAnimationFrame(tick);
    } else {
      toggle.classList.add("is-complete");
    }
  };

  // Draws once per page visit; the finished plate then stays in place
  let drawn = false;

  const draw = () => {
    if (drawn) return;
    drawn = true;
    toggle.classList.add("is-revealed");
    toggle.setAttribute("aria-label", "Dot mandala plate");
    toggle.removeAttribute("aria-pressed");

    timeline.forEach((item) => paint(item, 0));
    if (reduceMotion.matches) {
      timeline.forEach((item) => paint(item, 1));
      toggle.classList.add("is-complete");
      return;
    }
    startedAt = performance.now();
    requestAnimationFrame(tick);
  };


  /* ---------- Auto-start once the template has rendered ---------- */
  // The template's draw-in is held while the intro loader is showing,
  // so waiting for its final line keeps everything in sequence.

  if (reduceMotion.matches || !lastTemplateLine) {
    // No draw-in animation to wait for: show the plate once the loader has gone
    const whenLoaded = () => {
      if (!document.documentElement.classList.contains("is-loading")) return draw();
      const mo = new MutationObserver(() => {
        if (!document.documentElement.classList.contains("is-loading")) {
          mo.disconnect();
          draw();
        }
      });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    };
    whenLoaded();
  } else {
    lastTemplateLine.addEventListener("animationend", () => setTimeout(draw, 250), { once: true });
  }


  /* ---------- Hover / tap interaction (starts it early) ---------- */

  toggle.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") draw();
  });

  // Tap / click / Enter / Space
  toggle.addEventListener("click", draw);

  // Tilt the plate toward the pointer
  const setTilt = (x, y) => {
    toggle.style.setProperty("--tilt-x", round(x));
    toggle.style.setProperty("--tilt-y", round(y));
  };

  toggle.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || reduceMotion.matches || !drawn) return;
    const box = toggle.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 2 - 1;
    const y = ((e.clientY - box.top) / box.height) * 2 - 1;
    toggle.classList.add("is-tilting");
    setTilt(Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y)));
  });

  toggle.addEventListener("pointerleave", () => {
    toggle.classList.remove("is-tilting");
    setTilt(0, 0);
  });
})();


/* ---------- Hero background: line template ----------
   Concentric circles and radial lines centred on the hero mandala.
   Hidden until the mandala has finished drawing (.is-complete), then
   it sketches outward across the whole hero: lines first, then rings. */

(() => {
  const svg = document.querySelector(".hero-burst");
  const plate = document.querySelector("[data-mandala]");
  if (!svg || !plate) return;
  const NS = "http://www.w3.org/2000/svg";
  const add = (name, attrs) => {
    const n = document.createElementNS(NS, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    svg.appendChild(n);
    return n;
  };

  // radial lines, from just outside the plate to beyond the screen
  const SPOKES = 48;
  for (let i = 0; i < SPOKES; i++) {
    const a = (i / SPOKES) * Math.PI * 2 - Math.PI / 2;
    const r0 = 225, r1 = 1440;
    add("line", {
      class: "bl-spoke", pathLength: 1, style: `--i:${i}`,
      x1: (Math.cos(a) * r0).toFixed(1), y1: (Math.sin(a) * r0).toFixed(1),
      x2: (Math.cos(a) * r1).toFixed(1), y2: (Math.sin(a) * r1).toFixed(1),
    });
  }
  // rings, widening in spacing outward
  // evenly spaced rings out past the far corners of the screen
  for (let r = 230, k = 0; r <= 1440; r += 55, k++) {
    add("circle", { class: "bl-ring" + (k % 3 === 2 ? " bl-ring--dash" : ""), r, pathLength: 1,
                    transform: "rotate(-90)", style: `--i:${k}` });
  }

  // keep the template centred exactly on the mandala
  const host = svg.parentElement;
  const place = () => {
    const h = host.getBoundingClientRect(), p = plate.getBoundingClientRect();
    host.style.setProperty("--bx", `${(p.left + p.width / 2 - h.left).toFixed(1)}px`);
    host.style.setProperty("--by", `${(p.top + p.height / 2 - h.top).toFixed(1)}px`);
  };
  place();
  window.addEventListener("resize", place);
  if ("ResizeObserver" in window) new ResizeObserver(place).observe(host);

  const start = () => { place(); svg.classList.add("is-sketching"); };
  if (plate.classList.contains("is-complete")) return start();
  new MutationObserver((m, obs) => {
    if (plate.classList.contains("is-complete")) { obs.disconnect(); start(); }
  }).observe(plate, { attributes: true, attributeFilter: ["class"] });
})();


/* ---------- Second artwork: dot mandala on a leaf ----------
   After Veda's painted leaf: a pale olive leaf with a black disc of
   yellow, green and blue dot rings, edged in bright green dots.
   Once the plate is complete, drag left to show the leaf and right to
   return to the plate (arrow keys work too). The leaf draws itself
   each time it appears. */

(() => {
  const toggle = document.querySelector("[data-mandala]");
  const svg = document.querySelector(".mandala--leaf");
  if (!toggle || !svg) return;
  const NS = "http://www.w3.org/2000/svg";
  const r1 = (v) => Math.round(v * 10) / 10;
  const el = (name, attrs, parent) => {
    const n = document.createElementNS(NS, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    parent.appendChild(n);
    return n;
  };
  const ms = (v) => `--d:${Math.round(v)}ms`;

  // the leaf draws as it turns into view
  const T0 = 500;

  const C = {
    yellow: "#F2C94C", green: "#7FB848", lime: "#9ED65A", blue: "#46A9D6",
    white: "#FFF8E8", disc: "#121110",
  };

  const defs = el("defs", {}, svg);

  // dried-leaf colouring: golden tan centre, deepening to brown at the edge
  const grad = el("radialGradient", { id: "leaf-grad", cx: "40%", cy: "36%", r: "78%" }, defs);
  [["0%", "#D8B880"], ["40%", "#BE9156"], ["78%", "#9C6A38"], ["100%", "#7E5129"]]
    .forEach(([o, c]) => el("stop", { offset: o, "stop-color": c }, grad));

  // natural mottling across the surface
  const mottle = el("filter", { id: "leaf-mottle", x: "0", y: "0", width: "100%", height: "100%" }, defs);
  el("feTurbulence", { type: "fractalNoise", baseFrequency: "0.012 0.03", numOctaves: 3, seed: 7, result: "n" }, mottle);
  el("feColorMatrix", { in: "n", values: "0 0 0 0 0.35  0 0 0 0 0.2  0 0 0 0 0.08  0 0 0 1.4 -0.55" }, mottle);

  // dots with a soft highlight and contact shadow: painted, raised
  const dotGrad = (id, c) => {
    const gr = el("radialGradient", { id, cx: "38%", cy: "32%", r: "70%" }, defs);
    el("stop", { offset: "0%", "stop-color": "#FFFFFF", "stop-opacity": 0.75 }, gr);
    el("stop", { offset: "28%", "stop-color": c }, gr);
    el("stop", { offset: "100%", "stop-color": c, "stop-opacity": 0.85 }, gr);
    return `url(#${id})`;
  };
  const F = {
    yellow: dotGrad("dg-y", C.yellow), green: dotGrad("dg-g", C.green), lime: dotGrad("dg-l", C.lime),
    blue: dotGrad("dg-b", C.blue), white: dotGrad("dg-w", C.white),
  };
  const raised = el("filter", { id: "dot-raise", x: "-30%", y: "-30%", width: "160%", height: "160%" }, defs);
  el("feDropShadow", { dx: 0, dy: 2.5, stdDeviation: 2, "flood-color": "#000", "flood-opacity": 0.55 }, raised);

  // the leaf leans gently: tip up and to the left, stem down to the right
  const g = el("g", { transform: "rotate(-18)" }, svg);
  const LEAF = "M0 -565 C120 -505 262 -330 270 -80 C276 140 160 330 8 452 C-150 330 -266 140 -262 -90 C-254 -330 -118 -500 0 -565 Z";

  el("feGaussianBlur", { stdDeviation: 14 }, el("filter", { id: "leaf-soft", x: "-20%", y: "-20%", width: "140%", height: "140%" }, defs));
  // dried edge: a touch ragged and uneven
  const rough = el("filter", { id: "leaf-rough", x: "-5%", y: "-5%", width: "110%", height: "110%" }, defs);
  el("feTurbulence", { type: "fractalNoise", baseFrequency: "0.035", numOctaves: 2, seed: 4, result: "t" }, rough);
  el("feDisplacementMap", { in: "SourceGraphic", in2: "t", scale: 9, xChannelSelector: "R", yChannelSelector: "G" }, rough);
  el("path", { class: "lf-fade", d: LEAF, fill: "url(#leaf-grad)", filter: "url(#leaf-rough)", style: ms(T0 + 400) }, g);
  // gentle form: lit along the upper-left half, softly shaded toward the lower-right edge
  const form = el("linearGradient", { id: "leaf-form", x1: "0", y1: "0", x2: "1", y2: "0.25" }, defs);
  [["0%", "#FFF3D6", 0.08], ["50%", "#FFF3D6", 0], ["100%", "#FFF3D6", 0]]
    .forEach(([o, c, op]) => el("stop", { offset: o, "stop-color": c, "stop-opacity": op }, form));
  el("path", { class: "lf-fade", d: LEAF, fill: "url(#leaf-form)", style: ms(T0 + 450) }, g);
  const clipId = "leaf-clip";
  el("path", { d: LEAF }, el("clipPath", { id: clipId }, defs));
  const tex = el("g", { "clip-path": `url(#${clipId})` }, g);
  el("rect", { class: "lf-fade", x: -300, y: -600, width: 600, height: 1080, filter: "url(#leaf-mottle)", opacity: 0.8, style: ms(T0 + 600) }, tex);

  // stem
  // stem: a tapered petiole that grows out of the midrib, matching its colour
  const stemGrad = el("linearGradient", { id: "leaf-stem", x1: "0", y1: "0", x2: "0", y2: "1" }, defs);
  [["0%", "#9A6A35"], ["55%", "#7E5329"], ["100%", "#5E3C1D"]].forEach(([o, c]) => el("stop", { offset: o, "stop-color": c }, stemGrad));
  el("path", { class: "lf-fade", fill: "url(#leaf-stem)", style: ms(T0 + 700),
               d: "M1 395 C4 445 9 500 22 552 C30 582 42 604 56 620 C58 622 61 620 60 617 C47 600 37 579 30 551 C18 500 12 446 13 395 Z" }, g);

  // fine papery crinkle across the dried surface
  const crinkle = el("filter", { id: "leaf-crinkle", x: "0", y: "0", width: "100%", height: "100%" }, defs);
  el("feTurbulence", { type: "fractalNoise", baseFrequency: "0.09 0.22", numOctaves: 3, seed: 11, result: "c" }, crinkle);
  el("feColorMatrix", { in: "c", values: "0 0 0 0 0.25  0 0 0 0 0.15  0 0 0 0 0.06  0 0 0 1.6 -0.75" }, crinkle);
  el("rect", { class: "lf-fade", x: -300, y: -600, width: 600, height: 1080, filter: "url(#leaf-crinkle)", opacity: 0.5, style: ms(T0 + 650) }, tex);

  // vein network: midrib and curved lateral veins, each with a pale highlight
  const veins = el("g", { "clip-path": `url(#${clipId})` }, g);
  const vein = (d, w, t, dur) => {
    // natural veins: slightly darker than the leaf with a soft pale edge
    el("path", { class: "lf-line", d, fill: "none", stroke: "#8A5C2C", "stroke-width": w, "stroke-linecap": "round", opacity: 0.55, pathLength: 1, style: `${ms(t)};--t:${dur}ms` }, veins);
    el("path", { class: "lf-line", d, fill: "none", stroke: "#EAD3A0", "stroke-width": w * 0.45, "stroke-linecap": "round", opacity: 0.6, transform: "translate(-1.2 -0.8)", pathLength: 1, style: `${ms(t + 60)};--t:${dur}ms` }, veins);
  };
  vein("M0 -548 C6 -260 10 120 7 420", 6, T0 + 800, 1000);
  for (let k = 0; k < 9; k++) {
    const y = -470 + k * 105, w = 270 * Math.sin(Math.PI * (k + 0.6) / 9.6);
    [-1, 1].forEach((side) => {
      vein(`M${r1(4 + y * 0.008)} ${y} C${r1(side * w * 0.35)} ${y - 40} ${r1(side * w * 0.7)} ${y - 95} ${r1(side * w * 0.95)} ${y - 150}`, 2.6, T0 + 1000 + k * 60, 700);
    });
  }

  // black disc, edged with bright green dots
  const CY = -90, R = 188;
  const discT = T0 + 1300;
  el("circle", { class: "lf-dot", cx: 0, cy: CY, r: R, fill: C.disc, style: ms(discT) }, g);
  const dots = el("g", { filter: "url(#dot-raise)" }, g);
  const ring = (r, n, size, fill, t0, sweep = 500, offset = 0) => {
    for (let k = 0; k < n; k++) {
      const a = ((k + offset) / n) * Math.PI * 2 - Math.PI / 2;
      el("circle", { class: "lf-dot", cx: r1(Math.cos(a) * r), cy: r1(CY + Math.sin(a) * r), r: size, fill, style: ms(t0 + (k / n) * sweep) }, dots);
    }
  };
  ring(R + 6, 104, 4, F.lime, discT + 200, 900);

  // dot rings from the centre outward, with fine white accents between
  let t = discT + 500;
  const add = (r, n, size, fill, offset = 0) => { ring(r, n, size, fill, t, 520, offset); t += 230; };
  el("circle", { class: "lf-dot", cx: 0, cy: CY, r: 22, fill: F.blue, style: ms(t) }, dots); t += 200;
  el("circle", { class: "lf-dot", cx: 0, cy: CY, r: 7, fill: F.white, style: ms(t) }, dots);
  add(36, 10, 6, F.green);
  add(54, 14, 7.5, F.yellow, 0.5);
  add(66, 28, 2.2, F.white);
  add(78, 16, 9.5, F.blue);
  add(101, 20, 10.5, F.green, 0.5);
  add(117, 40, 2.4, F.white, 0.25);
  add(134, 22, 12, F.yellow);
  add(163, 18, 16, F.yellow, 0.5);
  add(163, 18, 3, F.white);
})();



/* ---------- Third artwork: pen & ink pumpkin ----------
   After Veda's drawing: a wide pumpkin whose ribs alternate between
   columns of spirals, diamond cross-hatching, fine stripes and tiny
   circles, separated by dark bands of white dots; a long fluted stem.
   Drawn in ink on the page, outline first, then each rib's pattern. */

(() => {
  const svg = document.querySelector(".mandala--pumpkin");
  if (!svg) return;
  const NS = "http://www.w3.org/2000/svg";
  const r1 = (v) => Math.round(v * 10) / 10;
  const el = (name, attrs, parent) => {
    const n = document.createElementNS(NS, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    parent.appendChild(n);
    return n;
  };
  const ms = (v) => `--d:${Math.round(v)}ms`;
  const INK = "#1D1C1A", PAPER = "#FBF8F1";
  const defs = el("defs", {}, svg);

  // textures
  const pat = (id, w, h, draw) => draw(el("pattern", { id, width: w, height: h, patternUnits: "userSpaceOnUse" }, defs));
  pat("pk-diamond", 13, 13, (p) => el("path", { d: "M0 0L13 13M13 0L0 13", stroke: INK, "stroke-width": 1.1 }, p));
  pat("pk-stripe", 7, 14, (p) => { el("path", { d: "M3.5 0V14", stroke: INK, "stroke-width": 1.3 }, p); el("circle", { cx: 0, cy: 7, r: 1, fill: INK }, p); });
  pat("pk-rings", 14, 14, (p) => el("circle", { cx: 7, cy: 7, r: 4.2, fill: "none", stroke: INK, "stroke-width": 1.1 }, p));
  pat("pk-scales", 16, 10, (p) => el("path", { d: "M0 10 Q8 -2 16 10 M-8 5 Q0 -7 8 5 M8 5 Q16 -7 24 5", fill: "none", stroke: INK, "stroke-width": 1 }, p));
  pat("pk-stipple", 9, 8, (p) => {
    el("circle", { cx: 2, cy: 2, r: 0.9, fill: INK }, p);
    el("circle", { cx: 6.5, cy: 6, r: 0.9, fill: INK }, p);
  });
  pat("pk-stem", 9, 9, (p) => el("path", { d: "M2 0V9", stroke: INK, "stroke-width": 1 }, p));

  // body geometry: an oblate pumpkin with a dip at the top centre
  const CX = 0, CY = 90, A = 520, B = 330;
  const N = 11;                                   // ribs
  const phis = Array.from({ length: N + 1 }, (_, k) => -Math.PI / 2 + (k / N) * Math.PI);
  const pt = (phi, s) => {                        // s: -1 top … 1 bottom
    const w = A * Math.sqrt(Math.max(0, 1 - s * s));
    const dip = 70 * Math.cos(phi) * Math.max(0, -s) ** 2.2;
    const bulge = 1 + 0.06 * Math.cos(phi);
    return [CX + w * Math.sin(phi) * bulge, CY + B * s + dip];
  };
  const curve = (phi, s0 = -1, s1 = 1, step = 0.04) => {
    const out = [];
    for (let s = s0; s <= s1 + 1e-6; s += step) out.push(pt(phi, s));
    return out;
  };
  const toD = (pts) => pts.map(([x, y], i) => `${i ? "L" : "M"}${r1(x)} ${r1(y)}`).join("");

  // silhouette
  // silhouette: the two outermost rib edges, meeting cleanly at top and base
  const silhouette = toD([...curve(phis[0], -1, 1, 0.02), ...curve(phis[N], -1, 1, 0.02).reverse()]) + "Z";
  el("path", { class: "lf-fade", d: silhouette, fill: PAPER, style: ms(300) }, svg);

  // ribs
  const TYPES = ["diamond", "spiral", "dots-band", "spiral", "stripe", "spiral", "rings", "spiral", "dots-band", "spiral", "scales"];
  const content = el("g", {}, svg);
  let t = 900;
  for (let k = 0; k < N; k++) {
    const a = phis[k], b = phis[k + 1], mid = (a + b) / 2;
    const d = toD([...curve(a), ...curve(b).reverse()]) + "Z";
    const id = `pk-rib-${k}`;
    el("path", { d }, el("clipPath", { id }, defs));
    const rib = el("g", { "clip-path": `url(#${id})` }, content);
    const type = TYPES[k];
    if (type === "spiral") {
      // fine stipple behind the spirals, so no area is left bare
      el("rect", { class: "lf-fade", x: -700, y: -400, width: 1400, height: 900, fill: "url(#pk-stipple)", opacity: 0.55, style: ms(t) }, rib);
      // a column of spirals down the rib, sized to its local width
      for (let s = -0.975; s <= 0.97;) {
        const [xa] = pt(a, s), [xb] = pt(b, s), [x, y] = pt(mid, s);
        const w = Math.abs(xb - xa), r = Math.max(2.4, Math.min(w * 0.42, 24));
        const [, yNext] = pt(mid, s + 0.01);
        const step = (1.72 * r) / Math.max(1, (yNext - y) / 0.01); // slight overlap: a linked chain
        // position on an outer group; the inner group carries the pop-in
        const pos = el("g", { transform: `translate(${r1(x)} ${r1(y)})` }, rib);
        const g = el("g", { class: "lf-dot", style: ms(t + (s + 1) * 420) }, pos);
        el("circle", { r: r1(r), fill: PAPER, stroke: INK, "stroke-width": r1(Math.max(0.9, Math.min(2.2, r * 0.1))) }, g);
        let sp = "";
        for (let q = 0; q <= 60; q++) {
          const th = q * 0.3, rr = (r * 0.82 * q) / 60;
          sp += `${q ? "L" : "M"}${r1(Math.cos(th) * rr)} ${r1(Math.sin(th) * rr)}`;
        }
        el("path", { d: sp, fill: "none", stroke: INK, "stroke-width": r1(Math.max(0.8, Math.min(2, r * 0.09))), "stroke-linecap": "round" }, g);
        s += Math.max(0.012, step);
      }
      // fine dotted edging either side of the spiral column
      [a + (b - a) * 0.12, b - (b - a) * 0.12].forEach((phi) => {
        for (let s = -0.97; s <= 0.97; s += 0.035) {
          const [x, y] = pt(phi, s);
          el("circle", { class: "lf-dot", cx: r1(x), cy: r1(y), r: 1.6, fill: INK, style: ms(t + (s + 1) * 420) }, rib);
        }
      });
    } else if (type === "dots-band") {
      el("path", { class: "lf-fade", d, fill: INK, style: ms(t) }, rib);
      for (let s = -0.975; s <= 0.97;) {
        const [x, y] = pt(mid, s), [xa] = pt(a, s), [xb] = pt(b, s);
        const w = Math.abs(xb - xa), r = Math.max(1.2, Math.min(w * 0.2, 9));
        const [, yNext] = pt(mid, s + 0.01);
        const step = (3.4 * r) / Math.max(1, (yNext - y) / 0.01);
        el("circle", { class: "lf-dot", cx: r1(x), cy: r1(y), r: r1(r), fill: PAPER, style: ms(t + 200 + (s + 1) * 400) }, rib);
        const [x2, y2] = pt(mid, s + Math.max(0.006, step * 0.5));
        el("circle", { class: "lf-dot", cx: r1(x2), cy: r1(y2), r: r1(Math.max(0.7, r * 0.32)), fill: PAPER, style: ms(t + 240 + (s + 1) * 400) }, rib);
        s += Math.max(0.012, step);
      }
    } else {
      const fill = { diamond: "url(#pk-diamond)", stripe: "url(#pk-stripe)", rings: "url(#pk-rings)", scales: "url(#pk-scales)" }[type];
      el("rect", { class: "lf-fade", x: -700, y: -400, width: 1400, height: 900, fill, style: ms(t) }, rib);
    }
    t += 160;
  }

  // dark rib seams: tapered at both ends so they meet the top and base
  // gracefully, with a fine row of white dots
  for (let k = 1; k < N; k++) {
    const phi = phis[k], wMax = 3 + 7 * Math.cos(phi);
    const left = [], right = [];
    for (let s = -0.98; s <= 0.98 + 1e-6; s += 0.04) {
      const half = (wMax / 2) * Math.pow(1 - s * s, 0.6);
      const [x, y] = pt(phi, s);
      left.push([x - half, y]); right.push([x + half, y]);
    }
    const d = toD([...left, ...right.reverse()]) + "Z";
    el("path", { class: "lf-fade", d, fill: INK, style: ms(500 + k * 60) }, svg);
    for (let s = -0.95; s <= 0.95; s += 0.06) {
      const [x, y] = pt(phi, s);
      const r = Math.max(0.9, wMax * 0.16 * Math.pow(1 - s * s, 0.6));
      el("circle", { class: "lf-dot", cx: r1(x), cy: r1(y), r: r1(r), fill: PAPER, style: ms(t + 300 + (s + 1) * 300) }, svg);
    }
  }
  el("path", { class: "lf-line", d: silhouette, fill: "none", stroke: INK, "stroke-width": 3, "stroke-linejoin": "round", pathLength: 1, style: `${ms(0)};--t:1300ms` }, svg);

  // stem: long, curving up and to the left, finely fluted
  const STEM = "M-34 -182 C-44 -290 -70 -380 -120 -450 C-150 -490 -175 -520 -190 -560 C-178 -590 -142 -598 -130 -585 C-118 -540 -96 -500 -62 -462 C-8 -400 26 -300 34 -182 C12 -172 -12 -172 -34 -182 Z";
  el("path", { class: "lf-fade", d: STEM, fill: PAPER, style: ms(1100) }, svg);
  el("path", { d: STEM }, el("clipPath", { id: "pk-stem-clip" }, defs));
  const flutes = el("g", { "clip-path": "url(#pk-stem-clip)" }, svg);
  for (let k = 0; k < 10; k++) {
    const off = -36 + k * 8;
    el("path", { class: "lf-line", d: `M${off} -180 C${off - 6} -300 ${off - 30} -380 ${off - 80} -450 C${off - 110} -490 ${off - 136} -520 ${off - 150} -570`,
                 fill: "none", stroke: INK, "stroke-width": 1.4, pathLength: 1, style: `${ms(1300 + k * 50)};--t:800ms` }, flutes);
  }
  el("path", { class: "lf-line", d: STEM, fill: "none", stroke: INK, "stroke-width": 3.5, pathLength: 1, style: `${ms(1100)};--t:1000ms` }, svg);
  // calyx: a neat rounded collar where the stem meets the pumpkin
  const calyxY = CY - B + 60;
  el("ellipse", { class: "lf-fade", cx: 0, cy: calyxY, rx: 58, ry: 20, fill: PAPER, stroke: INK, "stroke-width": 2.6, style: ms(1150) }, svg);
  let marks = "";
  for (let k = 0; k < 13; k++) {
    const a = Math.PI * (0.05 + 0.9 * (k / 12));
    marks += `M${r1(Math.cos(a) * 18)} ${r1(calyxY + Math.sin(a) * 6)}L${r1(Math.cos(a) * 52)} ${r1(calyxY + Math.sin(a) * 17)}`;
  }
  el("path", { class: "lf-line", d: marks, fill: "none", stroke: INK, "stroke-width": 1.4, "stroke-linecap": "round", pathLength: 1, style: `${ms(1250)};--t:600ms` }, svg);
  for (let k = 0; k < 9; k++) {
    const a = Math.PI * (1.08 + 0.84 * (k / 8));
    el("circle", { class: "lf-dot", cx: r1(Math.cos(a) * 38), cy: r1(calyxY + 2 + Math.sin(a) * 11), r: 1.8, fill: INK, style: ms(1350 + k * 30) }, svg);
  }

  // curl of vine
  el("path", { class: "lf-line", d: "M-130 -470 C-200 -480 -250 -430 -230 -390 C-215 -360 -180 -375 -190 -400 C-196 -415 -215 -410 -212 -398",
               fill: "none", stroke: INK, "stroke-width": 2.4, "stroke-linecap": "round", pathLength: 1, style: `${ms(1800)};--t:900ms` }, svg);
})();


/* ---------- Plate → leaf → pumpkin, cycling automatically ----------
   Once the plate is complete the hero shows each artwork in turn: the
   current piece shrinks away and the next bounces in, then holds for a
   few seconds after drawing. Pauses while hovered or the tab is hidden;
   dragging left/right (or ← / →) moves through them by hand. */

(() => {
  const toggle = document.querySelector("[data-mandala]");
  if (!toggle) return;
  const views = [".mandala--art", ".mandala--leaf", ".mandala--pumpkin"]
    .map((sel) => toggle.querySelector(sel)).filter(Boolean);
  const LABELS = ["Dot mandala plate", "Dot mandala on a leaf", "Pen and ink pumpkin"];
  // how long each piece stays (includes its drawing time)
  const HOLD = [6000, 8500, 8500];
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let current = 0, timer = 0, hovering = false;

  const render = () => {
    views.forEach((v, i) => {
      v.classList.add("hero-view");
      v.classList.toggle("is-shown", i === current);
      v.classList.toggle("is-before", i < current);
      v.classList.toggle("is-after", i > current);
    });
    toggle.classList.toggle("show-alt", current !== 0);
    toggle.setAttribute("aria-label", `${LABELS[current]} — drag left or right for more artworks`);
  };

  const go = (i) => {
    if (!toggle.classList.contains("is-complete")) return;
    i = (i + views.length) % views.length;
    if (i === current) return;
    views.forEach((v) => v.classList.remove("is-entering"));
    // restart the incoming piece's drawing and bounce
    views[i].classList.remove("is-shown");
    void views[i].getBoundingClientRect();
    current = i;
    views[i].classList.add("is-entering");
    render();
    schedule();
  };

  const schedule = () => {
    clearTimeout(timer);
    if (reduce) return;
    timer = setTimeout(function tick() {
      if (document.hidden || hovering) { timer = setTimeout(tick, 1000); return; }
      go(current + 1);
    }, HOLD[current]);
  };

  // start cycling once the plate has finished drawing
  const begin = () => schedule();
  if (toggle.classList.contains("is-complete")) begin();
  else new MutationObserver((m, obs) => {
    if (toggle.classList.contains("is-complete")) { obs.disconnect(); begin(); }
  }).observe(toggle, { attributes: true, attributeFilter: ["class"] });

  toggle.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hovering = true; });
  toggle.addEventListener("pointerleave", () => { hovering = false; });

  // manual: drag / swipe or arrow keys
  let downX = null, dragged = false;
  toggle.addEventListener("pointerdown", (e) => {
    if (!toggle.classList.contains("is-complete")) return;
    downX = e.clientX; dragged = false;
    toggle.classList.add("is-dragging");
    toggle.setPointerCapture?.(e.pointerId);
  });
  toggle.addEventListener("pointerup", (e) => {
    toggle.classList.remove("is-dragging");
    if (downX === null) return;
    const dx = e.clientX - downX;
    downX = null;
    if (Math.abs(dx) > 50) { dragged = true; go(current + (dx < 0 ? 1 : -1)); }
  });
  toggle.addEventListener("pointercancel", () => { downX = null; toggle.classList.remove("is-dragging"); });
  toggle.addEventListener("click", (e) => { if (dragged) { e.stopImmediatePropagation(); dragged = false; } }, true);
  toggle.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); go(current + 1); }
    if (e.key === "ArrowRight") { e.preventDefault(); go(current - 1); }
  });

  render();
})();
