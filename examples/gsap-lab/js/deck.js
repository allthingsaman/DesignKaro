// Observer slides (references/gsap/interaction.md). GSAP 3.15.1: core, Observer.
// Only for content that truly is slides. Without the script or with reduced motion: a plain page.
(() => {
  const { gsap, Observer } = window;
  if (!gsap || !Observer) return;
  gsap.registerPlugin(Observer);
  gsap.defaults({ duration: 0.42, ease: "expo.out" });

  const root = document.documentElement;
  const slides = gsap.utils.toArray(".slide");
  const bar = document.querySelector(".deck-bar");
  const [prevBtn, nextBtn] = bar.querySelectorAll(".deck-bar__btn");
  const now = bar.querySelector(".deck-bar__now");
  const status = document.querySelector(".deck-status");
  bar.querySelector(".deck-bar__total").textContent = String(slides.length);
  let asPage = false;                                           // the visitor chose "Show as one page"

  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    if (asPage) return;
    root.classList.add("motion", "is-deck");
    bar.hidden = false;
    let index = 0, busy = false;
    gsap.set(slides, { autoAlpha: 0 });                          // hidden slides: out of reach for everyone
    gsap.set(slides[0], { autoAlpha: 1 });

    const show = (i) => {
      now.textContent = String(i + 1);
      prevBtn.disabled = i === 0;
      nextBtn.disabled = i === slides.length - 1;
      status.textContent = `Slide ${i + 1} of ${slides.length}: ${slides[i].querySelector("h1, h2").textContent}`;
    };
    const go = (i) => {
      if (busy || i < 0 || i >= slides.length || i === index) return;
      busy = true;
      const dir = i > index ? 1 : -1, from = slides[index], to = slides[i];
      index = i;
      show(i);
      gsap.timeline({ onComplete: () => { busy = false; } })
        .to(from, { autoAlpha: 0, y: -24 * dir, duration: 0.24, ease: "power2.in" })
        .fromTo(to, { autoAlpha: 0, y: 24 * dir }, { autoAlpha: 1, y: 0, duration: 0.42, ease: "expo.out" }, 0.12);
    };
    show(0);

    // Wheel, touch and pointer drags all become "next" or "previous". wheelSpeed -1 makes a wheel turn
    // downwards (and a swipe upwards) mean "next", like scrolling. One move per gesture: a trackpad's
    // glide keeps sending wheel events for a second or more, so the next move waits until the input
    // has been still for 0.2 s (onStop).
    let ready = true;
    const step = (d) => { if (ready) { ready = false; go(index + d); } };
    const observer = Observer.create({
      target: window, type: "wheel,touch,pointer", wheelSpeed: -1, tolerance: 10, preventDefault: true,
      onUp: () => step(1), onDown: () => step(-1),
      onStop: () => { ready = true; }, onStopDelay: 0.2,
      ignore: ".deck-bar, .deck-header",
    });
    const keys = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const onControl = e.target.closest && e.target.closest("a, button, input, textarea, select");
      const k = e.key;
      let to = null;
      if (k === "ArrowDown" || k === "PageDown" || (k === " " && !e.shiftKey && !onControl)) to = index + 1;
      else if (k === "ArrowUp" || k === "PageUp" || (k === " " && e.shiftKey && !onControl)) to = index - 1;
      else if (k === "Home") to = 0;
      else if (k === "End") to = slides.length - 1;
      if (to === null) return;
      e.preventDefault();
      go(to);
    };
    const buttons = (e) => { const b = e.target.closest("[data-go]"); if (b) go(index + Number(b.dataset.go)); };
    const page = () => { asPage = true; mm.revert(); slides[index].scrollIntoView(); slides[index].querySelector("h1, h2").focus?.(); };
    addEventListener("keydown", keys);
    bar.addEventListener("click", buttons);
    bar.querySelector(".deck-bar__page").addEventListener("click", page);

    return () => {
      observer.kill();
      removeEventListener("keydown", keys);
      bar.removeEventListener("click", buttons);
      bar.querySelector(".deck-bar__page").removeEventListener("click", page);
      root.classList.remove("motion", "is-deck");
      bar.hidden = true;
      status.textContent = "";
    };
  });
})();
