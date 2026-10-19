/* =========================================
   ARTNEST TREASURES — CTA BUTTON HOVER
   On hover / keyboard focus, a button's label scrambles and
   resolves letter by letter, left to right. Each character is
   locked to its resting width so the button never changes size.
   Also adds the stroked outline ring and the circled arrow
   (both animated in css/hero.css).
   ========================================= */

(() => {
  const buttons = document.querySelectorAll("[data-decode]");
  if (!buttons.length) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz•·*+";
  const DURATION = 520;     // ms until the last letter settles
  const FLICKER = 45;       // ms between random glyph changes

  const NS = "http://www.w3.org/2000/svg";
  const RING_GAP = 6;     // px of clear space between the button edge and the ring
  const RING_STROKE = 1.5; // px stroke width of the ring

  const svgEl = (name, attrs, parent) => {
    const node = document.createElementNS(NS, name);
    for (const key in attrs) node.setAttribute(key, attrs[key]);
    if (parent) parent.appendChild(node);
    return node;
  };

  // Pill-shaped outline ring, sized to the button
  const addRing = (button) => {
    const svg = svgEl("svg", { class: "btn-ring", "aria-hidden": "true", focusable: "false" });
    const rect = svgEl("rect", { pathLength: 1 }, svg);
    button.appendChild(svg);

    // The ring sits RING_GAP outside the button's outer (border) edge on
    // every side. Absolute positioning starts inside the border, so the
    // border width is added back to keep the spacing equal all round.
    const fit = () => {
      const outset = RING_GAP + RING_STROKE;
      const box = button.getBoundingClientRect(); // exact, unrounded size
      const w = box.width + outset * 2;
      const h = box.height + outset * 2;
      svg.style.left = `${-(outset + button.clientLeft)}px`;
      svg.style.top = `${-(outset + button.clientTop)}px`;
      svg.setAttribute("width", w);
      svg.setAttribute("height", h);
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      const half = RING_STROKE / 2;
      rect.setAttribute("x", half);
      rect.setAttribute("y", half);
      rect.setAttribute("width", w - RING_STROKE);
      rect.setAttribute("height", h - RING_STROKE);
      rect.setAttribute("rx", (h - RING_STROKE) / 2);
      rect.setAttribute("stroke-width", RING_STROKE);
    };

    fit();
    if ("ResizeObserver" in window) new ResizeObserver(fit).observe(button);
  };

  // Circled arrow at the end of the button
  const addArrow = (button) => {
    const svg = svgEl("svg", {
      class: "btn-arrow", viewBox: "0 0 22 22", "aria-hidden": "true", focusable: "false",
    });
    svgEl("circle", { cx: 11, cy: 11, r: 10.25, pathLength: 1, transform: "rotate(180 11 11)" }, svg);
    svgEl("path", { d: "M6.5 11h9M12.5 8l3 3-3 3" }, svg);
    button.appendChild(svg);
  };

  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  // Glyph widths in the button's own font, so each letter only
  // scrambles through glyphs that fit its slot (no overlap)
  const measureGlyphs = (button) => {
    const style = getComputedStyle(button);
    const ctx = document.createElement("canvas").getContext("2d");
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    return [...GLYPHS].map((g) => ({ g, w: ctx.measureText(g).width }));
  };

  const setup = (button) => {
    const label = button.textContent.trim();
    button.setAttribute("aria-label", label);

    const wrap = document.createElement("span");
    wrap.className = "decode";
    wrap.setAttribute("aria-hidden", "true");

    const chars = [...label].map((ch) => {
      const span = document.createElement("span");
      span.className = "decode__char";
      span.textContent = ch === " " ? " " : ch;
      wrap.appendChild(span);
      return { span, ch: span.textContent, space: ch === " " };
    });

    button.textContent = "";
    button.appendChild(wrap);

    // Lock each character to its resting width and give it
    // the set of glyphs that fit inside that width. A button that is
    // hidden at load (e.g. inside a closed dialog) measures zero, so
    // locking waits until it is first shown.
    let locked = false;
    const lock = () => {
      if (locked) return true;
      const widths = chars.map((c) => c.span.getBoundingClientRect().width);
      if (!widths.some((w) => w > 0)) return false;
      const glyphs = measureGlyphs(button);
      chars.forEach((c, i) => {
        c.span.style.width = `${widths[i]}px`;
        const fits = glyphs.filter((x) => x.w <= widths[i] * 1.08).map((x) => x.g);
        c.glyphs = fits.length ? fits : ["·"];
      });
      return (locked = true);
    };
    lock();

    addRing(button);
    addArrow(button);

    let frame = 0;

    const decode = () => {
      if (reduceMotion.matches || !lock()) return;
      cancelAnimationFrame(frame);

      const start = performance.now();
      const letters = chars.filter((c) => !c.space);
      // Each letter settles in turn, left to right
      letters.forEach((c, i) => {
        c.settleAt = 90 + (i / Math.max(1, letters.length - 1)) * (DURATION - 90);
        c.lastSwap = -Infinity;
      });

      const tick = (now) => {
        const t = now - start;
        let pending = false;

        letters.forEach((c) => {
          if (t >= c.settleAt) {
            if (c.span.textContent !== c.ch) {
              c.span.textContent = c.ch;
              c.span.classList.remove("is-scrambled");
            }
          } else {
            pending = true;
            if (t - c.lastSwap >= FLICKER) {
              c.span.textContent = pick(c.glyphs);
              c.span.classList.add("is-scrambled");
              c.lastSwap = t;
            }
          }
        });

        frame = pending ? requestAnimationFrame(tick) : 0;
      };

      frame = requestAnimationFrame(tick);
    };

    button.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse") decode();
    });
    button.addEventListener("focus", () => {
      if (button.matches(":focus-visible")) decode();
    });
  };

  // Measure once the brand fonts are in, so widths are exact
  const ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  ready.then(() => buttons.forEach(setup));
})();
