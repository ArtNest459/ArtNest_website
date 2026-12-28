/* =========================================
   ARTNEST TREASURES — PORTFOLIO CAROUSEL
   Coverflow of framed artworks over a full-size view of the selected
   piece. The section is pinned while scrolling: each stretch of scroll
   brings the next work forward; after the last, the page moves on. Click a side card (or a dot, arrow key, swipe)
   to bring it forward; click the front card to view it full size.
   On mobile the works are a vertical stack instead (css/portfolio.css):
   normal scrolling slides each card up over the last; tap to view.
   ========================================= */

(() => {
  const section = document.querySelector(".portfolio");
  if (!section) return;

  const cards = [...section.querySelectorAll(".work")];
  const dotsWrap = section.querySelector(".portfolio__dots");
  const cursor = section.querySelector(".portfolio__cursor");
  const bgs = [...section.querySelectorAll(".portfolio__bg")];
  let bgIndex = 0;
  const current = section.querySelector("[data-count-current]");
  const total = section.querySelector("[data-count-total]");
  const n = cards.length;
  const pad = (v) => String(v).padStart(2, "0");

  let active = 0; // always starts on the first work
  const runway = section.closest(".portfolio-scroll");
  const STEP = 0.6; // screen-heights of scrolling per artwork

  // mobile: vertical stack of cards instead of the pinned carousel
  const stackMQ = window.matchMedia("(max-width: 768px)");
  const stacked = () => stackMQ.matches;

  /* ---------- Dots ---------- */
  const dots = cards.map((card, i) => {
    const b = document.createElement("button");
    b.className = "portfolio__dot";
    b.type = "button";
    b.setAttribute("role", "tab");
    b.setAttribute("aria-label", card.querySelector(".work__title").textContent);
    b.addEventListener("click", () => go(i));
    dotsWrap.appendChild(b);
    return b;
  });
  total.textContent = pad(n);

  // WhatsApp purchase enquiry with the artwork named in the message
  const enquireHref = (title) => {
    const num = window.ARTNEST_WHATSAPP;
    const msg = title
      ? `Hi Veda, I'd love to buy "${title}". Is it available?`
      : "Hi Veda, I'd love to buy one of your artworks. Which pieces are available?";
    return num ? `https://wa.me/${num}?text=${encodeURIComponent(msg)}` : "#contact";
  };

  /* ---------- Layout ---------- */
  const layout = () => {
    if (stacked()) {
      // every card is reachable; the CSS places them
      cards.forEach((card, i) => {
        card.style.zIndex = String(i + 1);
        card.style.pointerEvents = "";
        card.classList.toggle("is-active", i === active);
        card.tabIndex = 0;
        card.removeAttribute("aria-hidden");
      });
      const ask = section.querySelector("[data-enquire]");
      if (ask) ask.href = enquireHref(); // below all the works: no single piece
      return;
    }
    const w = cards[0].offsetWidth;
    cards.forEach((card, i) => {
      const o = i - active; // linear order, no wrap-around (matches scrolling)
      const a = Math.abs(o), sign = Math.sign(o);
      const near = 1.06;          // spacing to the first neighbour
      const far = 0.62;            // spacing beyond it
      const x = a === 0 ? 0 : sign * (w * near + (a - 1) * w * far);
      card.style.setProperty("--x", `${x.toFixed(1)}px`);
      card.style.setProperty("--z", `${-a * 120}px`);
      card.style.setProperty("--ry", `${sign * Math.min(a, 1) * 12}deg`);
      card.style.setProperty("--s", (1 - Math.min(a, 2) * 0.05).toFixed(3));
      card.style.setProperty("--o", a <= 1 ? 1 : a === 2 ? 0.5 : 0);
      card.style.setProperty("--blur", a >= 2 ? "3px" : "0px");
      card.style.zIndex = String(10 - a);
      card.style.pointerEvents = a > 2 ? "none" : "";
      card.classList.toggle("is-active", a === 0);
      card.tabIndex = a === 0 ? 0 : -1;
      card.setAttribute("aria-hidden", a === 0 ? "false" : "true");
    });
    dots.forEach((d, i) => d.setAttribute("aria-selected", String(i === active)));
    const buy = section.querySelector("[data-enquire]");
    if (buy && window.ARTNEST_WHATSAPP) {
      const t = cards[active].querySelector(".work__title").textContent;
      buy.href = `https://wa.me/${window.ARTNEST_WHATSAPP}?text=${encodeURIComponent(`Hi Veda, I'd love to buy "${t}". Is it available?`)}`;
    }
    current.textContent = pad(active + 1);
  };

  // cross-fade the full-size selected artwork behind the carousel
  const setBackdrop = () => {
    const next = bgs[bgIndex ^ 1];
    next.style.backgroundImage = `url("${cards[active].dataset.full}")`;
    // each artwork drifts in its own direction
    const dirs = [[1.5, -1], [-1.5, 1], [1, 1.2], [-1.2, -1], [0, 1.5], [1.5, 0.5]];
    const [kx, ky] = dirs[active % dirs.length];
    next.style.setProperty("--kb-x", `${kx}%`);
    next.style.setProperty("--kb-y", `${ky}%`);
    next.classList.add("is-on");
    bgs[bgIndex].classList.remove("is-on");
    bgIndex ^= 1;
  };

  const show = (i) => {
    if (i === active && section.dataset.ready) return;
    section.dataset.ready = "1";
    active = i;
    layout();
    // mobile stack: have the next pictures ready before they slide in
    if (stacked()) cards.slice(i + 1, i + 3).forEach((c) => { c.querySelector("img").loading = "eager"; });
    setBackdrop();
  };

  /* ---------- Scroll drives the carousel ---------- */
  const sizeRunway = () => {
    if (runway) runway.style.height = stacked() ? "" : `${window.innerHeight * (1 + n * STEP)}px`;
  };

  /* ---------- Mobile stack ---------- */
  const track = section.querySelector(".portfolio__track");
  let stick = []; // px from the top of the screen where each card rests
  // equal heights, so a card fully covers the one behind it
  const sizeStack = () => {
    track.style.removeProperty("--work-h");
    if (!stacked()) return;
    cards.forEach((card, i) => card.style.setProperty("--i", i));
    const h = Math.max(...cards.map((card) => card.offsetHeight));
    track.style.setProperty("--work-h", `${h}px`);
    stick = cards.map((card) => parseFloat(getComputedStyle(card).top) || 0);
  };
  // how far each card has slid over the one before it; returns the front card
  const updateStack = () => {
    const tops = cards.map((card) => card.getBoundingClientRect().top);
    const h = cards[0].offsetHeight;
    const sticky = getComputedStyle(cards[0]).position === "sticky";
    let depth = 0, front = 0;
    for (let i = n - 1; i >= 0; i--) {
      cards[i].style.setProperty("--d", sticky ? Math.min(depth, 3).toFixed(3) : 0);
      const cover = i === 0 ? 0 : Math.min(1, Math.max(0, 1 - (tops[i] - stick[i]) / h));
      if (!front && cover > 0.5) front = i;
      depth += cover;
    }
    return front;
  };
  const indexFromScroll = () => {
    if (stacked()) return updateStack();
    const top = runway.getBoundingClientRect().top;
    const travel = runway.offsetHeight - window.innerHeight;
    const p = Math.min(1, Math.max(0, -top / travel));
    return Math.min(n - 1, Math.floor(p * n));
  };
  // jump the page to the scroll position that shows artwork i
  const scrollToIndex = (i) => {
    let y;
    if (stacked()) {
      const gap = parseFloat(getComputedStyle(cards[0]).marginBottom) || 0;
      y = track.getBoundingClientRect().top + window.scrollY + i * (cards[0].offsetHeight + gap) - (stick[i] || 80);
    } else {
      const travel = runway.offsetHeight - window.innerHeight;
      y = runway.getBoundingClientRect().top + window.scrollY + ((i + 0.5) / n) * travel;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
  };
  const go = (i) => {
    i = Math.max(0, Math.min(n - 1, i));
    show(i);
    if (runway) scrollToIndex(i);
  };
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking || !runway) return;
    ticking = true;
    requestAnimationFrame(() => { show(indexFromScroll()); ticking = false; });
  }, { passive: true });

  /* ---------- Interaction ---------- */
  cards.forEach((card, i) => {
    card.addEventListener("click", () => (stacked() || i === active ? openViewer(i) : go(i)));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openViewer(i); }
    });
  });

  section.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { go(active + 1); cards[active].focus({ preventScroll: true }); }
    if (e.key === "ArrowLeft") { go(active - 1); cards[active].focus({ preventScroll: true }); }
  });

  // swipe / drag
  let downX = null, dragged = false;
  const stage = section.querySelector(".portfolio__stage");
  stage.addEventListener("pointerdown", (e) => { downX = e.clientX; dragged = false; });
  stage.addEventListener("pointerup", (e) => {
    if (downX === null || stacked()) return;
    const dx = e.clientX - downX;
    downX = null;
    if (Math.abs(dx) > 50) { dragged = true; go(active + (dx < 0 ? 1 : -1)); }
  });
  // a swipe shouldn't also count as a click on a card
  stage.addEventListener("click", (e) => {
    if (dragged) { e.stopPropagation(); dragged = false; }
  }, true);

  // cursor badge over the front card
  section.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const over = e.target.closest(".work.is-active");
    const box = section.getBoundingClientRect();
    cursor.style.setProperty("--cx", `${e.clientX - box.left}px`);
    cursor.style.setProperty("--cy", `${e.clientY - box.top}px`);
    cursor.classList.toggle("is-on", !!over);
  });
  section.addEventListener("pointerleave", () => cursor.classList.remove("is-on"));

  /* ---------- Full-size viewer ---------- */
  const dialog = document.querySelector(".lightbox");
  const lbImg = dialog.querySelector(".lightbox__img");
  const lbTitle = dialog.querySelector(".lightbox__title");
  const lbCat = dialog.querySelector(".lightbox__cat");
  const lbDesc = dialog.querySelector(".lightbox__desc");
  let viewing = 0;

  const lbBuy = dialog.querySelector("[data-enquire-piece]");
  section.querySelectorAll("[data-enquire]").forEach((a) => {
    a.href = enquireHref(stacked() ? "" : cards[active].querySelector(".work__title").textContent);
  });

  const showInViewer = (i) => {
    viewing = (i + n) % n;
    const card = cards[viewing], img = card.querySelector("img");
    lbImg.src = card.dataset.full;
    lbImg.alt = img.alt;
    lbTitle.textContent = card.querySelector(".work__title").textContent;
    lbCat.textContent = card.querySelector(".work__cat").textContent;
    // the full story from Veda's catalogue, or the card's short line
    lbDesc.textContent = card.dataset.desc || card.querySelector(".work__desc").textContent;
    if (lbBuy) lbBuy.href = enquireHref(lbTitle.textContent);
  };
  const openViewer = (i) => {
    showInViewer(i);
    if (typeof dialog.showModal === "function") dialog.showModal();
  };
  dialog.querySelector(".lightbox__close").addEventListener("click", () => dialog.close());
  dialog.querySelector(".lightbox__nav--prev").addEventListener("click", () => showInViewer(viewing - 1));
  dialog.querySelector(".lightbox__nav--next").addEventListener("click", () => showInViewer(viewing + 1));
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") showInViewer(viewing + 1);
    if (e.key === "ArrowLeft") showInViewer(viewing - 1);
  });
  dialog.addEventListener("close", () => { if (viewing !== active) go(viewing); cards[active].focus({ preventScroll: true }); });

  /* ---------- Back-to-top button + Burnt Orange nav over this section ---------- */
  const root = document.documentElement;
  const header = document.querySelector(".site-header");
  const onScroll = () => {
    root.classList.toggle("show-to-top", window.scrollY > window.innerHeight * 0.9);
    const line = header ? header.offsetHeight / 2 : 40;   // the bar's centre line
    const r = (runway || section).getBoundingClientRect();
    root.classList.toggle("nav-portfolio", r.top <= line && r.bottom > line);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const refresh = () => { sizeRunway(); sizeStack(); layout(); if (stacked()) show(updateStack()); };
  window.addEventListener("resize", refresh);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  sizeRunway();
  sizeStack();
  show(runway ? indexFromScroll() : 0);
})();
