/* =========================================
   ARTNEST TREASURES — ABOUT STATEMENT REVEAL
   Splits the statement into words, draws the badge's dot
   mandala, and reveals everything once the section scrolls
   into view (words rise in → circle draws → signature writes).
   ========================================= */

(() => {
  const section = document.querySelector(".about");
  if (!section) return;

  const NS = "http://www.w3.org/2000/svg";

  // ---------- Badge centre: a small dot mandala ----------
  const mark = section.querySelector(".about__badge-mark");
  if (mark) {
    const dot = (cx, cy, r, fill) => {
      const c = document.createElementNS(NS, "circle");
      c.setAttribute("cx", cx.toFixed(2));
      c.setAttribute("cy", cy.toFixed(2));
      c.setAttribute("r", r);
      c.setAttribute("fill", fill);
      mark.appendChild(c);
    };
    const ring = (radius, count, r, fill, offset = 0) => {
      for (let k = 0; k < count; k++) {
        const a = ((k + offset) / count) * Math.PI * 2;
        dot(Math.cos(a) * radius, Math.sin(a) * radius, r, fill);
      }
    };
    dot(0, 0, 4.2, "var(--color-brand-burnt-orange)");
    ring(11, 8, 2, "var(--color-brand-forest-green)");
    ring(19, 16, 1.5, "var(--color-neutral-charcoal)", 0.5);
    ring(26, 24, 1.1, "var(--color-brand-burnt-orange)");
  }

  // ---------- Inline artworks: tilt toward the cursor while open ----------
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  section.querySelectorAll(".about__thumb").forEach((thumb) => {
    const img = thumb.querySelector("img");
    thumb.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || reduceMotion.matches) return;
      const b = img.getBoundingClientRect();
      const cl = (v) => Math.max(-1, Math.min(1, v));
      thumb.classList.add("is-tilting");
      thumb.style.setProperty("--tilt-x", cl(((e.clientX - b.left) / b.width) * 2 - 1).toFixed(2));
      thumb.style.setProperty("--tilt-y", cl(((e.clientY - b.top) / b.height) * 2 - 1).toFixed(2));
    });
    thumb.addEventListener("pointerleave", () => {
      thumb.classList.remove("is-tilting");
      thumb.style.setProperty("--tilt-x", 0);
      thumb.style.setProperty("--tilt-y", 0);
    });
  });

  // ---------- Split the statement into words ----------
  const statement = section.querySelector("[data-reveal-words]");
  let index = 0;

  const split = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const parts = child.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(" "));
          } else {
            const span = document.createElement("span");
            span.className = "w";
            span.style.setProperty("--i", index++);
            span.textContent = part;
            frag.appendChild(span);
          }
        });
        child.replaceWith(frag);
      } else if (child.nodeType === Node.ELEMENT_NODE && child.matches(".about__thumb")) {
        // The inline artwork rises in with the words, as one "word"
        child.classList.add("w");
        child.style.setProperty("--i", index++);
      } else if (child.nodeType === Node.ELEMENT_NODE && !(child instanceof SVGElement)) {
        split(child);
      }
    });
  };

  // Keep punctuation with the word before it (e.g. "nature," never
  // breaks before the comma): wrap the element and the mark together.
  const bindPunctuation = (root) => {
    [...root.childNodes].forEach((node) => {
      if (node.nodeType !== Node.TEXT_NODE) return;
      const match = node.textContent.match(/^[,.;:!?]+/);
      const prev = node.previousSibling;
      if (!match || !prev || prev.nodeType !== Node.ELEMENT_NODE) return;
      const group = document.createElement("span");
      group.className = "nowrap";
      prev.replaceWith(group);
      group.append(prev, match[0]);
      node.textContent = node.textContent.slice(match[0].length);
    });
  };

  if (statement) {
    bindPunctuation(statement);
    split(statement);
  }

  // ---------- Reveal on scroll ----------
  section.classList.add("is-ready");

  if (!("IntersectionObserver" in window)) {
    section.classList.add("is-inview");
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        section.classList.add("is-inview");
        observer.disconnect();
      }
    });
  }, { threshold: 0.3 });

  observer.observe(section);
})();
