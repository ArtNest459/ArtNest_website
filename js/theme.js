/* =========================================
   ARTNEST TREASURES — LIGHT / DARK SWITCH
   Light by default. A visitor's saved choice is applied by a tiny
   inline script in each page's <head> before first paint.
   This wires the sun / moon button in the top navigation and the
   switch inside the mobile menu, and remembers the visitor's choice.
   ========================================= */

(() => {
  const root = document.documentElement;
  const KEY = "artnest-theme";
  const btn = document.querySelector(".theme-toggle");
  const menuSwitch = document.querySelector("[data-theme-switch]");
  if (!btn && !menuSwitch) return;

  const label = () => {
    const dark = root.dataset.theme === "dark";
    if (btn) {
      btn.setAttribute("aria-pressed", String(dark));
      btn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    }
    if (menuSwitch) menuSwitch.setAttribute("aria-checked", String(dark));
  };

  // a quick cross-fade of the whole page (View Transitions where the
  // browser supports it, otherwise an instant switch)
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const toggleTheme = () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    const apply = () => {
      root.dataset.theme = next;
      try { localStorage.setItem(KEY, next); } catch {}
      label();
    };
    if (document.startViewTransition && !reduce.matches) document.startViewTransition(apply);
    else apply();
  };
  [btn, menuSwitch].forEach((node) => node && node.addEventListener("click", toggleTheme));

  label();
})();
