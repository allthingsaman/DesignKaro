// SVG recipes (references/gsap/svg.md). GSAP 3.15.1: core, ScrollTrigger, DrawSVGPlugin,
// MotionPathPlugin, MorphSVGPlugin.
(() => {
  const { gsap, ScrollTrigger, DrawSVGPlugin, MotionPathPlugin, MorphSVGPlugin } = window;
  if (!gsap || !ScrollTrigger || !DrawSVGPlugin || !MotionPathPlugin || !MorphSVGPlugin) return;
  gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, MotionPathPlugin, MorphSVGPlugin);
  gsap.defaults({ duration: 0.42, ease: "expo.out" });

  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    document.documentElement.classList.add("motion");

    // 1. The diagram draws itself once, in the order you would read it; each label arrives with its box.
    const diagram = document.querySelector(".diagram svg");
    if (diagram) {
      const parts = gsap.utils.toArray("[data-draw]", diagram);
      const tl = gsap.timeline({
        defaults: { duration: 0.32, ease: "power2.inOut" },
        scrollTrigger: { trigger: diagram, start: "top 75%", once: true },
      });
      parts.forEach((part, i) => tl.from(part, { drawSVG: 0 }, i ? "<0.12" : 0));
      tl.from(diagram.querySelectorAll("text"), { opacity: 0, duration: 0.3, stagger: 0.05, ease: "none" }, 0.2);
    }

    // 2. The train: one tween per stretch between stations, each easing in and out like a train.
    const map = document.querySelector(".journey__map");
    const button = document.querySelector(".journey__play");
    if (map && button) {
      const line = map.querySelector(".j-line");
      const train = map.querySelector(".j-train");
      const stations = gsap.utils.toArray(".j-station", map);
      const label = button.querySelector(".journey__label");
      const now = document.querySelector(".journey__now");
      const nowName = now.querySelector(".journey__station");

      // Where each station sits along the line (0 to 1), read from the drawing itself.
      const length = line.getTotalLength();
      const at = stations.map((s) => {
        const c = s.querySelector("circle"), x = +c.getAttribute("cx"), y = +c.getAttribute("cy");
        let best = 0, bestD = Infinity;
        for (let l = 0; l <= length; l += 1) {
          const p = line.getPointAtLength(l), d = (p.x - x) ** 2 + (p.y - y) ** 2;
          if (d < bestD) { bestD = d; best = l; }
        }
        return best / length;
      });

      const arrive = (i) => {
        stations.forEach((s, k) => s.classList.toggle("is-passed", k <= i));
        nowName.textContent = stations[i].querySelector("text").textContent;
      };
      const path = { path: line, align: line, alignOrigin: [0.5, 0.5], autoRotate: true };
      gsap.set(train, { motionPath: { ...path, start: 0, end: 0 } });
      arrive(0);
      const journey = gsap.timeline({ paused: true, onComplete: () => setIcon("again") });
      for (let i = 1; i < stations.length; i++) {
        journey.to(train, {
          motionPath: { ...path, start: at[i - 1], end: at[i] },
          duration: 0.35 + (at[i] - at[i - 1]) * 3, ease: "power1.inOut",
        }).call(arrive, [i]).to({}, { duration: 0.18 });               // a short stop at each station
      }

      // 3. One icon, two states: play ↔ pause. Both icons are drawn as two shapes, so each shape
      //    has a partner to turn into.
      const PLAY = ["M7 5 L12.5 8.5 L12.5 15.5 L7 19 Z", "M12.5 8.5 L18 12 L18 12 L12.5 15.5 Z"];
      const PAUSE = ["M6 5 L10.5 5 L10.5 19 L6 19 Z", "M13.5 5 L18 5 L18 19 L13.5 19 Z"];
      const [a, b] = button.querySelectorAll("path");
      let state = "play";
      const setIcon = (next) => {
        const shape = next === "pause" ? PAUSE : PLAY;
        gsap.to(a, { morphSVG: shape[0], duration: 0.22, ease: "power2.inOut", overwrite: true });
        gsap.to(b, { morphSVG: shape[1], duration: 0.22, ease: "power2.inOut", overwrite: true });
        label.textContent = next === "pause" ? "Pause" : next === "again" ? "Run it again" : "Run the train";
        state = next;
      };
      const onClick = () => {
        if (state === "pause") { journey.pause(); setIcon("play"); return; }
        if (state === "again") { journey.restart(); arrive(0); } else journey.play();
        setIcon("pause");
      };
      button.hidden = false;
      now.hidden = false;
      button.addEventListener("click", onClick);
      return () => {
        button.removeEventListener("click", onClick);
        button.hidden = true; now.hidden = true;
        stations.forEach((s) => s.classList.remove("is-passed"));
        document.documentElement.classList.remove("motion");
      };
    }
    return () => document.documentElement.classList.remove("motion");
  });
})();
