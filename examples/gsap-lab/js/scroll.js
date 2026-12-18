// Scroll recipes (references/gsap/scroll.md). GSAP 3.15.1: core, ScrollTrigger.
(() => {
  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ duration: 0.42, ease: "expo.out" });
  ScrollTrigger.config({ ignoreMobileResize: true });

  const root = document.documentElement;
  const mm = gsap.matchMedia();

  // One handler for both conditions, so a resize across 40rem rebuilds every trigger in page order.
  mm.add({ motion: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 40rem)" }, (ctx) => {
    const { motion, wide } = ctx.conditions;
    if (!motion) return;
    root.classList.add("motion");
    const cleanup = [() => root.classList.remove("motion")];

    // Snapping for a pinned sequence, measured with real wheel and keyboard input: labelsDirectional
    // (plain "labels" sends a slow scroller back), no inertia (it overshoots), one screen per step.
    const snap = { snapTo: "labelsDirectional", inertia: false, duration: { min: 0.2, max: 0.5 }, ease: "power1.inOut" };

    if (wide) {
      // 1. Pinned chapter: the steps light up in turn and stay lit.
      const chapter = document.querySelector(".chapter");
      const steps = gsap.utils.toArray(".chapter__step", chapter);
      chapter.classList.add("is-pinned");
      cleanup.push(() => chapter.classList.remove("is-pinned"));
      const tl = gsap.timeline({
        defaults: { ease: "none", duration: 1 },
        scrollTrigger: {
          trigger: chapter, start: "top top", end: () => "+=" + innerHeight * steps.length,
          pin: true, scrub: 0.5, snap, refreshPriority: 1, invalidateOnRefresh: true,
        },
      });
      tl.addLabel("s0", 0).fromTo(".chapter__fill", { scaleY: 0 }, { scaleY: 1, duration: steps.length - 1 }, 0);
      // Each step arrives in turn and stays. Hidden, not dimmed: text at a quarter opacity measured
      // 1.7:1 against the page, unreadable for anyone with low vision.
      steps.forEach((step, i) => {
        if (i) tl.fromTo(step, { opacity: 0, y: 12 }, { opacity: 1, y: 0 }, i - 1).addLabel("s" + i, i);
      });
      // A short hold on the last step, and a label at the very end: without it, a single wheel notch
      // past the last step snaps back to it and the visitor cannot leave the section slowly.
      tl.to({}, { duration: 0.5 }).addLabel("end");

      // 2. One-at-a-time viewer: each panel replaces the last (opacity, never autoAlpha).
      const viewer = document.querySelector(".viewer");
      const panels = gsap.utils.toArray(".viewer__panel", viewer);
      const marks = gsap.utils.toArray(".viewer__index li", viewer);
      viewer.classList.add("is-sequenced");
      cleanup.push(() => viewer.classList.remove("is-sequenced"));
      gsap.set(panels.slice(1), { opacity: 0 });
      let shown = -1;
      const mark = (i) => { if (i !== shown) { shown = i; marks.forEach((m, k) => m.classList.toggle("is-current", k === i)); } };
      mark(0);
      const tl2 = gsap.timeline({
        defaults: { ease: "none", immediateRender: false },
        onUpdate: () => mark(Math.min(panels.length - 1, Math.round(tl2.time()))),
        scrollTrigger: {
          trigger: viewer, start: "top top", end: () => "+=" + innerHeight * panels.length,
          // dk-allow M14: this lab pins three sections so each recipe can be tested; a real site pins one
          pin: true, scrub: 0.5, snap, refreshPriority: 1, invalidateOnRefresh: true,
        },
      });
      tl2.addLabel("s0", 0);
      for (let i = 1; i < panels.length; i++) {
        tl2.fromTo(panels[i - 1], { opacity: 1, y: 0 }, { opacity: 0, y: -12, duration: 0.45 }, i - 1)
          .fromTo(panels[i], { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45 }, i - 0.45)
          .addLabel("s" + i, i);
      }
      tl2.to({}, { duration: 0.5 }).addLabel("end");

      // 3. Horizontal strip: the track moves sideways while the section is pinned. ease "none" is
      //    required, so the steps line up with the scroll position.
      const strip = document.querySelector(".strip");
      const viewport = strip.querySelector(".strip__viewport");
      const track = strip.querySelector(".strip__track");
      strip.classList.add("is-horizontal");
      cleanup.push(() => strip.classList.remove("is-horizontal"));
      const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
      const move = gsap.to(track, {
        x: () => -distance(), ease: "none",
        scrollTrigger: {
          trigger: strip, start: "top top", end: () => "+=" + distance(),
          pin: true, scrub: 0.5, refreshPriority: 1, invalidateOnRefresh: true,
        },
      });
      const stripSteps = gsap.utils.toArray(".strip__panel", track);
      if (new URLSearchParams(location.search).has("focus")) {
        // Variant (scroll.html?focus): a focus line. The step nearest the line is at full strength, the
        // others dim with their distance from it, and the counter names the step on the line.
        const FOCUS = 0.5;                                // the line, as a share of the viewport's width
        const now = strip.querySelector(".strip__now");
        let mid = [], current = -1;
        const measure = () => {                           // step centres from the track's left edge, at x = 0
          const x = gsap.getProperty(track, "x"), left = viewport.getBoundingClientRect().left;
          mid = stripSteps.map((s) => { const r = s.getBoundingClientRect(); return r.left + r.width / 2 - left - x; });
        };
        const focus = () => {
          const x = gsap.getProperty(track, "x"), w = viewport.clientWidth, line = w * FOCUS;
          let best = 0;
          stripSteps.forEach((s, i) => {
            const d = Math.abs(mid[i] + x - line);
            s.style.setProperty("--dim", Math.min(1, d / (w * 0.6)).toFixed(3));
            if (d < Math.abs(mid[best] + x - line)) best = i;
          });
          if (best !== current) { current = best; now.textContent = `Step ${best + 1} of ${stripSteps.length}`; }
        };
        const onRefresh = () => { measure(); focus(); };
        strip.classList.add("has-focus");
        measure(); focus();
        move.eventCallback("onUpdate", focus);
        ScrollTrigger.addEventListener("refresh", onRefresh);
        cleanup.push(() => {
          ScrollTrigger.removeEventListener("refresh", onRefresh);
          strip.classList.remove("has-focus");
          stripSteps.forEach((s) => s.style.removeProperty("--dim"));
        });
      } else {
        // Each step fades in as it reaches the middle (containerAnimation: positions along the track).
        stripSteps.forEach((panel) => {
          gsap.fromTo(panel.querySelector(".strip__body"), { opacity: 0 }, {
            opacity: 1, ease: "none",
            scrollTrigger: { trigger: panel, containerAnimation: move, start: "left 85%", end: "left 45%", scrub: true },
          });
        });
      }
      // Keyboard: a link inside a step that is off to the side brings its step into view.
      const onFocus = (e) => {
        const panel = e.target.closest(".strip__panel");
        const st = move.scrollTrigger;
        if (!panel || !st || !distance()) return;
        const progress = gsap.utils.clamp(0, 1, (panel.offsetLeft - viewport.clientWidth / 2 + panel.offsetWidth / 2) / distance());
        window.scrollTo({ top: st.start + progress * (st.end - st.start), behavior: "instant" });
        move.scrollTrigger.update();
        move.progress(progress);                          // jump there at once, without waiting for the scrub
      };
      track.addEventListener("focusin", onFocus);
      cleanup.push(() => track.removeEventListener("focusin", onFocus));
    }

    // 4. Batch reveals: the cards that arrive together rise together, once.
    const cards = gsap.utils.toArray(".looks-grid > li");
    gsap.set(cards, { opacity: 0, y: 16 });
    ScrollTrigger.batch(cards, {
      start: "top 90%", once: true,
      onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.6, stagger: 0.06, overwrite: true }),
    });

    // 5. Scrubbed progress line for the whole page, refreshed last (after the pins have added their space).
    gsap.fromTo(".progress", { scaleX: 0 }, {
      scaleX: 1, ease: "none",
      scrollTrigger: { start: 0, end: "max", scrub: 0.3, refreshPriority: -1 },
    });

    return () => cleanup.forEach((f) => f());
  });

  document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
