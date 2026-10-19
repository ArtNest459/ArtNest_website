/* =========================================
   ARTNEST TREASURES — MY ART: SPIRAL GALLERY
   The works sit on a 3D helix. Scrolling the page turns the helix
   and brings each work to the front in turn; the label beneath
   names the front work. Click the front work (or the label) to view
   it full size; click any other card to bring it forward.
   "spiral • list" switches to a plain grid of every work.
   ========================================= */

(() => {
  const section = document.querySelector(".spiral");
  if (!section) return;

  const cards = [...section.querySelectorAll(".sp-card")];
  const n = cards.length;
  const label = section.querySelector(".spiral__label");
  const lName = label.querySelector(".spiral__name");
  const lCat = label.querySelector(".spiral__cat");
  const lImg = label.querySelector(".spiral__thumb img");
  const lCur = label.querySelector("[data-sp-cur]");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const STEP = 0.6;        // radians between neighbouring works
  const PER_WORK = 0.42;    // screen-heights of scroll per work

  let R = 520, DY = 120;    // helix radius and vertical rise per work
  let target = 0, p = 0, front = -1, raf = 0;

  const size = () => {
    const w = window.innerWidth, h = window.innerHeight;
    R = Math.min(580, Math.max(220, w * 0.34));
    DY = h * 0.165;
    section.style.height = `${h * (1 + (n - 1) * PER_WORK)}px`;
  };

  const progress = () => {
    const top = section.getBoundingClientRect().top;
    const travel = section.offsetHeight - window.innerHeight;
    return Math.min(1, Math.max(0, -top / Math.max(1, travel))) * (n - 1);
  };

  const place = () => {
    cards.forEach((card, i) => {
      const d = i - p, ad = Math.abs(d);
      if (ad > 6) { card.style.visibility = "hidden"; return; }
      card.style.visibility = "";
      const a = d * STEP;
      card.style.setProperty("--x", `${(Math.sin(a) * R).toFixed(1)}px`);
      card.style.setProperty("--z", `${(Math.cos(a) * R - R).toFixed(1)}px`);
      card.style.setProperty("--y", `${(d * DY).toFixed(1)}px`);
      card.style.setProperty("--ry", `${(a * 57.2958).toFixed(2)}deg`);
      card.style.setProperty("--o", Math.max(0, Math.min(1, 1.25 - ad * 0.22)).toFixed(3));
      card.style.setProperty("--b", `${Math.min(7, Math.max(0, ad - 0.8) * 2.4).toFixed(2)}px`);
      card.style.setProperty("--l", (1 - Math.min(0.45, ad * 0.1)).toFixed(3));
      card.style.zIndex = String(100 - Math.round(ad * 10));
    });
    const f = Math.round(p);
    if (f !== front) {
      if (cards[front]) cards[front].classList.remove("is-front");
      front = f;
      const c = cards[f];
      c.classList.add("is-front");
      lName.textContent = c.dataset.title;
      lCat.textContent = c.dataset.cat;
      lImg.src = c.dataset.full;
      lCur.textContent = String(f + 1).padStart(2, "0");
    }
    section.classList.toggle("is-moving", p > 0.3);
  };

  const tick = () => {
    p += (target - p) * (reduce ? 1 : 0.12);
    if (Math.abs(target - p) < 0.001) p = target;
    place();
    raf = p === target ? 0 : requestAnimationFrame(tick);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

  const onScroll = () => { target = progress(); kick(); };

  // scroll the page so work i is at the front
  const goTo = (i) => {
    const travel = section.offsetHeight - window.innerHeight;
    const y = section.getBoundingClientRect().top + window.scrollY + (i / (n - 1)) * travel;
    window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
  };

  cards.forEach((card, i) => card.addEventListener("click", () => (i === front ? openViewer(i) : goTo(i))));
  label.addEventListener("click", () => openViewer(front));
  section.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); goTo(Math.min(n - 1, front + 1)); }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); goTo(Math.max(0, front - 1)); }
  });

  /* ---------- Background: mandala layout template ---------- */
  const bg = document.querySelector(".art-bg");
  if (bg) {
    const NS = "http://www.w3.org/2000/svg";
    const add = (name, attrs) => { const e = document.createElementNS(NS, name); for (const k in attrs) e.setAttribute(k, attrs[k]); bg.appendChild(e); };
    for (let k = 0; k < 36; k++) {
      const a = (k / 36) * Math.PI * 2;
      add("line", { x1: (Math.cos(a) * 40).toFixed(1), y1: (Math.sin(a) * 40).toFixed(1), x2: (Math.cos(a) * 590).toFixed(1), y2: (Math.sin(a) * 590).toFixed(1) });
    }
    [40, 90, 145, 205, 270, 340, 415, 495, 580].forEach((r, i) => add("circle", { r, class: i % 3 === 1 ? "dash" : "" }));
    [205, 415].forEach((r) => {
      for (let k = 0; k < 36; k++) {
        const a = (k / 36) * Math.PI * 2;
        add("circle", { class: "node", r: 2.6, cx: (Math.cos(a) * r).toFixed(1), cy: (Math.sin(a) * r).toFixed(1) });
      }
    });
  }

  /* ---------- Viewer ---------- */
  const dialog = document.querySelector(".art-viewer");
  const vImg = dialog.querySelector(".art-viewer__img");
  const vTitle = dialog.querySelector(".art-viewer__title");
  const vCat = dialog.querySelector(".art-viewer__cat");
  const vDesc = dialog.querySelector(".art-viewer__desc");
  let viewing = 0;
  const show = (i) => {
    viewing = (i + n) % n;
    const c = cards[viewing];
    vImg.src = c.dataset.full;
    vImg.alt = c.querySelector("img").alt;
    vTitle.textContent = c.dataset.title;
    vCat.textContent = c.dataset.cat;
    vDesc.textContent = c.dataset.desc || "";
    vDesc.hidden = !c.dataset.desc;
    // gilded frame for painted work, carved walnut for pen & ink
    dialog.dataset.frame = c.dataset.cat === "Pen & Ink" ? "walnut" : "gold";
  };
  function openViewer(i) {
    show(i);
    if (typeof dialog.showModal === "function") dialog.showModal();
  }
  dialog.querySelector(".art-viewer__close").addEventListener("click", () => dialog.close());
  dialog.querySelector(".art-viewer__nav--prev").addEventListener("click", () => show(viewing - 1));
  dialog.querySelector(".art-viewer__nav--next").addEventListener("click", () => show(viewing + 1));
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") show(viewing + 1);
    if (e.key === "ArrowLeft") show(viewing - 1);
  });
  document.querySelectorAll(".ls-card").forEach((b) => b.addEventListener("click", () => openViewer(+b.dataset.i)));

  /* ---------- spiral • list ---------- */
  const list = document.querySelector(".art-list");
  const btns = [...document.querySelectorAll(".art-switch__btn")];
  btns.forEach((b) => b.addEventListener("click", () => {
    const toList = b.dataset.view === "list";
    btns.forEach((x) => {
      const on = x === b;
      x.classList.toggle("is-active", on);
      x.setAttribute("aria-selected", String(on));
    });
    section.hidden = toList;
    list.hidden = !toList;
    window.scrollTo({ top: 0, behavior: "auto" });
    if (!toList) { size(); onScroll(); }
  }));

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => { size(); onScroll(); });
  size();
  target = p = progress();
  place();
})();
