// Layout recipes (references/gsap/layout.md). GSAP 3.15.1: core, Flip.
// The buttons and the dialog work for everyone with JavaScript; Flip animates only when the visitor
// has not asked for reduced motion (the flag is set inside gsap.matchMedia).
(() => {
  const { gsap, Flip } = window;
  const motionReady = !!(gsap && Flip);
  if (motionReady) {
    gsap.registerPlugin(Flip);
    gsap.defaults({ duration: 0.42, ease: "expo.out" });
  }
  let animate = false;
  if (motionReady) {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      animate = true;
      document.documentElement.classList.add("motion");
      return () => { animate = false; document.documentElement.classList.remove("motion"); };
    });
  }

  // ---------------------------------------------------------------- 1 + 2. filter, sort, grid ↔ list
  const list = document.querySelector(".looks");
  const controls = document.querySelector(".browser__controls");
  const count = document.querySelector(".browser__count");
  if (list && controls) {
    const items = [...list.querySelectorAll(".look")];
    const listed = items.slice();
    controls.hidden = false;
    const say = () => { const n = items.filter((i) => !i.hidden).length; count.textContent = `Showing ${n} of ${items.length} looks`; };
    say();
    const press = (group, button) => group.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
    const flipOpts = { duration: 0.42, ease: "power2.inOut" };

    // Filter and sort move whole cards (their size does not change); leaving cards fade out on top.
    const changeCards = (mutate) => {
      const state = animate ? Flip.getState(items) : null;
      mutate();
      if (state) {
        Flip.from(state, {
          ...flipOpts, absoluteOnLeave: true,
          onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.3, delay: 0.12, ease: "expo.out" }),
          onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.96, duration: 0.2, ease: "expo.in" }),
        });
      }
      say();
    };
    // Grid ↔ list changes the cards' shape, so Flip moves the pieces inside them instead: the words
    // keep their size (no stretched letters) and only the rule line scales.
    const changeView = (mutate) => {
      const pieces = (sel) => items.filter((i) => !i.hidden).map((i) => i.querySelector(sel));
      const words = animate ? Flip.getState([".look__name", ".look__feel", ".look__meta"].flatMap(pieces)) : null;
      const rules = animate ? Flip.getState(pieces(".look__rule")) : null;
      mutate();
      if (words) { Flip.from(words, flipOpts); Flip.from(rules, { ...flipOpts, scale: true }); }
    };

    controls.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b || b.getAttribute("aria-pressed") === "true") return;
      const group = b.closest(".segmented");
      press(group, b);
      if (b.dataset.filter) {
        changeCards(() => items.forEach((i) => { i.hidden = b.dataset.filter !== "all" && i.dataset.motion !== b.dataset.filter; }));
      } else if (b.dataset.sort) {
        const order = b.dataset.sort === "name"
          ? items.slice().sort((a, c) => a.querySelector(".look__name").textContent.localeCompare(c.querySelector(".look__name").textContent))
          : listed;
        changeCards(() => list.append(...order));
      } else if (b.dataset.view) {
        changeView(() => list.classList.toggle("is-list", b.dataset.view === "list"));
      }
    });
  }

  // ---------------------------------------------------------------- 3. a card that opens into a dialog
  const modes = document.querySelector(".modes");
  const template = document.getElementById("mode-dialog");
  if (modes && template && window.HTMLDialogElement) {
    document.documentElement.classList.add("js-modes");
    const dialog = template.content.firstElementChild.cloneNode(true);
    document.body.append(dialog);
    const dSurface = dialog.querySelector(".mode-dialog__surface");
    const dTitle = dialog.querySelector(".mode-dialog__title");
    const dBody = dialog.querySelector(".mode-dialog__body");
    const dClose = dialog.querySelector(".mode-dialog__close");
    let card = null, anim = null;
    // The card's surface and title, and the dialog's, share flip ids: Flip moves one into the other.
    const pair = (c) => {
      const surface = c.querySelector(".mode__surface"), title = c.querySelector(".mode__title");
      surface.dataset.flipId = dSurface.dataset.flipId = "mode-surface";
      title.dataset.flipId = dTitle.dataset.flipId = "mode-title";
      return [surface, title];
    };
    modes.querySelectorAll(".mode__open").forEach((b) => { b.hidden = false; });

    const open = (c) => {
      card = c;
      const [surface, title] = pair(c);
      dTitle.textContent = title.textContent;
      dBody.replaceChildren(...[...c.querySelector(".mode__more").children].map((n) => n.cloneNode(true)));
      const state = animate ? Flip.getState([surface, title]) : null;
      anim?.progress(1);
      dialog.showModal();                                          // focus goes to the Close button
      c.classList.add("is-lifted");
      if (state) {
        anim = gsap.timeline()
          .add(Flip.from(state, { targets: [dSurface, dTitle], duration: 0.5, ease: "power2.inOut", scale: true }))
          .from([...dBody.children, dClose], { opacity: 0, y: 8, duration: 0.3, stagger: 0.05, ease: "expo.out" }, "-=0.15");
      }
    };
    const close = () => {
      if (!card) return;
      const c = card;
      card = null;
      const [surface, title] = pair(c);
      const state = animate ? Flip.getState([dSurface, dTitle]) : null;   // mid-flight if still opening
      anim?.kill();
      dialog.close();
      c.classList.remove("is-lifted");
      if (state) {
        c.classList.add("is-landing");                              // above the other cards on the way back
        anim = Flip.from(state, {
          targets: [surface, title], duration: 0.42, ease: "power2.inOut", scale: true,
          onComplete: () => c.classList.remove("is-landing"),
        });
      }
      c.querySelector(".mode__open").focus();
    };

    modes.addEventListener("click", (e) => { const b = e.target.closest(".mode__open"); if (b) open(b.closest(".mode")); });
    dClose.addEventListener("click", close);
    dialog.addEventListener("cancel", (e) => { e.preventDefault(); close(); });   // Escape
    dialog.addEventListener("click", (e) => { if (e.target === dialog) close(); }); // the backdrop
  }
})();
