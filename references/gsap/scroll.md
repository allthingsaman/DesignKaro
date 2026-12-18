# Scroll recipes

Plugins: core, ScrollTrigger. Lab: `examples/gsap-lab/scroll.html` (it pins three sections only so
each can be tested; a real site pins one, and `dk check` M14 warns on a second). Measured with real
wheel and keyboard input in headless Chrome.

**One handler, page order.** Put every trigger of a page in one `gsap.matchMedia()` handler with named
conditions, so a resize across a breakpoint rebuilds all of them, top to bottom:

```js
mm.add({ motion: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 40rem)" }, (ctx) => {
  const { motion, wide } = ctx.conditions;
  if (!motion) return;
  document.documentElement.classList.add("motion");
  if (wide) { /* pinned and horizontal sections, in page order */ }
  /* batch reveals, progress line */
  return () => document.documentElement.classList.remove("motion");
});
```

Give pins `refreshPriority: 1` (higher refreshes first) and a page-wide progress line `refreshPriority: -1`,
so the triggers after a pin are measured with its space added. Never `scroll-behavior: smooth` or
`content-visibility: auto` on a page with ScrollTrigger.

The snap settings every pinned sequence uses (measured: `"labels"` sends a slow scroller back, snap
inertia overshoots, less than one screen per step is shorter than Page Down):

```js
const snap = { snapTo: "labelsDirectional", inertia: false, duration: { min: 0.2, max: 0.5 }, ease: "power1.inOut" };
```

## Pinned chapter

**For** a real sequence of 3 to 6 steps that build on each other (a process, how something works).
**Not for** content that is not a sequence, or phones (under 40rem the steps stack). **Budget:** the
site's one scroll story.

```js
const chapter = document.querySelector(".chapter");
const steps = gsap.utils.toArray(".chapter__step", chapter);
chapter.classList.add("is-pinned");                          // CSS: min-height 100svh, content centred
const tl = gsap.timeline({
  defaults: { ease: "none", duration: 1 },
  scrollTrigger: {
    trigger: chapter, start: "top top", end: () => "+=" + innerHeight * steps.length,   // a screen per step
    pin: true, scrub: 0.5, snap, refreshPriority: 1, invalidateOnRefresh: true,
  },
});
tl.addLabel("s0", 0);
steps.forEach((step, i) => { if (i) tl.fromTo(step, { opacity: 0, y: 12 }, { opacity: 1, y: 0 }, i - 1).addLabel("s" + i, i); });
tl.to({}, { duration: 0.5 }).addLabel("end");                // hold the last step, then a label at the very end
```
```css
.chapter.is-pinned { min-height: 100svh; display: grid; grid-template-columns: minmax(0, 1fr); align-content: center; }
```

- **Labels sit where a step is fully shown** (step 0 is there from the start). A label at the start of
  each step's tween would snap to a moment where that step has not arrived yet.
- **Hide the coming steps, do not dim them.** Each step arrives in turn and stays. Text dimmed to a
  quarter opacity measured 1.7:1 against the page (`dk shots` R3): unreadable for anyone with low vision.
- **The `end` label is required.** Without it, a single wheel notch past the last step snaps back to
  it, again and again: measured, seven slow notches never left the section. With it, the next notch
  snaps to the end and the one after scrolls on.
- Animate the steps, never the pinned element. Put the ScrollTrigger on the timeline, never on tweens
  inside it. Give a way past: a "Skip past the chapter" link at its head.
- **The hand-over at the end:** when the pin lets go, the next section scrolls in under it. Give the
  pinned section the next section's background, or a block of that colour below its last step, so no
  hard line or band of a third colour crosses the screen. The `dk shots` stage pictures show the pin's
  last moments.
- **React:** the same code in `useGSAP(() => {…}, { scope: chapterRef })`; the class added in the code
  is removed by returning a cleanup function.
- **Reduced motion / phones / no JavaScript:** a plain list of steps, all shown, nothing pinned.
- **Access:** the coming steps are only transparent, so screen readers read all of them in order;
  keyboard scrolling (Page Down, Space, arrows) moves one step at a time.
- **Verified in the lab: yes.** 4 steps, 3,600 px of scroll at a 900 px window. Page Down, Space and
  Arrow Down each showed exactly one more step; one wheel notch = one step; Page Up walked back; a fast
  fling of 12 notches landed exactly on a step; the 4th Page Down and the 5th slow notch left the section.

## One-at-a-time viewer

**For** a few items that each need the whole stage (levels, plans, chapters of a story), each replacing
the last. **Not for** items people want to compare side by side (use a table). **Budget:** the site's one
scroll story (instead of the chapter, not as well as it).

