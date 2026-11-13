/* =========================================
   ARTNEST TREASURES — LIGHT / DARK SWITCH
   Light by default. A visitor's saved choice is applied by a tiny
   inline script in each page's <head> before first paint.
   This wires the sun / moon button in the top navigation and
   remembers the visitor's choice.
   ========================================= */

(() => {
  const root = document.documentElement;
  const KEY = "artnest-theme";
  const btn = document.querySelector(".theme-toggle");
  if (!btn) return;

  const label = () => {
    const dark = root.dataset.theme === "dark";
    btn.setAttribute("aria-pressed", String(dark));
    btn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  };

  // a quick cross-fade of the whole page (View Transitions where the
  // browser supports it, otherwise an instant switch)
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  btn.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    const apply = () => {
      root.dataset.theme = next;
      try { localStorage.setItem(KEY, next); } catch {}
      label();
    };
    if (document.startViewTransition && !reduce.matches) document.startViewTransition(apply);
    else apply();
  });

  label();
})();
