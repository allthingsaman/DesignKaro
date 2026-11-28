// Interaction recipes (references/gsap/interaction.md). GSAP 3.15.1: core, Draggable, InertiaPlugin.
(() => {
  const { gsap, Draggable, InertiaPlugin } = window;
  const hasGsap = !!(gsap && Draggable);
  if (hasGsap) {
    gsap.registerPlugin(Draggable);
    if (InertiaPlugin) gsap.registerPlugin(InertiaPlugin);
    gsap.defaults({ duration: 0.42, ease: "expo.out" });
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      document.documentElement.classList.add("motion");
      return () => document.documentElement.classList.remove("motion");
    });
  }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  // ---------------------------------------------------------------- 1. carousel
  const carousel = document.querySelector(".carousel");
  if (carousel) {
    const viewport = carousel.querySelector(".carousel__viewport");
    const track = carousel.querySelector(".carousel__track");
    const cards = [...track.querySelectorAll(".carousel__card")];
    const buttons = carousel.querySelector(".carousel__buttons");
    const [prev, next] = buttons.querySelectorAll("button");
    let drag = null;                                              // set while Draggable owns the row

    // The x of each card's left edge, clamped so the last stop shows the end of the row.
    const maxX = () => Math.min(0, viewport.clientWidth - track.scrollWidth);
    const stops = () => [...new Set(cards.map((c) => Math.round(Math.max(maxX(), -c.offsetLeft))))];
    // The card in place now, or the one a button or key is already moving to (so quick presses add up).
    let heading = null;
    const index = () => {
      if (heading !== null) return heading;
      const s = stops(), at = drag ? gsap.getProperty(track, "x") : -viewport.scrollLeft;
      return s.reduce((best, v, i) => (Math.abs(v - at) < Math.abs(s[best] - at) ? i : best), 0);
    };
    const update = () => { const s = stops(), i = index(); prev.disabled = i === 0; next.disabled = i === s.length - 1; };
    const go = (i) => {
      const s = stops();
      i = gsap ? gsap.utils.clamp(0, s.length - 1, i) : Math.max(0, Math.min(s.length - 1, i));
      if (drag) {
        heading = i;
        gsap.to(track, { x: s[i], duration: 0.42, ease: "expo.out", overwrite: true, onUpdate: () => drag.update(), onComplete: () => { heading = null; update(); } });
        prev.disabled = i === 0; next.disabled = i === s.length - 1;
      } else viewport.scrollTo({ left: -s[i], behavior: reduce.matches ? "instant" : "smooth" });
    };
    buttons.hidden = false;
    buttons.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) go(index() + Number(b.dataset.dir)); });
    viewport.addEventListener("keydown", (e) => {
      const to = { ArrowRight: index() + 1, ArrowLeft: index() - 1, Home: 0, End: stops().length - 1 }[e.key];
      if (to === undefined || e.altKey || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      go(to);
    });
    viewport.addEventListener("scroll", update, { passive: true });
    update();

    // A mouse and motion allowed: Draggable with Inertia, snapping to the cards.
    if (hasGsap && InertiaPlugin) {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)", () => {
        viewport.scrollLeft = 0;
        viewport.classList.add("is-draggable");
        [drag] = Draggable.create(track, {
          type: "x", inertia: true, edgeResistance: 0.85, bounds: { minX: maxX(), maxX: 0 },
          snap: { x: (x) => gsap.utils.snap(stops(), x) },
          onPress: () => { heading = null; gsap.killTweensOf(track); },
          onDragEnd: update, onThrowComplete: update,
        });
        const onResize = () => { drag.applyBounds({ minX: maxX(), maxX: 0 }); gsap.set(track, { x: gsap.utils.snap(stops(), gsap.getProperty(track, "x")) }); drag.update(); update(); };
        addEventListener("resize", onResize);
        return () => {
          removeEventListener("resize", onResize);
          drag.kill(); drag = null;
          gsap.set(track, { clearProps: "transform" });
          viewport.classList.remove("is-draggable");
          update();
        };
      });
    }
  }

  // ---------------------------------------------------------------- 2. before and after
  // The range input is the control (keyboard, screen readers, and it works without GSAP);
  // Draggable gives the divider a handle to grab, and the two are kept in step.
  const compare = document.querySelector(".compare");
  if (compare) {
    const range = compare.querySelector(".compare__range");
    const handle = compare.querySelector(".compare__handle");
    const picture = compare.querySelector(".compare__side");
    compare.classList.add("is-compare");
    range.hidden = false;
    handle.hidden = false;
    let dragger = null;
    const width = () => picture.offsetWidth;
    const show = (pct) => {
      compare.style.setProperty("--pos", pct + "%");
      compare.style.setProperty("--picture-h", picture.offsetHeight + "px");
      if (gsap) gsap.set(handle, { x: (pct / 100) * width() }); else handle.style.transform = `translateX(${(pct / 100) * width()}px)`;
      dragger?.update();
    };
    range.addEventListener("input", () => show(Number(range.value)));
    addEventListener("resize", () => show(Number(range.value)));
    if (hasGsap) {
      [dragger] = Draggable.create(handle, {
        type: "x", bounds: { minX: 0, maxX: width() },
        onPress() { this.applyBounds({ minX: 0, maxX: width() }); },
        onDrag() {
          range.value = String(Math.round((this.x / width()) * 100));
          compare.style.setProperty("--pos", (this.x / width()) * 100 + "%");
        },
        onRelease() { range.focus({ preventScroll: true }); },  // keyboard users can carry on from here
      });
    }
    show(Number(range.value));
  }

  // ---------------------------------------------------------------- 3. one magnetic button
  const magnet = document.querySelector(".magnetic");
  if (magnet && hasGsap) {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)", () => {
      const xTo = gsap.quickTo(magnet, "x", { duration: 0.4, ease: "power3.out" });
      const yTo = gsap.quickTo(magnet, "y", { duration: 0.4, ease: "power3.out" });
      const lean = (e) => {
        const r = magnet.getBoundingClientRect();
        xTo(gsap.utils.clamp(-6, 6, (e.clientX - r.left - r.width / 2) * 0.2));
        yTo(gsap.utils.clamp(-6, 6, (e.clientY - r.top - r.height / 2) * 0.2));
      };
      const settle = () => { xTo(0); yTo(0); };
      // dk-allow M12: the page's one magnetic button, at most 6px, mouse only; nothing follows the cursor
      magnet.addEventListener("pointermove", lean);
      magnet.addEventListener("pointerleave", settle);
      return () => { magnet.removeEventListener("pointermove", lean); magnet.removeEventListener("pointerleave", settle); gsap.set(magnet, { clearProps: "transform" }); };
    });
  }
})();