```js
const viewer = document.querySelector(".viewer");
const panels = gsap.utils.toArray(".viewer__panel", viewer);
const marks = gsap.utils.toArray(".viewer__index li", viewer);    // an aria-hidden index of the panels
viewer.classList.add("is-sequenced");                        // CSS: panels share one grid cell
gsap.set(panels.slice(1), { opacity: 0 });                    // opacity, never autoAlpha (see below)
const tl = gsap.timeline({
  defaults: { ease: "none", immediateRender: false },          // several tweens per panel: no early renders
  onUpdate: () => marks.forEach((m, k) => m.classList.toggle("is-current", k === Math.round(tl.time()))),
  scrollTrigger: {
    trigger: viewer, start: "top top", end: () => "+=" + innerHeight * panels.length,
    pin: true, scrub: 0.5, snap, refreshPriority: 1, invalidateOnRefresh: true,
  },
});
tl.addLabel("s0", 0);
for (let i = 1; i < panels.length; i++) {
  tl.fromTo(panels[i - 1], { opacity: 1, y: 0 }, { opacity: 0, y: -12, duration: 0.45 }, i - 1)
    .fromTo(panels[i], { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45 }, i - 0.45)
    .addLabel("s" + i, i);
}
tl.to({}, { duration: 0.5 }).addLabel("end");
```
```css
.viewer.is-sequenced .viewer__panel { grid-area: 1 / 1; }
```

- `autoAlpha: 0` would set `visibility: hidden` and hide the other panels from screen readers; with
  `opacity` all of them stay readable in order. Panels stacked in one cell: keep links out of them, or
  give hidden ones `pointer-events: none`.
- **Reduced motion / phones / no JavaScript:** the panels one under another.
- **Verified in the lab: yes.** Exactly one panel fully shown per Page Down (100 · 010 · 001), the index
  followed, the section let go after the last; hidden panels kept `visibility: visible`.

## Horizontal section

**For** content that truly runs sideways: a sequence of steps, a timeline, a film strip, a panorama.
**Never** for three cards (`ai-tells.md`: horizontal galleries pinned for three cards). **Budget:** the
site's one scroll story.

```html
<section class="strip" aria-labelledby="strip-title">
  <div class="container strip__head">
    <h2 id="strip-title">…</h2>
    <a class="strip__skip" href="#next-section-title">Skip the seven steps</a>
  </div>
  <div class="strip__viewport"><ol class="strip__track" role="list"><li class="strip__panel">…</li></ol></div>
</section>
```
```js
const strip = document.querySelector(".strip");
const viewport = strip.querySelector(".strip__viewport"), track = strip.querySelector(".strip__track");
strip.classList.add("is-horizontal");
const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
const move = gsap.to(track, {
  x: () => -distance(), ease: "none",                          // "none" is required: scroll and track stay in step
  scrollTrigger: { trigger: strip, start: "top top", end: () => "+=" + distance(), pin: true, scrub: 0.5,
    refreshPriority: 1, invalidateOnRefresh: true },
});
// Things inside the track trigger along it, with containerAnimation (no pin or snap on these).
gsap.utils.toArray(".strip__panel", track).forEach((panel) => {
  gsap.fromTo(panel.firstElementChild, { opacity: 0 }, { opacity: 1, ease: "none",   // fades in towards the middle
    scrollTrigger: { trigger: panel, containerAnimation: move, start: "left 85%", end: "left 45%", scrub: true } });
});
// Keyboard: a link in a step that is off to the side brings its step into view.
track.addEventListener("focusin", (e) => {
  const panel = e.target.closest(".strip__panel"), st = move.scrollTrigger;
  if (!panel || !distance()) return;
  const p = gsap.utils.clamp(0, 1, (panel.offsetLeft - viewport.clientWidth / 2 + panel.offsetWidth / 2) / distance());
  window.scrollTo({ top: st.start + p * (st.end - st.start), behavior: "instant" });
  move.progress(p);
});
```
```css
.strip__viewport { overflow: clip; }
.strip__track { display: grid; gap: var(--space-l); grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr)); }   /* stacked */
.strip.is-horizontal { min-height: 100svh; display: grid; grid-template-columns: minmax(0, 1fr); align-content: center; }
.strip.is-horizontal .strip__track { display: flex; width: max-content; padding-inline: max(var(--gutter), (100% - var(--container)) / 2); }
```

- **`grid-template-columns: minmax(0, 1fr)` on the pinned section is required**: without it the one
  column grows to the track's full width, the heading drifts right and the skip link falls off screen
  (measured). Never `100vw` for the track's padding; `%` of the viewport works.
- **Reduced motion / phones / no JavaScript:** the steps stack as a grid; the skip link still skips.
- **Access:** the skip link before the section; the focus handler above, so Tab never lands on a link
  that is out of sight.
