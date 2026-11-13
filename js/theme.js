/* =========================================
   ARTNEST TREASURES — LIGHT / DARK SWITCH
   The saved choice (or the device setting, the first time) is applied
   by a tiny inline script in each page's <head> before first paint.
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

  btn.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.classList.add("theme-changing");
    root.dataset.theme = next;
    try { localStorage.setItem(KEY, next); } catch {}
    label();
    setTimeout(() => root.classList.remove("theme-changing"), 500);
  });

  // follow the device setting until the visitor picks one
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener?.("change", (e) => {
    let saved = null;
    try { saved = localStorage.getItem(KEY); } catch {}
    if (saved) return;
    root.dataset.theme = e.matches ? "dark" : "light";
    label();
  });

  label();
})();
