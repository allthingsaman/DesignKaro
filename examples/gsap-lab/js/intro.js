// Page intros · the flash-free hero (references/gsap/intros.md). GSAP 3.15.1: core, SplitText.
(() => {
  const root = document.documentElement;
  const release = () => root.classList.remove("motion-wait");
  const { gsap, SplitText } = window;
  if (!gsap || !SplitText) { release(); return; }          // a blocked CDN: show the headline now

  gsap.registerPlugin(SplitText);
  gsap.defaults({ duration: 0.42, ease: "expo.out" });     // = --dur-3, --ease-out

  // If the 2 s hold already let go, the headline is on screen: leave it there, never replay it.
  let intro = root.classList.contains("motion-wait");

  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    root.classList.add("motion");
    if (intro) {
      intro = false;                                         // once per visit, even if the setting flips
      gsap.from("[data-hero-after]", { autoAlpha: 0, y: 12, duration: 0.6, stagger: 0.08, delay: 0.35 });
      SplitText.create(".hero__title", {
        type: "lines", mask: "lines", linesClass: "line", autoSplit: true,
        onSplit: (self) => {
          // 115, not 100: the masks reach below the line box so descenders are not cut (lab.css).
          const rise = gsap.from(self.lines, { yPercent: 115, duration: 0.7, stagger: 0.08, lazy: false });
          release();                                         // the lines sit below their masks now
          return rise;                                       // re-synced when fonts load or the width changes
        },
      });
    } else {
      release();
    }
    return () => root.classList.remove("motion");
  });
  if (!root.classList.contains("motion")) release();        // reduced motion: nothing to wait for
})();
