/* =========================================
   ARTNEST TREASURES — DRAWN ARTWORKS (about.html)
   Two drawings built in SVG after Veda's originals, each drawing
   itself in once it scrolls into view:
   · Dot mandala vase — outline, body, then bands of dots & motifs
   · Pen & ink tea set — outlines in ink, then stippling, rosettes
     and hatching
   ========================================= */

(() => {
  const NS = "http://www.w3.org/2000/svg";
  const r1 = (v) => Math.round(v * 10) / 10;
  const el = (name, attrs, parent) => {
    const node = document.createElementNS(NS, name);
    for (const k in attrs) node.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(node);
    return node;
  };
  const ms = (v) => `--d:${Math.round(v)}ms`;


  /* =====================================================
     1 · DOT MANDALA VASE  (viewBox 0 0 465 844)
     ===================================================== */

  const vase = document.querySelector(".art-vase");
  if (vase) {
    const CX = 232.5;
    const C = { base: "#2B2421", peach: "#E6B497", grey: "#A3A7AA", white: "#F4F1EC", line: "#2E2E2B" };

    // Half-width of the bottle at height y (from the photo's silhouette)
    const hw = (y) => {
      if (y <= 135) return 92 + (y - 12) * 0.02;
      if (y <= 390) {
        const t = Math.pow((y - 135) / 255, 1.3);
        return 94.5 + 133.5 * (t * t * (3 - 2 * t));
      }
      if (y <= 700) return 228 + 2 * Math.sin((Math.PI * (y - 390)) / 310);
      const t = Math.min(1, (y - 700) / 142);
      return 228 * Math.pow(Math.max(0, 1 - Math.pow(t, 1.6)), 0.6);
    };

    // Silhouette: elliptical rim on top, sides sampled down to the foot
    let d = `M${r1(CX - hw(12))} 12 A${r1(hw(12))} 9 0 0 1 ${r1(CX + hw(12))} 12`;
    for (let y = 16; y <= 842; y += 4) d += ` L${r1(CX + hw(y))} ${y}`;
    for (let y = 842; y >= 16; y -= 4) d += ` L${r1(CX - hw(y))} ${y}`;
    d += " Z";

    const defs = el("defs", {}, vase);
    const clip = el("clipPath", { id: "vase-clip" }, defs);
    el("path", { d }, clip);
    const shade = el("radialGradient", { id: "vase-shade", cx: "38%", cy: "42%", r: "70%" }, defs);
    el("stop", { offset: "0%", "stop-color": "#4A3F39" }, shade);
    el("stop", { offset: "70%", "stop-color": C.base }, shade);
    el("stop", { offset: "100%", "stop-color": "#1C1816" }, shade);

    el("path", { class: "tex", d, fill: "url(#vase-shade)", style: ms(900) }, vase);
    const bands = el("g", { "clip-path": "url(#vase-clip)" }, vase);
    el("path", { class: "ink", d, fill: "none", stroke: C.line, "stroke-width": 1.6, pathLength: 1, style: `${ms(0)};--t:1400ms` }, vase);
    el("ellipse", { class: "ink", cx: CX, cy: 12, rx: r1(hw(12) - 6), ry: 6, fill: "none", stroke: C.grey, "stroke-width": 1.4, pathLength: 1, style: `${ms(500)};--t:700ms` }, vase);

    // Units around the visible half of the bottle, foreshortened toward the sides
    const around = (y, unitW, draw) => {
      const w = hw(y);
      const n = Math.max(6, Math.round((Math.PI * w) / unitW));
      for (let i = 0; i < n; i++) {
        const phi = -Math.PI / 2 + ((i + 0.5) * Math.PI) / n;
        const sx = Math.max(0.18, Math.cos(phi));
        const x = CX + w * Math.sin(phi);
        const yy = y + 5 * Math.cos(phi); // rows sag slightly: seen from above
        draw(x, yy, sx, i);
      }
    };

    let delay = 1300;
    const row = () => {
      const g = el("g", { class: "vrow", style: ms(delay) }, bands);
      delay += 150;
      return g;
    };

    const dotRow = (y, r, colors, gap = 2.2) => {
      const g = row();
      around(y, r * gap, (x, yy, sx, i) => {
        el("ellipse", { cx: r1(x), cy: r1(yy), rx: r1(r * sx), ry: r, fill: colors[i % colors.length] }, g);
      });
    };

    // Teardrop motif: grey drop, white highlight, peach dot cupped by white dots
    const dropRow = (y, h) => {
      const g = row();
      const w = h * 0.5;
      around(y, w, (x, yy, sx, i) => {
        const u = el("g", { transform: `translate(${r1(x)} ${r1(yy)}) scale(${r1(sx * 100) / 100} 1)` }, g);
        const drop = (k, fill) => el("path", {
          d: `M0 ${r1(-0.5 * h * k)} C${r1(0.2 * w * k)} ${r1(-0.12 * h * k)} ${r1(0.3 * w * k)} ${r1(0.18 * h * k)} 0 ${r1(0.34 * h * k)} ` +
             `C${r1(-0.3 * w * k)} ${r1(0.18 * h * k)} ${r1(-0.2 * w * k)} ${r1(-0.12 * h * k)} 0 ${r1(-0.5 * h * k)} Z`,
          fill,
        }, u);
        drop(1, C.grey);
        drop(0.55, C.white);
        el("circle", { cx: 0, cy: r1(0.2 * h), r: r1(h * 0.075), fill: C.peach }, u);
        for (let k = 0; k < 5; k++) {
          const a = Math.PI * (0.15 + 0.7 * (k / 4));
          el("circle", { cx: r1(Math.cos(a) * w * 0.38), cy: r1(0.24 * h + Math.sin(a) * h * 0.16), r: r1(h * 0.035), fill: C.white }, u);
        }
        // small peach petal between units
        el("ellipse", { cx: r1(w * 0.5), cy: r1(-0.05 * h), rx: r1(w * 0.07), ry: r1(h * 0.16), fill: C.peach, opacity: 0.9 }, u);
      });
    };

    // Arc motif: white "u" arcs holding a grey dot, peach dots between
    const arcRow = (y, h) => {
      const g = row();
      const w = h * 1.05;
      around(y, w, (x, yy, sx) => {
        const u = el("g", { transform: `translate(${r1(x)} ${r1(yy)}) scale(${r1(sx * 100) / 100} 1)` }, g);
        el("path", { d: `M${r1(-w * 0.34)} ${r1(-h * 0.3)} C${r1(-w * 0.34)} ${r1(h * 0.42)} ${r1(w * 0.34)} ${r1(h * 0.42)} ${r1(w * 0.34)} ${r1(-h * 0.3)}`,
                     fill: "none", stroke: C.white, "stroke-width": r1(h * 0.09), "stroke-linecap": "round" }, u);
        el("circle", { cx: 0, cy: r1(-h * 0.02), r: r1(h * 0.13), fill: C.grey }, u);
        el("circle", { cx: r1(w * 0.5), cy: r1(-h * 0.22), r: r1(h * 0.09), fill: C.peach }, u);
      });
    };

    // Bands, top to bottom (after the photo)
    dotRow(24, 3.2, [C.grey, C.white]);
    dotRow(34, 3.6, [C.peach, C.grey]);
    arcRow(52, 20);
    dropRow(98, 74);
    dotRow(140, 3.4, [C.white, C.grey]);
    dropRow(180, 70);
    dotRow(222, 3.6, [C.grey, C.peach, C.white]);
    dotRow(236, 3.4, [C.white]);
    dotRow(252, 4.2, [C.peach, C.grey]);
    dotRow(268, 3.6, [C.white, C.grey]);
    arcRow(298, 30);
    dotRow(326, 4, [C.peach]);
    arcRow(352, 30);
    dotRow(380, 4, [C.white, C.grey]);
    arcRow(410, 30);
    dotRow(438, 4.2, [C.peach, C.white]);
    arcRow(462, 26);
    dotRow(486, 3.4, [C.grey]);
    dotRow(498, 3.8, [C.white, C.peach]);
    dotRow(511, 3.4, [C.grey]);
    dropRow(552, 70);
    dropRow(612, 70);
    dropRow(672, 70);
    dropRow(732, 66);
    dotRow(776, 4, [C.white, C.grey]);
    dotRow(792, 4, [C.peach, C.grey]);
    dotRow(808, 3.6, [C.white]);
    dotRow(822, 3.2, [C.grey, C.peach]);
  }


  /* =====================================================
     1b · BLUE DOT MANDALA PLATE  (viewBox -500 -500 1000 1000)
     After Veda's peacock-feather mandala with the evil-eye centre.
     ===================================================== */

  const plate = document.querySelector(".art-plate");
  if (plate) {
    const P = {
      rim: "#0B0F1E", ground: "#0F1A3D", royal: "#1F3FBF", blue: "#2C64D4",
      teal: "#1E95A8", turq: "#38BCCB", aqua: "#9BE3E6", white: "#F2F7F8",
      gold: "#D8C79B", goldHi: "#F3EBD2",
    };
    const TAU = Math.PI * 2;
    const defs = el("defs", {}, plate);
    const mirror = el("linearGradient", { id: "plate-mirror", x1: 0, y1: 0, x2: 1, y2: 1 }, defs);
    el("stop", { offset: "0%", "stop-color": P.goldHi }, mirror);
    el("stop", { offset: "60%", "stop-color": P.gold }, mirror);
    el("stop", { offset: "100%", "stop-color": "#A8977A" }, mirror);

    // Board, rim and the outline that draws first
    el("circle", { class: "tex", r: 496, fill: P.rim, style: ms(700) }, plate);
    el("circle", { class: "tex", r: 474, fill: P.ground, style: ms(850) }, plate);
    el("circle", { class: "ink", r: 496, fill: "none", stroke: "#2E2E2B", "stroke-width": 2, pathLength: 1, style: `${ms(0)};--t:1300ms` }, plate);

    // Drawing timeline: each ring starts after the previous one and is
    // laid down clockwise from 12 o'clock, unit by unit
    let delay = 1300;
    const RING_GAP = 420, SWEEP = 1100;
    const ring = (gap = RING_GAP) => {
      const g = el("g", {}, plate);
      const start = delay;
      delay += gap;
      return { g, start };
    };

    // Places a unit at each step around a circle, rotated to face outward;
    // the inner <g> carries the pop-in animation
    const around = ({ g, start }, r, n, draw, offset = 0) => {
      for (let i = 0; i < n; i++) {
        const a = ((i + offset) / n) * 360;
        const u = el("g", { transform: `rotate(${r1(a)}) translate(0 ${-r})` }, g);
        const inner = el("g", { class: "unit", style: ms(start + (i / n) * SWEEP) }, u);
        draw(inner, i);
      }
    };

    const dotRing = (r, n, size, fill, offset = 0) => {
      around(ring(r < 120 ? 170 : RING_GAP), r, n, (u) => el("circle", { r: size, fill }, u), offset);
    };

    // Ribbed band: the blue band draws round, then the white ribs follow
    const ribs = (r, w) => {
      const rg = ring();
      el("circle", { class: "ink", r, fill: "none", stroke: P.royal, "stroke-width": w, pathLength: 1,
                     transform: "rotate(-90)", style: `${ms(rg.start)};--t:${SWEEP}ms` }, rg.g);
      const n = Math.round((TAU * r) / 5);
      around(rg, r, n, (u) => {
        el("path", { d: `M0 ${r1(-w * 0.38)}V${r1(w * 0.38)}`, stroke: P.white, "stroke-width": 1.3, opacity: 0.9 }, u);
      });
      [r - w / 2 - 3, r + w / 2 + 3].forEach((rr) =>
        el("circle", { class: "ink", r: r1(rr), fill: "none", stroke: P.rim, "stroke-width": 3, pathLength: 1,
                       transform: "rotate(-90)", style: `${ms(rg.start)};--t:${SWEEP}ms` }, rg.g));
    };

    // Peacock-feather petal: layered scallop fanning outward, white dotted
    // edge, royal-blue eye; mirror drops between neighbours
    const featherRow = (r, n, s, offset = 0) => {
      const fr = ring();
      around(fr, r, n, (u) => {
        // layered scallop fanning outward (outward = -y)
        const fan = (k, fill) => el("path", {
          d: `M${r1(-0.5 * s * k)} ${r1(0.28 * s)} C${r1(-0.62 * s * k)} ${r1(-0.62 * s * k)} ${r1(0.62 * s * k)} ${r1(-0.62 * s * k)} ${r1(0.5 * s * k)} ${r1(0.28 * s)} ` +
             `Q0 ${r1(0.42 * s)} ${r1(-0.5 * s * k)} ${r1(0.28 * s)} Z`,
          fill,
        }, u);
        fan(1, P.blue);
        fan(0.8, P.turq);
        fan(0.6, P.aqua);
        fan(0.42, P.teal);
        // white dotted arc along the outer edge
        for (let k = 0; k < 9; k++) {
          const a = Math.PI * (1.12 + 0.76 * (k / 8));
          el("circle", { cx: r1(Math.cos(a) * s * 0.4), cy: r1(Math.sin(a) * s * 0.4 + s * 0.06), r: r1(s * 0.028), fill: P.white }, u);
        }
        el("circle", { cy: r1(-0.02 * s), r: r1(s * 0.12), fill: P.royal, stroke: P.white, "stroke-width": r1(s * 0.025) }, u);
      }, offset);
      // mirror drops pointing outward, between petals (follow the petals)
      around({ g: fr.g, start: fr.start + 250 }, r + s * 0.4, n, (u) => {
        el("path", {
          d: `M0 ${r1(-s * 0.24)} C${r1(s * 0.11)} ${r1(-s * 0.05)} ${r1(s * 0.11)} ${r1(s * 0.09)} 0 ${r1(s * 0.09)} C${r1(-s * 0.11)} ${r1(s * 0.09)} ${r1(-s * 0.11)} ${r1(-s * 0.05)} 0 ${r1(-s * 0.24)} Z`,
          fill: "url(#plate-mirror)",
        }, u);
      }, offset + 0.5);
    };

    // Centre: evil eye in a field of white dots
    {
      const g = el("g", { class: "unit", style: ms(1100) }, plate);
      el("circle", { r: 34, fill: P.royal }, g);
      el("circle", { r: 21, fill: P.white }, g);
      el("circle", { r: 14, fill: P.aqua }, g);
      el("circle", { r: 7.5, fill: P.rim }, g);
      el("circle", { cx: -3, cy: -3, r: 2.2, fill: P.white }, g);
    }
    delay = 1500;
    for (let k = 0; k < 7; k++) {
      const r = 42 + k * 8.5;
      dotRing(r, Math.round((TAU * r) / 8.2), 2.4, k % 3 === 2 ? P.aqua : P.white);
    }
    ribs(110, 8);
    featherRow(146, 18, 56);
    featherRow(194, 24, 56, 0.5);
    ribs(236, 10);
    featherRow(276, 30, 60);
    featherRow(322, 36, 58, 0.5);
    ribs(362, 9);
    featherRow(402, 40, 62);
    featherRow(446, 46, 58, 0.5);
    // rim: gold beads and blue gems
    dotRing(485, 36, 6.5, "url(#plate-mirror)");
    delay -= RING_GAP;
    dotRing(485, 36, 4.5, P.blue, 0.5);

    // Once drawn, the plate tilts toward the pointer (as on the homepage)
    const wrap = plate.closest(".artwork--plate");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const last = delay + SWEEP + 500;
    let ready = false;
    new MutationObserver((m, obs) => {
      if (plate.classList.contains("is-playing")) {
        obs.disconnect();
        setTimeout(() => { ready = true; wrap.classList.add("is-drawn"); }, reduce.matches ? 0 : last);
      }
    }).observe(plate, { attributes: true, attributeFilter: ["class"] });

    const setTilt = (x, y) => {
      wrap.style.setProperty("--tilt-x", r1(x * 100) / 100);
      wrap.style.setProperty("--tilt-y", r1(y * 100) / 100);
    };
    wrap.addEventListener("pointermove", (e) => {
      if (!ready || e.pointerType !== "mouse" || reduce.matches) return;
      const b = wrap.getBoundingClientRect();
      const cl = (v) => Math.max(-1, Math.min(1, v));
      wrap.classList.add("is-tilting");
      setTilt(cl(((e.clientX - b.left) / b.width) * 2 - 1), cl(((e.clientY - b.top) / b.height) * 2 - 1));
    });
    wrap.addEventListener("pointerleave", () => {
      wrap.classList.remove("is-tilting");
      setTilt(0, 0);
    });
  }


  /* =====================================================
     2 · PEN & INK — BARREL, GRAPES & BOTTLE  (viewBox 0 0 640 600)
     After Veda's drawing: wooden barrel with hoops and smooth grain, grape bunches and vine leaves, and a wine bottle decorated
     with mandala dot work.
     ===================================================== */

  const wine = document.querySelector(".art-wine");
  if (wine) {
    const INK = "#262624", PAPER = "#F8F5EC";
    const TAU = Math.PI * 2;
    const defs = el("defs", {}, wine);

    // Seeded randomness so the drawing is identical on every visit
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

    const pat = (id, w, h, draw) => draw(el("pattern", { id, width: w, height: h, patternUnits: "userSpaceOnUse" }, defs));
    pat("w-hatch", 5, 5, (p) => el("path", { d: "M-1 6L6 -1", stroke: INK, "stroke-width": 0.7 }, p));
    pat("w-dots", 4, 4, (p) => {
      el("rect", { width: 4, height: 4, fill: "#1E1E1C" }, p);
      el("circle", { cx: 2, cy: 2, r: 0.9, fill: PAPER }, p);
    });

    let n = 0;
    const clipOf = (d) => {
      const id = `w-c${n++}`;
      el("path", { d }, el("clipPath", { id }, defs));
      return `url(#${id})`;
    };
    const ink = (d, t0, width = 1.4, dur = 900, parent = wine) =>
      el("path", { class: "ink", d, fill: "none", stroke: INK, "stroke-width": width, "stroke-linecap": "round",
                   "stroke-linejoin": "round", pathLength: 1, style: `${ms(t0)};--t:${dur}ms` }, parent);
    const solid = (d, t0, fill = PAPER, parent = wine) => el("path", { class: "pop", d, fill, style: ms(t0) }, parent);
    const textured = (d, t0, texture, parent = wine) => {
      const g = el("g", { class: "tex", "clip-path": clipOf(d), style: ms(t0) }, parent);
      el("path", { d, fill: `url(#${texture})` }, g);
      return g;
    };

    /* ---- Barrel ---- */
    const CX = 248, TOP = 192, BOT = 600;
    const bw = (y) => 116 + 52 * Math.sin((Math.PI * Math.min(1, Math.max(0, (y - TOP) / 420))));
    const sideAt = (y, th) => CX + bw(y) * Math.sin(th);
    const sag = (y, th) => y + 14 * Math.cos(th);   // bands curve: seen from above

    let outline = `M${r1(CX - bw(TOP))} ${TOP}`;
    for (let y = TOP; y <= BOT; y += 6) outline += ` L${r1(CX + bw(y))} ${y}`;
    for (let y = BOT; y >= TOP; y -= 6) outline += ` L${r1(CX - bw(y))} ${y}`;
    outline += " Z";
    solid(outline, 300);
    const body = el("g", { "clip-path": clipOf(outline) }, wine);

    // staves: perspective-spaced, each with fine wavy grain
    const STAVES = 13;
    const thetas = Array.from({ length: STAVES + 1 }, (_, i) => -Math.PI / 2 + (i / STAVES) * Math.PI);
    const grain = el("g", { class: "tex", style: ms(1900) }, body);
    for (let i = 0; i < STAVES; i++) {
      const t0 = 700 + i * 60;
      if (i > 0) {
        let d = "";
        for (let y = TOP; y <= BOT; y += 8) d += `${y === TOP ? "M" : "L"}${r1(sideAt(y, thetas[i]))} ${y}`;
        ink(d, t0, 1.5, 900, body);
      }
      // grain lines inside the stave
      const lines = 4;
      for (let k = 1; k <= lines; k++) {
        const th = thetas[i] + (thetas[i + 1] - thetas[i]) * (k / (lines + 1));
        let d = "";
        for (let y = TOP + 4; y <= BOT; y += 8) {
          d += `${y === TOP + 4 ? "M" : "L"}${r1(sideAt(y, th))} ${y}`;
        }
        el("path", { d, fill: "none", stroke: INK, "stroke-width": 0.55, opacity: 0.75 }, grain);
      }
    }

    // hoops with rivets
    [[214, 16], [266, 14], [438, 16], [490, 14], [544, 16]].forEach(([y0, h], j) => {
      const t0 = 1300 + j * 140;
      const band = (yy) => {
        let d = "";
        for (let k = 0; k <= 40; k++) {
          const th = -Math.PI / 2 + (k / 40) * Math.PI;
          d += `${k ? "L" : "M"}${r1(sideAt(yy, th))} ${r1(sag(yy, th))}`;
        }
        return d;
      };
      let fillD = band(y0);
      for (let k = 40; k >= 0; k--) {
        const th = -Math.PI / 2 + (k / 40) * Math.PI;
        fillD += ` L${r1(sideAt(y0 + h, th))} ${r1(sag(y0 + h, th))}`;
      }
      fillD += " Z";
      solid(fillD, t0, PAPER, body);
      textured(fillD, t0 + 500, "w-hatch", body).setAttribute("opacity", 0.55);
      ink(band(y0), t0, 1.6, 800, body);
      ink(band(y0 + h), t0 + 80, 1.6, 800, body);
      for (let i = 1; i < STAVES; i += 2) {
        const th = thetas[i] + 0.06;
        el("circle", { class: "pop", cx: r1(sideAt(y0 + h / 2, th)), cy: r1(sag(y0 + h / 2, th)), r: 1.8, fill: INK, style: ms(t0 + 600) }, body);
      }
    });
    ink(outline, 200, 2, 1500);

    // top rim
    const rim = `M${CX - 118} ${TOP} A118 26 0 1 1 ${CX + 118} ${TOP} A118 26 0 1 1 ${CX - 118} ${TOP} Z`;
    solid(rim, 500);
    textured(rim, 1700, "w-hatch").setAttribute("opacity", 0.5);
    ink(rim, 400, 1.8, 900);
    ink(`M${CX - 102} ${TOP + 2} A102 20 0 1 1 ${CX + 102} ${TOP + 2}`, 600, 1.2, 700);

    /* ---- Grapes ---- */
    // Grapes drawn entirely in dots: a dotted outline, then stipple shading
    // (light from the upper left; densest in the shadow, clear highlight)
    const grape = (x, y, r, t0) => {
      const g = el("g", { class: "unit", style: ms(t0) }, wine);
      el("circle", { cx: r1(x), cy: r1(y), r: r1(r), fill: PAPER }, g);
      let d = "";
      const dot = (cx, cy, rr) => { d += `M${r1(cx - rr)} ${r1(cy)}a${r1(rr)} ${r1(rr)} 0 1 0 ${r1(rr * 2)} 0a${r1(rr)} ${r1(rr)} 0 1 0 ${r1(-rr * 2)} 0`; };
      // outline of dots
      const n = Math.round((TAU * r) / 2.4);
      for (let k = 0; k < n; k++) {
        const a = (k / n) * TAU;
        const shade = (Math.cos(a) + Math.sin(a)) / 2.84 + 0.5;
        dot(x + Math.cos(a) * r, y + Math.sin(a) * r, 0.55 + shade * 0.45);
      }
      // stipple fill
      for (let k = 0; k < 260; k++) {
        const a = rnd() * TAU, dd = Math.sqrt(rnd()) * r * 0.92;
        const dx = Math.cos(a) * dd, dy = Math.sin(a) * dd;
        const shade = ((dx + dy) / (r * 1.42) + 1) / 2;
        const rim = Math.pow(dd / r, 4) * 0.45;
        if (Math.hypot(dx + r * 0.38, dy + r * 0.38) < r * 0.26) continue;   // highlight
        if (rnd() > Math.pow(shade, 1.5) * 0.9 + rim + 0.04) continue;
        dot(x + dx, y + dy, 0.38 + rnd() * 0.3);
      }
      el("path", { d, fill: INK }, g);
    };
    const bunch = (pts, t0, step) => pts.forEach(([x, y, r], i) => grape(x, y, r, t0 + i * step));

    // pile on top of the barrel (back rows first)
    const top = [];
    for (let row = 0; row < 5; row++) {
      const y = 120 + row * 22, half = 70 + row * 18;
      for (let x = CX - half; x <= CX + half; x += 30) top.push([x + (row % 2 ? 15 : 0) + (rnd() - 0.5) * 6, y + (rnd() - 0.5) * 6, 17 + rnd() * 4]);
    }
    bunch(top, 2300, 35);
    // bunch spilling down the right side
    const side = [];
    for (let row = 0; row < 8; row++) {
      const y = 210 + row * 24, count = Math.max(1, 3 - Math.floor(row / 3));
      for (let k = 0; k < count; k++) side.push([432 + k * 26 - count * 8 + (row % 2) * 10, y, 15 + rnd() * 3]);
    }
    bunch(side, 3100, 45);

    // vine leaves with veins and hatching
    const leaf = (x, y, s, rot, t0) => {
      const g = el("g", { transform: `translate(${x} ${y}) rotate(${rot})` }, wine);
      let d = "";
      for (let k = 0; k <= 90; k++) {
        const th = (k / 90) * TAU;
        const rr = s * (0.62 + 0.38 * Math.abs(Math.cos(2.5 * th))) * (1 + 0.05 * Math.sin(20 * th)) * (th > Math.PI * 0.85 && th < Math.PI * 1.15 ? 0.6 : 1);
        d += `${k ? "L" : "M"}${r1(Math.sin(th) * rr)} ${r1(-Math.cos(th) * rr)}`;
      }
      d += "Z";
      solid(d, t0 - 100, PAPER, g);
      textured(d, t0 + 600, "w-hatch", g).setAttribute("opacity", 0.45);
      ink(d, t0, 1.4, 900, g);
      let veins = "";
      [0, 1.26, -1.26, 2.5, -2.5].forEach((a) => {
        veins += `M0 ${r1(s * 0.5)}L${r1(Math.sin(a) * s * 0.85)} ${r1(-Math.cos(a) * s * 0.85)}`;
      });
      ink(veins, t0 + 400, 0.9, 700, g);
    };
    leaf(212, 70, 44, -18, 3500);
    leaf(342, 80, 44, 10, 3650);
    leaf(430, 118, 38, 28, 3800);
    leaf(468, 200, 36, 60, 3950);
    leaf(478, 300, 38, 80, 4100);
    // stems and tendrils
    ink("M246 118 C252 98 262 92 274 96 M300 120 C306 104 322 98 334 104 M384 150 C400 140 410 134 420 136", 3400, 1.6, 700);
    ink("M268 92 c8 -14 22 -12 20 0 c-2 8 -12 6 -10 0", 3600, 1, 700);
    ink("M410 160 c14 -6 22 6 14 12 c-6 4 -12 -2 -6 -6", 3700, 1, 700);

    /* ---- Wine bottle with mandala dot work ---- */
    const BX = 562;
    const bottle = `M${BX - 13} 112 L${BX - 13} 228 C${BX - 15} 268 ${BX - 62} 284 ${BX - 62} 340 L${BX - 62} 548 ` +
                   `C${BX - 62} 560 ${BX + 62} 560 ${BX + 62} 548 L${BX + 62} 340 C${BX + 62} 284 ${BX + 15} 268 ${BX + 13} 228 L${BX + 13} 112 Z`;
    solid(bottle, 4300, "#1E1E1C");
    ink(bottle, 4200, 1.8, 1300);
    // lip and foil
    const foil = `M${BX - 15} 104 H${BX + 15} V112 H${BX - 15} Z M${BX - 13} 112 H${BX + 13} V176 H${BX - 13} Z`;
    textured(foil, 4700, "w-dots");
    ink(foil, 4500, 1.4, 600);

    // dot work, pressed in from the centre of each motif outward
    const dots = el("g", {}, wine);
    let td = 5000;
    const dotCircle = (cx, cy, rr, count, size, fill, t0, sweep = 500) => {
      for (let k = 0; k < count; k++) {
        const a = (k / count) * TAU - Math.PI / 2;
        el("circle", { class: "unit", cx: r1(cx + Math.cos(a) * rr), cy: r1(cy + Math.sin(a) * rr), r: size, fill,
                       style: ms(t0 + (k / count) * sweep) }, dots);
      }
    };
    const IV = PAPER, SAND = "#DCC9B0", ORANGE = "#C45A2E";
    // main mandala rosette on the body
    const MC = [BX, 410];
    el("circle", { class: "unit", cx: MC[0], cy: MC[1], r: 5, fill: ORANGE, style: ms(td + 900) }, dots);
    dotCircle(MC[0], MC[1], 11, 8, 2.4, IV, td + 1000);
    dotCircle(MC[0], MC[1], 19, 12, 2, SAND, td + 1250);
    dotCircle(MC[0], MC[1], 27, 16, 2.6, IV, td + 1500);
    dotCircle(MC[0], MC[1], 35, 20, 1.6, ORANGE, td + 1750);
    dotCircle(MC[0], MC[1], 58, 36, 1.4, IV, td + 2500, 700);
    // petals around the rosette
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * TAU - Math.PI / 2;
      for (let j = 0; j < 4; j++) {
        const rr = 42 + j * 5;
        el("circle", { class: "unit", cx: r1(MC[0] + Math.cos(a) * rr), cy: r1(MC[1] + Math.sin(a) * rr), r: r1(2.8 - j * 0.5), fill: IV,
                       style: ms(td + 2000 + k * 60 + j * 30) }, dots);
      }
    }
    // mandala dot rings radiating from the rosette across the whole bottle
    const field = el("g", { "clip-path": clipOf(bottle) }, wine);
    const RING_COLORS = [IV, SAND, IV, ORANGE, IV, SAND];
    let ringNo = 0;
    for (let rr = 66; rr <= 300; rr += 9, ringNo++) {
      const size = ringNo % 2 ? 1.5 : 2.4;
      const fill = RING_COLORS[ringNo % RING_COLORS.length];
      const count = Math.round((TAU * rr) / (size * 3.4));
      const t0 = td + 2400 + ringNo * 140;
      for (let k = 0; k < count; k++) {
        const a = (k / count) * TAU - Math.PI / 2;
        const x = MC[0] + Math.cos(a) * rr, y = MC[1] + Math.sin(a) * rr;
        if (Math.abs(x - BX) > 64 || y < 228 || y > 556) continue;   // only where the bottle is
        el("circle", { class: "unit", cx: r1(x), cy: r1(y), r: size, fill, style: ms(t0 + (k / count) * 600) }, field);
      }
      // every fourth ring: scalloped petals of graduated dots
      if (ringNo % 4 === 2) {
        const petals = Math.round((TAU * rr) / 22);
        for (let k = 0; k < petals; k++) {
          const a = ((k + 0.5) / petals) * TAU - Math.PI / 2;
          for (let j = 0; j < 3; j++) {
            const d = rr + 3 + j * 3.2;
            const x = MC[0] + Math.cos(a) * d, y = MC[1] + Math.sin(a) * d;
            if (Math.abs(x - BX) > 64 || y < 228 || y > 556) continue;
            el("circle", { class: "unit", cx: r1(x), cy: r1(y), r: r1(1.9 - j * 0.5), fill: IV, style: ms(t0 + 300 + (k / petals) * 600) }, field);
          }
        }
      }
    }

    // neck: graduated dots, shrinking toward the top
    for (let y = 226, i = 0; y >= 180; y -= 7, i++) {
      const size = Math.max(1, 2.6 - i * 0.22);
      [-6, 0, 6].forEach((dx, j) => {
        el("circle", { class: "unit", cx: BX + dx, cy: y, r: r1(j === 1 ? size : size * 0.75), fill: j === 1 ? (i % 2 ? SAND : IV) : IV,
                       style: ms(td + 2300 - i * 60) }, dots);
      });
    }

    /* ---- Grapes piled at the foot ---- */
    const foot = [];
    for (let row = 0; row < 3; row++) {
      for (let x = 400 + row * 8; x < 640; x += 30) foot.push([x + (rnd() - 0.5) * 6, 520 + row * 26 + (rnd() - 0.5) * 6, 16 + rnd() * 3]);
    }
    bunch(foot, 5600, 25);
  }


  /* =====================================================
     Play each drawing once it scrolls into view
     ===================================================== */

  const drawings = document.querySelectorAll(".art-svg");
  if (!("IntersectionObserver" in window)) {
    drawings.forEach((s) => s.classList.add("is-playing"));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("is-playing");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.25 });
  drawings.forEach((s) => io.observe(s));
})();
