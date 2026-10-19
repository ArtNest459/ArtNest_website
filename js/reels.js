/* =========================================
   ARTNEST TREASURES — IN THE STUDIO REELS
   Each reel has its source set in the HTML (with #t=0.1 so every
   browser shows a still frame). They play muted on a loop while on
   screen and pause when scrolled away. Reduced motion: paused until
   clicked. Clicking any reel plays or pauses it.
   ========================================= */

(() => {
  const videos = [...document.querySelectorAll(".studio-reels video")];
  if (!videos.length) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const play = (v) => {
    v.muted = true; // required for autoplay in every browser
    const p = v.play();
    if (p && p.catch) p.catch(() => {});
  };

  videos.forEach((v) => {
    if (reduce) { v.removeAttribute("autoplay"); v.pause(); }
    v.addEventListener("click", () => {
      if (v.paused) { delete v.dataset.userPaused; play(v); }
      else { v.dataset.userPaused = "1"; v.pause(); }
    });
  });

  if (!("IntersectionObserver" in window)) {
    if (!reduce) videos.forEach(play);
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach(({ target: v, isIntersecting }) => {
      if (isIntersecting) {
        if (!reduce && !v.dataset.userPaused) play(v);
      } else {
        v.pause();
      }
    });
  }, { threshold: 0.1 });

  videos.forEach((v) => io.observe(v));
})();
