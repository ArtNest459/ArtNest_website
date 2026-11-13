/* =========================================
   ARTNEST TREASURES — HERO WORD ANIMATION
   "Where" fades in, the accent word rises in letter by letter, then
   "Finds Its Home." settles. Afterwards the accent word changes every
   few seconds (Creativity → Stories → Imagination), unhurried, so it
   stays a quiet accent.
   Waits for the intro loader; pauses when the tab is hidden; stays on
   "Creativity" for reduced-motion users.
   ========================================= */

(() => {
  const title = document.querySelector("[data-hero-words]");
  if (!title) return;

  const words = [...title.querySelectorAll(".hero-word")];
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const WORD_EVERY = 6500;   // ms each word stays (slow, quiet accent)

  // start hidden (JS is running), then reveal once the loader has gone
  const content = title.closest(".hero__content");
  title.classList.add("is-ready");
  if (content) content.classList.add("is-ready");
  words.forEach((w) => w.classList.remove("is-active"));

  const cycle = (items, every) => {
    let i = 0;
    return setInterval(() => {
      if (document.hidden || items.length < 2) return;
      const out = items[i];
      i = (i + 1) % items.length;
      out.classList.remove("is-active");
      out.classList.add("is-leaving");
      setTimeout(() => out.classList.remove("is-leaving"), 900);
      items[i].classList.add("is-active");
    }, every);
  };

  const start = () => {
    title.classList.add("is-in");
    if (content) content.classList.add("is-in");
    setTimeout(() => words[0].classList.add("is-active"), 260);
    if (reduce) return;
    // begin changing words once the opening reveal has finished
    setTimeout(() => {
      cycle(words, WORD_EVERY);
    }, 4500);
  };

  if (!root.classList.contains("is-loading")) {
    requestAnimationFrame(start);
  } else {
    new MutationObserver((m, obs) => {
      if (!root.classList.contains("is-loading")) { obs.disconnect(); start(); }
    }).observe(root, { attributes: true, attributeFilter: ["class"] });
  }
})();
