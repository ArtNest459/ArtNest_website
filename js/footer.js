/* =========================================
   ARTNEST TREASURES — FOOTER
   · Fits the ARTNEST TREASURES wordmark to the full content width
   · Draws the faint half-mandala line art (after the business card)
   · Keeps the copyright year current
   ========================================= */

(() => {
  const footer = document.querySelector(".site-footer");
  if (!footer) return;

  // year
  footer.querySelectorAll("[data-year]").forEach((n) => { n.textContent = new Date().getFullYear(); });

  // wordmark: scale so its widest line spans exactly the content width
  // (one line on wide screens, two stacked lines on small ones)
  const mark = footer.querySelector(".site-footer__wordmark");
  const fit = () => {
    if (!mark) return;
    mark.style.fontSize = "100px";
    const box = mark.parentElement, cs = getComputedStyle(box);
    const avail = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const spans = [...mark.querySelectorAll("span")];
    const stacked = spans.length && getComputedStyle(spans[0]).display === "block";
    const widest = stacked
      ? Math.max(...spans.map((s) => { s.style.display = "inline"; const w = s.getBoundingClientRect().width; s.style.display = ""; return w; }))
      : mark.getBoundingClientRect().width;
    mark.style.fontSize = `${Math.floor(((100 * avail) / widest) * 100) / 100}px`;
  };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(fit);
  window.addEventListener("resize", fit);

  // back-to-top button appears after the first screen (every page)
  const root = document.documentElement;
  const onScroll = () => root.classList.toggle("show-to-top", window.scrollY > window.innerHeight * 0.9);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // half-mandala: simple concentric rings of dots, like Veda's dot
  // work, in gold, sand, sage, ivory and burnt orange on the green
  const svg = footer.querySelector(".site-footer__mandala");
  if (svg) {
    const NS = "http://www.w3.org/2000/svg";
    const TAU = Math.PI * 2;
    const f = (v) => Math.round(v * 10) / 10;
    // one ring: dots spaced evenly, about `gap` apart along the circle
    const ring = (r, size, cls, gap = size * 3.2, off = 0) => {
      const n = r === 0 ? 1 : Math.max(6, Math.round((TAU * r) / gap));
      for (let i = 0; i < n; i++) {
        const a = ((i + off) / n) * TAU;
        const c = document.createElementNS(NS, "circle");
        c.setAttribute("class", cls);
        c.setAttribute("cx", f(Math.cos(a) * r));
        c.setAttribute("cy", f(Math.sin(a) * r));
        c.setAttribute("r", size);
        svg.appendChild(c);
      }
    };

    // [radius, dot radius, colour] from the centre out
    [
      [0, 14, "dt--orange"],
      [30, 5, "dt--gold"],
      [48, 4, "dt--ivory"],
      [66, 6, "dt--orange"],
      [86, 4, "dt--sage"],
      [104, 3, "dt--sand"],
      [124, 7, "dt--gold"],
      [146, 4, "dt--ivory"],
      [164, 3, "dt--sage"],
      [184, 5.5, "dt--orange"],
      [206, 4, "dt--sand"],
      [226, 8, "dt--gold"],
      [250, 3.5, "dt--ivory"],
      [268, 5, "dt--sage"],
      [288, 3, "dt--orange"],
      [308, 6.5, "dt--sand"],
      [332, 4, "dt--gold"],
      [352, 9, "dt--orange"],
      [378, 3.5, "dt--ivory"],
      [396, 5.5, "dt--sage"],
      [418, 4, "dt--gold"],
      [440, 7, "dt--sand"],
      [464, 3, "dt--ivory"],
      [482, 2.2, "dt--gold"],
    ].forEach(([r, size, cls], i) => ring(r, size, cls, undefined, i % 2 ? 0.5 : 0));
  }
})();
