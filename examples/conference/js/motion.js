// Frame & Motion 2027 · all motion on the page, GSAP 3.15.1 (core, ScrollTrigger, SplitText).
// Runs only when GSAP has loaded and the visitor has not asked for reduced motion. Without it (no
// JavaScript, a blocked CDN, reduced motion) the page shows everything as written in the HTML.
(() => {
  const { gsap, ScrollTrigger, SplitText } = window;
  if (!gsap || !ScrollTrigger || !SplitText) return;

  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.defaults({ duration: 0.42, ease: "expo.out" });            // = --dur-3, --ease-out
  ScrollTrigger.config({ ignoreMobileResize: true });

  const root = document.documentElement;
  const mm = gsap.matchMedia();
  // The inline script in <head> holds the headline back while GSAP loads. If that took over 2 s the
  // headline is already on screen: then it stays put instead of being hidden and revealed again.
  let heroWaiting = root.classList.contains("motion-wait");
  const release = () => root.classList.remove("motion-wait");

  // 1. The hero headline rises line by line behind a mask, then the date and the billing settle in.
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    root.classList.add("motion");                                  // CSS hides things only under .motion
    if (heroWaiting && document.querySelector(".hero__title")) {
      heroWaiting = false;                                         // once per visit
      gsap.from("[data-hero-after]", { autoAlpha: 0, y: 12, duration: 0.6, stagger: 0.08, delay: 0.3 });
      SplitText.create(".hero__title", {
        type: "lines", mask: "lines", linesClass: "line", autoSplit: true,
        // 115, not 100: the masks reach below the line box so descenders are not cut (site.css).
        onSplit: (self) => {
          const reveal = gsap.from(self.lines, { yPercent: 115, duration: 0.64, stagger: 0.08, lazy: false });
          release();                                               // the lines are below their masks now
          return reveal;
        },
      });
    } else {
      release();
    }
    return () => root.classList.remove("motion");
  });
  if (!root.classList.contains("motion")) release();               // reduced motion: nothing to wait for

  // 2. The programme, the page's one scroll story (40rem and wider): the section pins, one session at
  //    a time fills the viewer, and a playhead steps along a time ruler to each session's start time.
  mm.add("(prefers-reduced-motion: no-preference) and (min-width: 40rem)", () => {
    const section = document.querySelector(".programme");
    if (!section) return;
    const pane = section.querySelector(".programme__pane");
    const days = gsap.utils.toArray(".day", section);
    const shots = gsap.utils.toArray(".shot", section);
    const names = days.map((d) => d.querySelector(".day__name"));
    section.classList.add("is-sequenced");

    // The ruler is drawn from the times in the list, so it can never disagree with them.
    const FROM = 10 * 60, TO = 18 * 60;
    const at = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return ((h * 60 + m - FROM) / (TO - FROM)) * 100; };
    const make = (tag, cls, text) => { const n = document.createElement(tag); n.className = cls; if (text) n.textContent = text; return n; };
    const ruler = make("div", "ruler");
    ruler.setAttribute("aria-hidden", "true");
    const scale = make("div", "ruler__scale"), hours = make("div", "ruler__track");
    scale.append(make("span", "ruler__day"), hours);
    for (let h = 10; h <= 18; h++) {
      const hour = make("span", "ruler__hour", String(h));
      hour.style.setProperty("--at", `${at(`${h}:00`)}%`);
      hours.append(hour);
    }
    ruler.append(scale);
    const marks = [], dayOf = [];
    days.forEach((day, d) => {
      const row = make("div", "ruler__row"), track = make("div", "ruler__track");
      row.append(make("span", "ruler__day", `Day ${d + 1}`), track);
      day.querySelectorAll(".shot__time").forEach((t) => {
        const mark = make("span", "ruler__mark");
        mark.style.setProperty("--at", `${at(t.textContent.trim())}%`);
        track.append(mark); marks.push(mark); dayOf.push(d);
      });
      ruler.append(row);
    });
    const playhead = make("div", "ruler__playhead");
    playhead.append(make("span", "ruler__head"));
    ruler.append(playhead);
    pane.append(ruler);

    // The playhead spans both days and only moves sideways, to the current session's start time.
    const xAt = (i) => (parseFloat(marks[i].style.getPropertyValue("--at")) / 100) * playhead.clientWidth;

    let current = -1;
    const show = (i) => {
      if (i === current) return;
      current = i;
      marks.forEach((m, k) => { m.classList.toggle("is-current", k === i); m.classList.toggle("is-done", k < i); });
    };

    // opacity, not autoAlpha: the hidden sessions stay readable to screen readers.
    gsap.set(shots.slice(1), { opacity: 0 });
    gsap.set(names.slice(1), { opacity: 0 });
    gsap.set(playhead.firstChild, { x: xAt(0) });
    show(0);

    const tl = gsap.timeline({
      defaults: { ease: "none", immediateRender: false },
      onUpdate: () => show(Math.min(shots.length - 1, Math.round(tl.time()))),
      scrollTrigger: {
        trigger: section, start: "top top",
        end: () => "+=" + innerHeight * shots.length,          // a screen per session: Page Down never skips one
        pin: true, scrub: 0.5, refreshPriority: 1, invalidateOnRefresh: true,
        snap: { snapTo: "labelsDirectional", inertia: false, duration: { min: 0.2, max: 0.5 }, ease: "power1.inOut" },
      },
    });
    tl.addLabel("s0", 0);
    for (let i = 1; i < shots.length; i++) {
      const t = i - 1;
      tl.fromTo(shots[i - 1], { opacity: 1, y: 0 }, { opacity: 0, y: -12, duration: 0.45 }, t)
        .fromTo(shots[i], { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45 }, t + 0.55)
        .fromTo(playhead.firstChild, { x: () => xAt(i - 1) }, { x: () => xAt(i), duration: 1 }, t);
      if (dayOf[i] !== dayOf[i - 1]) {
        tl.fromTo(names[dayOf[i - 1]], { opacity: 1 }, { opacity: 0, duration: 0.45 }, t)
          .fromTo(names[dayOf[i]], { opacity: 0 }, { opacity: 1, duration: 0.45 }, t + 0.55);
      }
      tl.addLabel(`s${i}`, i);
    }
    tl.to({}, { duration: 0.4 }).addLabel("end");                  // the last session holds, then a label at the very end:
                                                                    // without it, slow wheel notches past the last session snap back into it

    return () => { ruler.remove(); section.classList.remove("is-sequenced"); };
  });

  // 3. Section heads rise behind a mask once, when they come into view.
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    gsap.utils.toArray("[data-title-reveal]").forEach((heading) => {
      SplitText.create(heading, {
        type: "lines", mask: "lines", linesClass: "line", autoSplit: true,
        onSplit: (self) => gsap.from(self.lines, {
          yPercent: 115, duration: 0.64, stagger: 0.08,
          scrollTrigger: { trigger: heading, start: "top 85%", once: true },
        }),
      });
    });
  });

  document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
