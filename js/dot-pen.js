/* =========================================
   ARTNEST TREASURES — DOTTING PEN (In Veda's Words)
   A small, quiet loop above the statement: a dotting pen travels
   round a tiny mandala, pressing a ring of dots one by one, then a
   centre dot; the pen lifts away, the dots fade, and it begins again.
   Drawn in SVG and run with the Web Animations API (no library).
   Reduced-motion visitors see the finished mandala, still.
   ========================================= */

(() => {
  const host = document.querySelector(".about__pen svg");
  if (!host) return;

  const NS = "http://www.w3.org/2000/svg";
  const el = (name, attrs, parent = host) => {
    const n = document.createElementNS(NS, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    parent.appendChild(n);
    return n;
  };

  const LOOP = 7000;          // ms for one full cycle
  const STEP = 260;           // ms between dots
  const R = 30, N = 12;       // ring radius and number of dots
  const COLORS = ["var(--color-brand-burnt-orange)", "var(--color-brand-forest-green)", "var(--color-neutral-charcoal)"];
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // faint guide ring the dots sit on
  el("circle", { r: R, fill: "none", stroke: "var(--color-border-subtle, #DCC9B0)", "stroke-width": 0.8, "stroke-dasharray": "1 3" });

  // dots: a ring of N, clockwise from 12 o'clock, then a small inner ring and the centre
  const dots = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2 - Math.PI / 2;
    dots.push(el("circle", { cx: (Math.cos(a) * R).toFixed(2), cy: (Math.sin(a) * R).toFixed(2), r: 3.4, fill: COLORS[i % 3] }));
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 2 + Math.PI / 6;
    dots.push(el("circle", { cx: (Math.cos(a) * 15).toFixed(2), cy: (Math.sin(a) * 15).toFixed(2), r: 2.2, fill: "var(--color-brand-forest-green)" }));
  }
  dots.push(el("circle", { cx: 0, cy: 0, r: 5, fill: "var(--color-brand-burnt-orange)" }));

  // the dotting pen: a slim burnt-orange handle with a fine metal stylus;
  // its tip rests on the ring at 12 o'clock and the whole group turns
  const pen = el("g", { class: "pen" });
  el("path", { d: "M0 -31.5 L3 -40", stroke: "var(--color-neutral-charcoal)", "stroke-width": 1.2, "stroke-linecap": "round", fill: "none" }, pen);
  el("path", { d: "M3 -40 L10 -56", stroke: "var(--color-brand-burnt-orange)", "stroke-width": 4.2, "stroke-linecap": "round", fill: "none" }, pen);
  el("circle", { cx: 0, cy: -31.5, r: 1.3, fill: "var(--color-neutral-charcoal)" }, pen);

  if (reduce) { pen.remove(); return; }

  dots.forEach((d) => { d.style.transformBox = "fill-box"; d.style.transformOrigin = "center"; });

  // when each dot is pressed (ms from the loop start)
  const ringEnd = N * STEP;
  const times = dots.map((_, i) => (i < N ? i * STEP : ringEnd + 300 + (i - N) * 150));
  const fadeAt = 0.86, goneAt = 0.95;

  dots.forEach((d, i) => {
    const t = times[i] / LOOP, p = Math.min(t + 0.03, fadeAt - 0.01);
    d.animate([
      { transform: "scale(0)", opacity: 1, offset: 0 },
      { transform: "scale(0)", opacity: 1, offset: t },
      { transform: "scale(1.2)", opacity: 1, offset: Math.min(t + 0.018, p) },
      { transform: "scale(1)", opacity: 1, offset: p },
      { transform: "scale(1)", opacity: 1, offset: fadeAt },
      { transform: "scale(1)", opacity: 0, offset: goneAt },
      { transform: "scale(0)", opacity: 0, offset: 1 },
    ], { duration: LOOP, iterations: Infinity, easing: "ease-out" });
  });

  // the pen circles the ring in step with the dots, then lifts away
  const ringOut = (ringEnd - STEP) / LOOP;
  const lift = ringOut + 0.08;
  pen.animate([
    { transform: "rotate(0deg)", opacity: 0, offset: 0 },
    { transform: "rotate(0deg)", opacity: 1, offset: 0.02 },
    { transform: "rotate(330deg)", opacity: 1, offset: ringOut },
    { transform: "rotate(345deg) translate(4px, -8px)", opacity: 0, offset: lift },
    { transform: "rotate(345deg) translate(4px, -8px)", opacity: 0, offset: 1 },
  ], { duration: LOOP, iterations: Infinity, easing: "linear" });
})();
