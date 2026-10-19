/* =========================================
   ARTNEST TREASURES — INTRO LOADER
   Progress runs 0 → 100% (never finishing before the page has
   loaded, and taking at least MIN_TIME). The dotting tool travels
   with it, laying a dot at each third. At 100% the last dot opens
   into a circle that grows to reveal the home page.
   ========================================= */

(() => {
  const root = document.documentElement;
  const loader = document.querySelector(".site-loader");
  if (!loader || !root.classList.contains("is-loading")) return;

  const tool = loader.querySelector(".loader__tool");
  const dots = [...loader.querySelectorAll(".loader__dot--draw")];
  const count = loader.querySelector(".loader__count");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const MIN_TIME = 1600;            // ms, shortest the loader will run
  const STOPS = [-376, -207, -104, 0]; // tool offsets (SVG units) at 0, ⅓, ⅔, 1
  const REVEAL_TIME = 900;          // ms for the circle to open the page

  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  let loaded = document.readyState === "complete";
  window.addEventListener("load", () => { loaded = true; });

  const done = () => {
    root.classList.remove("is-loading");
    loader.remove();
  };

  // ---------- Progress ----------

  const render = (p) => {
    count.textContent = `${Math.round(p * 100)}%`;

    const seg = Math.min(p * 3, 2.9999);
    const i = Math.floor(seg);
    const x = STOPS[i] + (STOPS[i + 1] - STOPS[i]) * easeInOut(seg - i);
    tool.style.transform = `translateX(${x.toFixed(2)}px)`;

    dots.forEach((dot, k) => dot.classList.toggle("is-on", p >= (k + 1) / 3 - 0.001));
  };

  // ---------- Reveal: the last dot opens into the page ----------

  const reveal = () => {
    const dot = dots[dots.length - 1].getBoundingClientRect();
    const cx = dot.left + dot.width / 2;
    const cy = dot.top + dot.height / 2;
    const from = dot.width / 2;
    const to = Math.hypot(
      Math.max(cx, window.innerWidth - cx),
      Math.max(cy, window.innerHeight - cy)
    );

    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / REVEAL_TIME);
      const r = from + (to - from) * easeInOut(t);
      const mask = `radial-gradient(circle at ${cx}px ${cy}px, transparent ${r}px, #000 ${r + 1}px)`;
      loader.style.webkitMaskImage = mask;
      loader.style.maskImage = mask;
      if (t < 1) requestAnimationFrame(step);
      else done();
    };
    requestAnimationFrame(step);
  };

  if (reduceMotion) {
    render(1);
    const fade = () => {
      loader.classList.add("is-fading");
      setTimeout(done, 400);
    };
    loaded ? setTimeout(fade, 600) : window.addEventListener("load", () => setTimeout(fade, 300));
    return;
  }

  const startedAt = performance.now();
  let shown = 0;

  const tick = (now) => {
    const elapsed = now - startedAt;
    // Hold just short of the end until the page has actually loaded
    const target = Math.min(loaded ? 1 : 0.9, elapsed / MIN_TIME);
    shown += (target - shown) * 0.14;
    if (target === 1 && shown > 0.996) shown = 1;
    render(shown);

    if (shown < 1) requestAnimationFrame(tick);
    else setTimeout(reveal, 320);
  };

  render(0);
  requestAnimationFrame(tick);
})();
