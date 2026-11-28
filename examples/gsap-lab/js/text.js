// Text recipes (references/gsap/text.md). GSAP 3.15.1: core, ScrollTrigger, SplitText, ScrambleTextPlugin.
(() => {
  // dk-allow M8: the lab's one ScrambleText use, on a technical product's status label, never a headline
  const { gsap, ScrollTrigger, SplitText, ScrambleTextPlugin } = window;
  if (!gsap || !ScrollTrigger || !SplitText) return;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  if (ScrambleTextPlugin) gsap.registerPlugin(ScrambleTextPlugin);
  gsap.defaults({ duration: 0.42, ease: "expo.out" });

  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    document.documentElement.classList.add("motion");

    // 1. A statement, line by line, once, when it comes into view.
    gsap.utils.toArray("[data-lines]").forEach((el) => {
      SplitText.create(el, {
        type: "lines", mask: "lines", linesClass: "line", autoSplit: true,
        onSplit: (self) => gsap.from(self.lines, {
          yPercent: 115, duration: 0.7, stagger: 0.08,
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        }),
      });
    });

    // 2. A short line, word by word: half a second in all, whatever the number of words.
    gsap.utils.toArray("[data-words]").forEach((el) => {
      SplitText.create(el, {
        type: "words", mask: "words", wordsClass: "word",
        onSplit: (self) => gsap.from(self.words, {
          yPercent: 115, duration: 0.6, stagger: { amount: 0.4 },
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        }),
      });
    });

    // 3. One technical label: scrambles once and settles on its own text.
    const label = document.querySelector("[data-scramble]");
    if (label && ScrambleTextPlugin) {
      gsap.to(label, {
        duration: 0.9, ease: "none",
        scrambleText: { text: "{original}", chars: "0123456789abcdef", revealDelay: 0.3, speed: 0.5 },
        scrollTrigger: { trigger: label, start: "top 90%", once: true },
      });
    }

    return () => document.documentElement.classList.remove("motion");
  });

  document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
