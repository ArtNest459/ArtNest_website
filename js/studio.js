/* =========================================
   ARTNEST TREASURES — ABOUT / STUDIO PAGE
   Each [data-reveal] block rises softly out of a light blur once it
   scrolls into view; blocks arriving together are staggered.
   Content stays fully visible without JavaScript.
   ========================================= */

(() => {
  // text blocks reveal line by line (each child rises in turn), like the
  // homepage; the artworks and the Work in progress heading join in
  document.querySelectorAll(".studio :is(.studio-artist__copy, .studio-practice__copy, .stall__copy)[data-reveal]").forEach((box) => {
    box.removeAttribute("data-reveal");
    [...box.children].forEach((c) => {
      // plain paragraphs keep their body-copy style once is-inview is added
      if (c.tagName === "P" && !c.className) c.classList.add("studio-copy");
      c.setAttribute("data-reveal", "");
    });
  });
  document.querySelectorAll(".studio :is(.studio-practice__art, .process__head > *)").forEach((n) => n.setAttribute("data-reveal", ""));

  const blocks = document.querySelectorAll(".studio [data-reveal]");
  if (!blocks.length || !("IntersectionObserver" in window)) return;

  document.documentElement.classList.add("has-reveal");

  // blocks that come into view together rise one after another
  const io = new IntersectionObserver((entries) => {
    entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
      .forEach((entry, k) => {
        entry.target.style.setProperty("--reveal-delay", `${Math.min(k, 8) * 110}ms`);
        entry.target.classList.add("is-inview");
        io.unobserve(entry.target);
      });
  }, { threshold: 0.15, rootMargin: "0px 0px -5% 0px" });

  blocks.forEach((block) => io.observe(block));
})();


/* ---------- Studio intro illustration ----------
   A faint mandala layout template, and a compound leaf (after Veda's
   dot-painted leaf) that is sketched stem-first, leaflet by leaflet,
   then edged with two rows of dots in the brand colours. */

