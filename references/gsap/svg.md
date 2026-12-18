# SVG recipes

Plugins: core, ScrollTrigger, DrawSVGPlugin, MotionPathPlugin, MorphSVGPlugin (only the ones a page
uses). Lab: `examples/gsap-lab/svg.html`. Every drawing here is a real one (a diagram, a route, an icon),
never decoration. Colours come from CSS on classes (`.d-line { stroke: var(--text-3) }`), not from
`fill`/`stroke` attributes.

## A diagram or signature, drawn once

**For** a real diagram, a route on a map or a signature, the first time it comes into view. **Not for**
decorative squiggles, underlines on every heading, or anything that loops. **Budget:** the page's
section reveal; one drawing per page. A single line can use the CSS line in `motion.md` instead.

```js
const svg = document.querySelector(".diagram svg");
const parts = gsap.utils.toArray("[data-draw]", svg);              // in the order you would follow them
const tl = gsap.timeline({
  defaults: { duration: 0.32, ease: "power2.inOut" },
  scrollTrigger: { trigger: svg, start: "top 75%", once: true },
});
parts.forEach((part, i) => tl.from(part, { drawSVG: 0 }, i ? "<0.12" : 0));   // each starts 0.12 s after the last
tl.from(svg.querySelectorAll("text"), { opacity: 0, duration: 0.3, stagger: 0.05, ease: "none" }, 0.2);
```

- `drawSVG: 0` in a `from` draws from nothing to the stroke as written. It works on `path`, `line`,
  `polyline`, `rect`, `circle`, `ellipse`; the element needs a visible `stroke`. Several sub-paths in one
  `d` draw together (fine for a branch). Avoid `vector-effect: non-scaling-stroke` on drawn paths.
- About a second in all; overlap the parts rather than lengthen them.
- **Reduced motion / no JavaScript:** the whole drawing from the start (`stroke-dasharray` is only set
  by the script). **Access:** `<svg role="img" aria-labelledby="caption-id">` with a `<figcaption>` that
  says in words what the diagram shows.
- **Verified in the lab: yes.** Nothing drawn before it came into view; at 380 ms the first box was
  complete, the next two drawing and the last untouched; everything drawn and labelled by 1.6 s.

## An object on a real route (MotionPath)

**For** something that really travels: a delivery, a trail, a train line, a process with stops. The
visitor starts it, like a video, so it may run for a few seconds. **Not for** objects floating along
decorative curves, or anything that starts by itself and loops. **Budget:** a piece of content, not a
reveal; one per page.

```js
const line = map.querySelector(".route"), marker = map.querySelector(".marker");
const stops = gsap.utils.toArray(".stop", map);
// Where each stop sits along the line (0 to 1), read from the drawing itself.
const length = line.getTotalLength();
const at = stops.map((s) => {
  const x = +s.getAttribute("cx"), y = +s.getAttribute("cy");
  let best = 0, bestD = Infinity;
  for (let l = 0; l <= length; l++) { const p = line.getPointAtLength(l), d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < bestD) { bestD = d; best = l; } }
  return best / length;
});
const path = { path: line, align: line, alignOrigin: [0.5, 0.5], autoRotate: true };
gsap.set(marker, { motionPath: { ...path, start: 0, end: 0 } });
const journey = gsap.timeline({ paused: true, onComplete: () => setButton("again") });
for (let i = 1; i < stops.length; i++) {
  journey.to(marker, { motionPath: { ...path, start: at[i - 1], end: at[i] }, duration: 0.35 + (at[i] - at[i - 1]) * 3, ease: "power1.inOut" })
    .call(arrive, [i])                                             // light the stop, update "At Dadar"
    .to({}, { duration: 0.18 });                                   // a short stop
}
```

- One tween per stretch with `power1.inOut` makes it slow into each stop like a real vehicle;
  `autoRotate` turns it with the line. A play/pause button controls `journey` (see MorphSVG below).
- Name the route honestly in the caption: "selected stations in their real order, not to scale".
- **Phones:** keep the map readable (labels 12 px or more) in a frame that scrolls sideways
  (`overflow-x: auto`); the page itself must not.
- **Reduced motion / no JavaScript:** the line and every stop drawn; no marker (`.marker { display: none }`
  and `.motion .marker { display: inline }`), no button (rendered `hidden`).
- **Verified in the lab: yes.** The train waited at Churchgate, moved with stations lighting as it
  passed, turned on both 45° bends, stopped on Pause, resumed with Enter, ended exactly at Borivali with
  all seven stations lit, and "Run it again" started over.

## A route drawn by the scroll, with a count that keeps pace

**For** a real route or a process with stops that the visitor follows down the page (a trail, a
delivery, a line on a map), with a count that means something: kilometres, minutes, years. **Not for**
a decorative line snaking down the page, or a count with no real values behind it. **Budget:** the
site's one scroll story; it needs no pin.

