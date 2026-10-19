/* =========================================
   ARTNEST TREASURES — HEADER & MENU
   · Measures the fixed header (--header-h) so the page sits below it
   · Turns the header into a floating glass bar once the page scrolls
   · Logo dotting animation replays on hover
   · Live USA clock (h:mm AM/PM + zone)
   · Dot-mandala menu button that folds into a cross
   · Full-page menu: circular reveal, focus handling, Esc to close
   · Faint mandala illustration inside the menu
   ========================================= */

(() => {
  const NS = "http://www.w3.org/2000/svg";
  const root = document.documentElement;
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".menu-toggle");
  const menu = document.getElementById("site-menu");

  // Time zone for the "USA" clock — change to Veda's own, e.g.
  // "America/Chicago", "America/Denver" or "America/Los_Angeles".
  const TIME_ZONE = "America/New_York";

  // WhatsApp: Veda's number in international format, digits only
  // (country code first, no "+", spaces or dashes), e.g. "15551234567".
  // Every [data-whatsapp] link uses it, with a short greeting pre-filled.
  const WHATSAPP_NUMBER = "18048137356"; // from Veda's business card
  const WHATSAPP_MESSAGE = "Hi Veda, I'd love to know more about your art.";

  const round = (v) => Math.round(v * 100) / 100;
  const el = (name, attrs, parent) => {
    const node = document.createElementNS(NS, name);
    for (const key in attrs) node.setAttribute(key, attrs[key]);
    parent.appendChild(node);
    return node;
  };


  /* ---------- Header height ---------- */

  // Measured only in the resting (top-of-page) state, so the floating
  // bar shrinking on scroll never shifts the page underneath.
  if (header) {
    const setHeight = () => {
      if (!root.classList.contains("is-scrolled")) {
        root.style.setProperty("--header-h", `${header.offsetHeight}px`);
      }
    };
    setHeight();
    if ("ResizeObserver" in window) new ResizeObserver(setHeight).observe(header);
  }


  /* ---------- Floating glass bar on scroll ---------- */

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      root.classList.toggle("is-scrolled", window.scrollY > 24);
      ticking = false;
    });
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });


  /* ---------- WhatsApp links ---------- */

  const waLinks = document.querySelectorAll("[data-whatsapp]");
  const waNumber = WHATSAPP_NUMBER.replace(/\D/g, "");
  window.ARTNEST_WHATSAPP = waNumber; // used by purchase-enquiry links
  if (waNumber) {
    const href = `https://wa.me/${waNumber}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
    waLinks.forEach((a) => { a.href = href; });
  } else {
    console.warn("ArtNest: set WHATSAPP_NUMBER in js/header.js so the WhatsApp buttons open a chat.");
  }


  /* ---------- Logo: replay the dotting animation on hover ---------- */

  const brand = document.querySelector(".brand");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (brand) {
    const parts = brand.querySelectorAll(".brand__dot--draw, .brand__tool");
    const last = brand.querySelector(".brand__dot--5");
    let playing = true; // the intro plays once on load

    if (last) last.addEventListener("animationend", () => { playing = false; });

    brand.addEventListener("pointerenter", () => {
      if (playing || reduceMotion.matches || root.classList.contains("is-loading")) return;
      playing = true;
      parts.forEach((el) => { el.style.animation = "none"; });
      void brand.getBoundingClientRect(); // restart the CSS animations
      parts.forEach((el) => { el.style.animation = ""; });
    });
  }


  /* ---------- Live clock ---------- */

  const clocks = document.querySelectorAll("[data-clock]");
  if (clocks.length) {
    const format = new Intl.DateTimeFormat("en-US", {
      timeZone: TIME_ZONE,
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZoneName: "short",
    });

    const tick = () => {
      const parts = format.formatToParts(new Date());
      const get = (type) => (parts.find((p) => p.type === type) || {}).value || "";
      const text = `${get("hour")}:${get("minute")} ${get("dayPeriod")} ${get("timeZoneName")}`;
      clocks.forEach((c) => { c.textContent = text; });
    };

    // Update exactly on each new minute, and when the tab is shown again
    const schedule = () => {
      tick();
      setTimeout(schedule, 60000 - (Date.now() % 60000) + 50);
    };
    schedule();
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) tick();
    });
  }


  /* ---------- Menu button icon ---------- */
  // Eight dots in a ring around a hub; when open they slide onto
  // the two diagonals to form a cross.

  const icon = toggle && toggle.querySelector(".menu-toggle__icon");
  if (icon) {
    const ring = el("g", { class: "ring" }, icon);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const crossA = Math.PI / 4 + Math.floor(k / 2) * (Math.PI / 2);
      const crossR = k % 2 ? 7.5 : 3.6;
      const dot = el("circle", { class: "dot", r: 1.45 }, ring);
      dot.style.setProperty("--x", `${round(Math.cos(a) * 8)}px`);
      dot.style.setProperty("--y", `${round(Math.sin(a) * 8)}px`);
      dot.style.setProperty("--xo", `${round(Math.cos(crossA) * crossR)}px`);
      dot.style.setProperty("--yo", `${round(Math.sin(crossA) * crossR)}px`);
    }
    el("circle", { class: "hub", r: 2.4 }, icon);
  }


  /* ---------- Menu mandala illustration ---------- */

  const art = menu && menu.querySelector(".site-menu__art");
  if (art) {
    const TAU = Math.PI * 2;
    const ring = (r, count, size, offset = 0) => {
      for (let k = 0; k < count; k++) {
        const a = ((k + offset) / count) * TAU;
        el("circle", { cx: round(Math.cos(a) * r), cy: round(Math.sin(a) * r), r: size }, art);
      }
    };
    const line = (r) => el("circle", { class: "ring-line", r }, art);

    ring(18, 1, 10);
    ring(46, 16, 3);
    ring(66, 24, 3.4, 0.5);
    line(88);

    // Petals: dots growing outward, with a nested set between them
    const PETALS = 24;
    [[110, 4], [136, 5.2], [164, 6.4], [194, 7.6], [228, 9.4]].forEach(([r, s]) => ring(r, PETALS, s));
    [[122, 3.4], [150, 4.6], [179, 5.8], [211, 7]].forEach(([r, s]) => ring(r, PETALS, s, 0.5));
    line(258);
    ring(272, 120, 2.2);
    line(286);

    // Outer band
    for (let i = 0; i < 8; i++) ring(306 + i * 20, 96, 5.6 + i * 0.25, (i % 2) * 0.5);
    line(472);
    ring(486, 160, 2.4);
  }


  /* ---------- Open / close ---------- */

  if (!toggle || !menu) return;

  const label = toggle.querySelector(".menu-toggle__label");
  const firstLink = menu.querySelector("a");
  const outside = [document.querySelector("main"), document.querySelector(".scroll-cue"), document.querySelector(".skip-link")].filter(Boolean);

  const setOrigin = () => {
    const box = toggle.querySelector(".menu-toggle__circle").getBoundingClientRect();
    menu.style.setProperty("--mx", `${box.left + box.width / 2}px`);
    menu.style.setProperty("--my", `${box.top + box.height / 2}px`);
  };

  const setOpen = (open, { returnFocus = true } = {}) => {
    setOrigin();
    root.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (label) label.textContent = open ? label.dataset.labelOpen : label.dataset.labelClosed;
    outside.forEach((node) => { node.inert = open; });
    menu.inert = !open;

    if (open) setTimeout(() => firstLink && firstLink.focus({ preventScroll: true }), 350);
    else if (returnFocus) toggle.focus({ preventScroll: true });
  };

  menu.inert = true;
  toggle.setAttribute("aria-label", "Open menu");

  toggle.addEventListener("click", () => setOpen(!root.classList.contains("menu-open")));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && root.classList.contains("menu-open")) setOpen(false);
  });

  // Following a link closes the menu
  menu.addEventListener("click", (e) => {
    if (e.target.closest("a")) setOpen(false, { returnFocus: false });
  });

  window.addEventListener("resize", setOrigin);
})();
