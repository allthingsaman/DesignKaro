// A real figure counting up (references/gsap/numbers.md). GSAP 3.15.1: core, ScrollTrigger.
// The final value is already in the HTML; the count only replays it, once, when it comes into view.
(() => {
  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    document.documentElement.classList.add("motion");
    gsap.utils.toArray("[data-count]").forEach((el) => {
      const end = Number(el.dataset.count);
      const decimals = Number(el.dataset.decimals || 0);
      const fmt = new Intl.NumberFormat(el.dataset.locale || undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
      const final = el.textContent;
      el.style.setProperty("--chars", String(final.length));       // the width of the final number
      const n = { v: 0 };
      el.textContent = fmt.format(0);
      gsap.to(n, {
        v: end, duration: 0.9, ease: "power2.out", snap: { v: 1 / 10 ** decimals },
        onUpdate: () => { el.textContent = fmt.format(n.v); },
        onComplete: () => { el.textContent = final; },              // exactly what the page said
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
      });
    });
    return () => {
      document.documentElement.classList.remove("motion");
      gsap.utils.toArray("[data-count]").forEach((el) => {
        el.textContent = new Intl.NumberFormat(el.dataset.locale || undefined, { minimumFractionDigits: Number(el.dataset.decimals || 0) }).format(Number(el.dataset.count));
      });
    };
  });
})();