```js
const line = map.querySelector(".route__drawn"), marker = map.querySelector(".marker");
const stops = gsap.utils.toArray(".stop", map);
const values = stops.map((s) => +s.dataset.km);                    // the real value at each stop
const at = /* each stop's place along the line, 0 to 1, read from the drawing as in the recipe above */;
// The value at any point of the line: exact at every stop, moving evenly between two stops.
const valueAt = (p) => {
  let i = 0;
  while (i < at.length - 2 && p > at[i + 1]) i++;
  return values[i] + (values[i + 1] - values[i]) * gsap.utils.clamp(0, 1, (p - at[i]) / (at[i + 1] - at[i]));
};
let shown = null;
const show = (p) => {
  const v = valueAt(p).toFixed(1);
  if (v === shown) return;                                         // touch the page only when it changes
  shown = v; count.textContent = v;
  stops.forEach((s, i) => s.classList.toggle("is-passed", at[i] <= p + 1e-6));
};
const path = { path: line, align: line, alignOrigin: [0.5, 0.5], autoRotate: true };
const tl = gsap.timeline({
  defaults: { ease: "none", duration: 1 },                          // "none": line, marker and count stay in step
  scrollTrigger: { trigger: map, start: "top 75%", end: "bottom 35%", scrub: 0.5 },
  onUpdate: () => show(tl.progress()),
});
tl.fromTo(line, { drawSVG: "0%" }, { drawSVG: "100%" }, 0)
  .fromTo(marker, { motionPath: { ...path, start: 0, end: 0 } }, { motionPath: { ...path, start: 0, end: 1 } }, 0);
show(0);
```

- **One timeline, `ease: "none"`, and the count read from its progress.** A count tweened on its own
  (its own duration, ease or trigger) drifts away from the line: it says 21 km while the line is still
  short of the stop marked 21. Scrolling back takes the line, the marker and the count back together.
- The values are real: from the owner or a cited source, and in the caption too. With no real values,
  count the stops instead (`Math.floor` of the stop numbers: "3 of 7 stations"); never invent
  distances. On a schematic map the count moves evenly between stops, so say "not to scale".
- Draw the line twice: a faint copy underneath shows the way ahead, the drawn one covers it.
- **Phones:** the same sideways frame as the MotionPath recipe; check that the drawing still fits the
  scroll between `start` and `end` (a taller frame needs a later `end`).
- **Reduced motion / no JavaScript:** the line drawn in full with every stop; no marker; the count
  rendered `hidden` (the total is in the caption). **Access:** the count is `aria-hidden` (it changes as
  you scroll); the caption says the route and its total in words.
- **Verified in the lab: yes.** Sampled at 34 points down the scroll and back up: the train's centre
  sat on the drawn end every time (0.00 px apart), and the count and the lit stations changed between
  the two samples either side of each station (station 2 sits at 16.5% of the line: 1 at 15.5%, 2 at
  20.5%); the whole line drew, 0 to 100%. Reduced motion: the full line, no train, no count.

## One icon changing state (MorphSVG)

**For** one icon with two states the visitor switches: play/pause, menu/close, sound on/off. **Not for**
logos melting into each other, blobs, or several icons morphing at once. **Budget:** a state change
(0.22 s).

```js
// Both states drawn as two shapes, so each shape has a partner (the play triangle in two halves).
const PLAY = ["M7 5 L12.5 8.5 L12.5 15.5 L7 19 Z", "M12.5 8.5 L18 12 L18 12 L12.5 15.5 Z"];
const PAUSE = ["M6 5 L10.5 5 L10.5 19 L6 19 Z", "M13.5 5 L18 5 L18 19 L13.5 19 Z"];
const [a, b] = button.querySelectorAll("path");
const setButton = (next) => {
  const shape = next === "pause" ? PAUSE : PLAY;
  gsap.to(a, { morphSVG: shape[0], duration: 0.22, ease: "power2.inOut", overwrite: true });
  gsap.to(b, { morphSVG: shape[1], duration: 0.22, ease: "power2.inOut", overwrite: true });
  label.textContent = next === "pause" ? "Pause" : next === "again" ? "Run it again" : "Run the train";
};
```

- Give each shape the same number of points in the same order (start top-left, go clockwise) and the
  morph is clean with no `shapeIndex` tuning. MorphSVG can morph unlike shapes, but the result is rarely
  as tidy.
- **Access:** the icon is `aria-hidden`; the button's visible words say what it will do (no
  `aria-pressed` needed when the words change).
- **Reduced motion:** swap the `d` attribute at once (or keep the button hidden, as the lab does, when
  what it controls only exists with motion).
- **Verified in the lab: yes.** Mid-morph at 110 ms, exactly the pause shape at 410 ms, back to exactly
  the play shape when the journey ended.
