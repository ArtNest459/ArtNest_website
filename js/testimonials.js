/* =========================================
   ARTNEST TREASURES — KIND WORDS (testimonials)
   Builds the dots and counter from however many .kw-slide items
   there are, slides the track with a transform (arrows,
   dots, swipe or arrow keys), and dims the slides that are not current.
   ========================================= */

(() => {
  const section = document.querySelector(".kind-words");
  if (!section) return;

  const track = section.querySelector(".kw-track");
  const slides = [...track.querySelectorAll(".kw-slide")];
  const n = slides.length;
  if (!n) return;

  const prev = section.querySelector(".kw-arrow--prev");
  const next = section.querySelector(".kw-arrow--next");
  const cur = section.querySelector("[data-kw-cur]");
  const total = section.querySelector("[data-kw-total]");
  const dotsBox = section.querySelector(".kw-dots");
  const pad = (i) => String(i).padStart(2, "0");

  total.textContent = pad(n);

  // phones: each long note folds, with a link to read it in full
  slides.forEach((s) => {
    const full = s.querySelector(".kw-full");
    if (!full) return;
    const more = document.createElement("button");
    more.type = "button";
    more.className = "kw-more";
    more.textContent = "Read the full note";
    more.setAttribute("aria-expanded", "false");
    more.addEventListener("click", () => {
      const open = full.classList.toggle("is-open");
      more.textContent = open ? "Show less" : "Read the full note";
      more.setAttribute("aria-expanded", String(open));
    });
    full.after(more);
  });
  slides.forEach((s, i) => s.setAttribute("aria-label", `${i + 1} of ${n}`));

  const dots = slides.map((s, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "kw-dot";
    b.setAttribute("role", "tab");
    b.setAttribute("aria-label", `Testimonial ${i + 1}`);
    b.addEventListener("click", () => go(i));
    dotsBox.appendChild(b);
    return b;
  });

  // a single testimonial needs no controls
  if (n < 2) section.querySelector(".kw-controls").hidden = dotsBox.hidden = true;

  let active = -1;
  const setActive = (i) => {
    if (i === active) return;
    active = i;
    slides.forEach((s, k) => {
      s.classList.toggle("is-current", k === i);
      s.setAttribute("aria-hidden", String(k !== i));
    });
    dots.forEach((d, k) => d.setAttribute("aria-selected", String(k === i)));
    cur.textContent = pad(i + 1);
    prev.disabled = i === 0;
    next.disabled = i === n - 1;
  };

  const go = (i) => {
    i = Math.max(0, Math.min(n - 1, i));
    track.style.transform = `translateX(${-i * 100}%)`;
    setActive(i);
  };

  prev.addEventListener("click", () => go(active - 1));
  next.addEventListener("click", () => go(active + 1));
  section.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(active + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(active - 1); }
  });

  // swipe on touch screens (the section itself never scrolls sideways)
  let x0 = null;
  track.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") x0 = e.clientX; });
  track.addEventListener("pointerup", (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
  });
  track.addEventListener("pointercancel", () => { x0 = null; });

  setActive(0);
})();
