/* =========================================
   ARTNEST TREASURES — MY ART: MUSIC
   The speaker button beside "back to top" plays a recorded stotram
   from audio/stotram.mp3 (or .m4a), fading in and out softly and
   looping. Off by default. Once switched on it picks up at the same
   point after a reload; if the browser blocks that, it resumes on
   the visitor's first tap or key press. If the file is missing the
   button stays hidden.
   ========================================= */

(() => {
  const btn = document.querySelector(".sound-toggle");
  if (!btn) return;

  // first file found wins: an .mp3, or an .m4a as bought from iTunes
  const SOURCES = ["audio/stotram.mp3", "audio/stotram.m4a"];
  const VOLUME = 0.55;
  const FADE_MS = 1600;
  const KEY = "artnest-music";

  const store = {
    get() { try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch { return {}; } },
    set(v) { try { sessionStorage.setItem(KEY, JSON.stringify(v)); } catch {} },
  };

  const audio = new Audio();
  audio.preload = "metadata";
  audio.loop = true;
  audio.volume = 0;

  let playing = false, fade = 0, k = 0;

  // only show the button once a recording is known to load
  btn.hidden = true;
  const tryNext = () => {
    if (k >= SOURCES.length) { btn.hidden = true; return; }
    audio.src = SOURCES[k++];
  };
  audio.addEventListener("error", () => { if (!playing) tryNext(); });

  const rampTo = (to, done) => {
    cancelAnimationFrame(fade);
    const from = audio.volume, t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / FADE_MS);
      audio.volume = from + (to - from) * p * p * (3 - 2 * p);
      if (p < 1) fade = requestAnimationFrame(step); else if (done) done();
    };
    fade = requestAnimationFrame(step);
  };

  const set = (on) => {
    playing = on;
    btn.setAttribute("aria-pressed", String(on));
    btn.setAttribute("aria-label", on ? "Pause music" : "Play music");
  };

  const save = () => store.set({ on: playing, t: audio.currentTime || 0 });

  const start = () => audio.play().then(() => rampTo(VOLUME));
  const stop = () => rampTo(0, () => audio.pause());

  btn.addEventListener("click", () => {
    if (playing) { set(false); stop(); save(); return; }
    set(true);
    start().catch(() => set(false)).finally(save);
  });

  // carry on where the last page left off
  audio.addEventListener("loadedmetadata", () => {
    btn.hidden = false;
    const s = store.get();
    if (!s.on) return;
    if (s.t && s.t < audio.duration) audio.currentTime = s.t;
    set(true);
    start().catch(() => {
      // autoplay blocked: show it as off, then pick up on the first
      // interaction anywhere on the page (the button handles itself)
      set(false);
      const resume = (e) => {
        removeEventListener("pointerdown", resume, true);
        removeEventListener("keydown", resume, true);
        if (playing || (e.target.closest && e.target.closest(".sound-toggle"))) return;
        set(true);
        start().catch(() => set(false)).finally(save);
      };
      addEventListener("pointerdown", resume, true);
      addEventListener("keydown", resume, true);
    });
  }, { once: true });

  addEventListener("pagehide", save);

  document.addEventListener("visibilitychange", () => {
    if (!playing) return;
    if (document.hidden) audio.pause(); else start().catch(() => {});
  });

  tryNext();
})();