- **Variant: a focus line.** For steps read one at a time (a film strip, a timeline): the step whose
  centre is nearest a line across the window is at full strength, the others dim with their distance
  from it, and a counter names the step on the line. It replaces the fade-in above:

  ```js
  const FOCUS = 0.5;                                    // the line, as a share of the window's width
  const steps = gsap.utils.toArray(".strip__panel", track), now = strip.querySelector(".strip__now");
  let mid = [], current = -1;
  const measure = () => {                               // step centres from the track's left edge, at x = 0
    const x = gsap.getProperty(track, "x"), left = viewport.getBoundingClientRect().left;
    mid = steps.map((s) => { const r = s.getBoundingClientRect(); return r.left + r.width / 2 - left - x; });
  };
  const focus = () => {
    const x = gsap.getProperty(track, "x"), w = viewport.clientWidth, line = w * FOCUS;
    let best = 0;
    steps.forEach((s, i) => {
      const d = Math.abs(mid[i] + x - line);
      s.style.setProperty("--dim", Math.min(1, d / (w * 0.6)).toFixed(3));
      if (d < Math.abs(mid[best] + x - line)) best = i;
    });
    if (best !== current) { current = best; now.textContent = `Step ${best + 1} of ${steps.length}`; }
  };
  strip.classList.add("has-focus");
  measure(); focus();
  move.eventCallback("onUpdate", focus);                // the track's own tween: no second trigger
  ScrollTrigger.addEventListener("refresh", () => { measure(); focus(); });   // remove it on revert
  ```
  ```css
  .strip.is-horizontal.has-focus .strip__panel { opacity: calc(1 - 0.3 * var(--dim, 0)); }   /* 0.7 at most: see below */
  /* half the window less half a step at each end, or the first and last steps never reach the line */
  .strip.is-horizontal.has-focus .strip__track { padding-inline: calc((100% - min(26rem, 72vw)) / 2); }
  ```
  Dim, never blur or shrink, and only as far as the text stays at 4.5:1: measured on the lab's dark
  colours, half strength gave the body text 3.3:1 and 0.7 gives 5.1:1. Work out the floor for the
  site's own colours (`dk shots` R3 only sees the page as it loads). The counter is `aria-hidden` (the
  list is already numbered) and only written when the step changes. Positions are measured on refresh, never
  on every frame.
- **Verified in the lab: yes.** Track at x 0 / −928 / −1,856 px at 0 / 50 / 100% of a 1,856 px pin
  (1:1); steps faded in towards the middle and were still hidden at the right edge; no sideways page scroll; the
  skip link landed on the next heading; Tab to the link in step 3 scrolled it to the middle of the window. The
  focus-line variant (`scroll.html?focus`): steps 1 to 7 came to full strength in turn, the counter
  naming each, the others at 0.7 to 0.92 by distance; the plain page kept its fade-in and no counter;
  phones stacked the steps with no counter and no dimming.

## Batch reveals for a grid

**For** one grid or list of cards that arrive together. **Not for** every section (the "everything fades
up" tell), or a grid in the first screen. **Budget:** the page's one entrance reveal family.

```js
const cards = gsap.utils.toArray(".grid > li");
gsap.set(cards, { opacity: 0, y: 16 });                        // inside the motion handler, so it reverts
ScrollTrigger.batch(cards, {
  start: "top 90%", once: true,
  onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.6, stagger: 0.06, overwrite: true, ease: "expo.out" }),
});
```

- Hide with `gsap.set` (or CSS under `.motion`) before they arrive, never with `gsap.from` on enter: a
  card would show at the 90% line, vanish and fade in.
- **Reduced motion / no JavaScript:** every card from the start. **React:** inside `useGSAP` with scope.
- **Verified in the lab: yes.** Cards hidden before arriving, the ones in view rose together 60 ms apart,
  all settled at opacity 1 and y 0; opening the page by a link below the grid showed every card above it;
  after a resize to 600 px and back, the grid's triggers still sat after the pins.

## Scrubbed progress line

**For** a long article or a long one-page site that already loads ScrollTrigger. On a page without GSAP,
use the CSS scroll timeline in `motion.md` instead. **Budget:** a quiet indicator; it counts as no
scroll story.

```js
gsap.fromTo(".progress", { scaleX: 0 }, {
  scaleX: 1, ease: "none",
  scrollTrigger: { start: 0, end: "max", scrub: 0.3, refreshPriority: -1 },   // measured after every pin
});
```
```css
.progress { display: none; position: fixed; inset: 0 0 auto; height: 3px; background: var(--accent); transform-origin: 0 50%; z-index: var(--z-sticky); }
.motion .progress { display: block; }
```

- **Reduced motion / no JavaScript:** not shown (the scroll bar says the same). **Access:** `aria-hidden`.
- **Verified in the lab: yes.** 0 at the top, equal to the real scroll position (0.587 at 0.587) in the
  middle, 1 at the end.