(() => {
  const NS = "http://www.w3.org/2000/svg";
  const mandala = document.querySelector(".intro-mandala");
  const leaf = document.querySelector(".intro-leaf");
  if (!mandala || !leaf) return;

  const r2 = (v) => Math.round(v * 10) / 10;
  const el = (name, attrs, parent) => {
    const node = document.createElementNS(NS, name);
    for (const k in attrs) node.setAttribute(k, attrs[k]);
    parent.appendChild(node);
    return node;
  };

  // ---------- Mandala template ----------
  const SPOKES = 32;
  for (let k = 0; k < SPOKES; k++) {
    const a = (k / SPOKES) * Math.PI * 2;
    el("line", {
      class: "spoke", style: `--i:${k}`,
      x1: r2(Math.cos(a) * 40), y1: r2(Math.sin(a) * 40),
      x2: r2(Math.cos(a) * 540), y2: r2(Math.sin(a) * 540),
    }, mandala);
  }
  [40, 95, 150, 210, 270, 335, 400, 470, 540].forEach((r, i) => {
    el("circle", { class: "ring", r, pathLength: 1, style: `--i:${i}` }, mandala);
  });
  [210, 400].forEach((r) => {
    for (let k = 0; k < SPOKES; k++) {
      const a = (k / SPOKES) * Math.PI * 2;
      el("circle", { class: "node", r: 3, cx: r2(Math.cos(a) * r), cy: r2(Math.sin(a) * r) }, mandala);
    }
  });

  // ---------- Leaf sprig ----------
  const css = getComputedStyle(document.documentElement);
  const token = (n, f) => css.getPropertyValue(n).trim() || f;
  const ORANGE = token("--color-brand-burnt-orange", "#C45A2E");
  const GREEN = token("--color-brand-forest-green", "#2F5D3A");
  const SAND = token("--color-neutral-warm-sand", "#DCC9B0");
  const SAGE = token("--color-neutral-soft-sage", "#A9B89E");

  // Leaflet outline from base to tip; w = half-width
  const leafletPath = (b, t, w, inset = 0) => {
    const L = Math.hypot(t[0] - b[0], t[1] - b[1]);
    const u = [(t[0] - b[0]) / L, (t[1] - b[1]) / L];
    const n = [-u[1], u[0]];
    const B = [b[0] + u[0] * L * inset, b[1] + u[1] * L * inset];
    const T = [t[0] - u[0] * L * inset * 0.8, t[1] - u[1] * L * inset * 0.8];
    const Ls = L * (1 - inset * 1.8);
    const p = (s, side, k) => [
      B[0] + u[0] * Ls * s + n[0] * w * k * side,
      B[1] + u[1] * Ls * s + n[1] * w * k * side,
    ];
    const f = (pt) => `${r2(pt[0])} ${r2(pt[1])}`;
    return `M${f(B)} C${f(p(0.25, 1, 1.25))} ${f(p(0.72, 1, 0.9))} ${f(T)} ` +
           `C${f(p(0.72, -1, 0.9))} ${f(p(0.25, -1, 1.25))} ${f(B)} Z`;
  };

  // Leaflets: [base, tip, half-width], following the painted leaf
  const LEAFLETS = [
    // lower clusters
    [[222, 656], [28, 586], 46], [[226, 650], [212, 548], 26], [[220, 668], [160, 742], 26],
    [[282, 656], [462, 512], 46], [[278, 650], [270, 536], 26], [[284, 668], [378, 716], 26],
    // middle pair
    [[246, 480], [46, 396], 48], [[252, 480], [414, 302], 46],
    // top pair + terminal leaflet
    [[244, 322], [56, 282], 40], [[250, 322], [394, 178], 40], [[246, 318], [148, 34], 50],
  ];

  const STEM_TIME = 1600;
  const stemBottom = 915, stemTop = 322;
  const stemReach = (y) => 300 + ((stemBottom - y) / (stemBottom - stemTop)) * STEM_TIME;

  // Stem and the two short branches to the lower clusters
  el("path", { class: "line", pathLength: 1, d: "M238 915 C244 760 246 520 246 322",
               style: `--d:300ms;--t:${STEM_TIME}ms` }, leaf);
  el("path", { class: "line", pathLength: 1, d: "M248 700 L222 656", style: `--d:${stemReach(700)}ms;--t:500ms` }, leaf);
  el("path", { class: "line", pathLength: 1, d: "M248 700 L282 656", style: `--d:${stemReach(700)}ms;--t:500ms` }, leaf);

  const dotLayer = el("g", {}, leaf);
  const measure = el("path", { d: "", fill: "none", stroke: "none" }, leaf);

  // Dots evenly spaced along a closed path
  const dotsAlong = (d, gap, size, colors, start, step) => {
    measure.setAttribute("d", d);
    const len = measure.getTotalLength();
    const count = Math.max(6, Math.round(len / gap));
    for (let i = 0; i < count; i++) {
      const pt = measure.getPointAtLength((i / count) * len);
      el("circle", {
        class: "dot", cx: r2(pt.x), cy: r2(pt.y), r: size, fill: colors[i % colors.length],
        style: `--d:${Math.round(start + i * step)}ms`,
      }, dotLayer);
    }
  };

  LEAFLETS.forEach(([b, t, w]) => {
    const t0 = stemReach(b[1]) + 150;
    el("path", { class: "line", pathLength: 1, d: leafletPath(b, t, w), style: `--d:${Math.round(t0)}ms;--t:1000ms` }, leaf);
    el("path", { class: "line vein", pathLength: 1,
                 d: `M${b[0]} ${b[1]} L${r2(b[0] + (t[0] - b[0]) * 0.88)} ${r2(b[1] + (t[1] - b[1]) * 0.88)}`,
                 style: `--d:${Math.round(t0 + 200)}ms;--t:900ms` }, leaf);

    // Outer row: sand + orange; inner row: sage + green
    dotsAlong(leafletPath(b, t, w * 0.8, 0.06), 9, 2.6, [SAND, ORANGE, SAND], t0 + 900, 14);
    dotsAlong(leafletPath(b, t, w * 0.56, 0.12), 10, 2.1, [SAGE, GREEN], t0 + 1150, 16);
  });

  const CHARCOAL = token("--color-neutral-charcoal", "#2E2E2B");
  const IVORY = token("--color-brand-warm-ivory", "#F8F5EC");

  // ---------- Pen & ink dragonfly that flies in and lands on the top leaflet ----------
  // Perched along the terminal leaflet, head toward its tip;
  // drawn after Veda's "Wings of Serenity" damselfly (js/damselfly.js)
  const defs = el("defs", {}, leaf);
  const perch = el("g", { transform: "translate(196 170) rotate(-19) scale(1.6)" }, leaf);
  const fly = el("g", { class: "fly" }, perch);
  if (window.drawDamselfly) window.drawDamselfly(fly, defs, { ink: CHARCOAL, paper: IVORY, wingClass: "wing" });

  // Lands once the leaf is fully drawn
  const lastDot = Math.max(...[...leaf.querySelectorAll(".dot")].map((n) => parseFloat(n.style.getPropertyValue("--d")) || 0));
  leaf.style.setProperty("--fly-start", `${Math.round(lastDot + 300)}ms`);

  measure.remove();
})();


/* ---------- Headline: "Dots" animates in, then "& Lines." (once) ---------- */

(() => {
  const build = document.querySelector("[data-word-build]");
  if (!build) return;

  const parts = [...build.querySelectorAll(".word-build__part")];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Split each part into letters for a left-to-right reveal
  parts.forEach((part) => {
    const text = part.textContent.trim();
    part.textContent = "";
    [...text].forEach((ch, i) => {
      const span = document.createElement("span");
      span.className = "ch";
      span.style.setProperty("--i", i);
      span.textContent = ch;
      part.appendChild(span);
    });
  });

  // "Dots" first, then "& Lines." — plays once
  const start = 400;
  const gap = reduceMotion.matches ? 600 : 450; // "Dots" settles, then "& Lines." follows
  setTimeout(() => parts[0].classList.add("is-in"), start);
  setTimeout(() => parts[1].classList.add("is-in"), start + gap);

  build.classList.add("is-ready");
})();
