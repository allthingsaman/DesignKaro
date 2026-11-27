# GSAP, for cinematic sites

GSAP is the most capable animation library on the web and, since 2025, free for every use including
all its plugins (SplitText, ScrollTrigger, Flip, DrawSVG, MorphSVG…), under GreenSock's own "no charge"
licence (not open source). Use it only on the **cinematic** motion level, and only for what CSS cannot
do well. Each effect still spends the page's motion budget (`motion.md`).

Written for GSAP **3.15.1** (November 2026). A GSAP 4 beta exists; do not mix its APIs in.

## When GSAP, when not

| Want | Use |
|---|---|
| Hover, focus, menus, a fade | CSS transitions |
| A progress line, a picture reveal, simple pinned steps | CSS scroll timelines (`motion.md`) |
| Page-to-page transitions | View Transitions (`page-transitions.md`) |
| A headline revealed line by line behind a mask | **GSAP SplitText** |
| A pinned chapter with overlapping steps, snapping to each step | **GSAP ScrollTrigger** |
| Filtering or re-sorting a grid smoothly, grid ↔ list | **GSAP Flip** |
| A menu or drawer that reverses cleanly when interrupted | **GSAP timeline** with `easeReverse` |
| Drawing a real diagram or signature once | DrawSVG (or the CSS line in `motion.md`) |
| Counting up a real figure | GSAP (or a few lines of script) |

## Loading

Pin the exact version; load only the plugins you use; `defer`. Never copy GSAP files into DesignKaro or
remove their licence headers. On a plain site:

```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.15.1/gsap.min.js" defer></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.15.1/ScrollTrigger.min.js" defer></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.15.1/SplitText.min.js" defer></script>
<script src="js/motion.js" defer></script>
```

With npm: `npm i gsap@3.15.1` and `import { gsap } from "gsap"; import { ScrollTrigger } from "gsap/ScrollTrigger";`.
React: `npm i @gsap/react` and `useGSAP(() => { … }, { scope: containerRef })`.

## One entry point (reduced motion and the failsafe)

```js
// js/motion.js. Everything animated lives inside the no-preference condition.
gsap.registerPlugin(ScrollTrigger, SplitText);
gsap.defaults({ duration: 0.42, ease: "expo.out" });           // = --dur-3, --ease-out

const mm = gsap.matchMedia();
mm.add("(prefers-reduced-motion: no-preference)", () => {
  document.documentElement.classList.add("motion");            // CSS hides things only under .motion
  // … every effect goes here …
  return () => document.documentElement.classList.remove("motion");
});
document.fonts.ready.then(() => ScrollTrigger.refresh());
```

Because `.motion` is added by this file, after GSAP loaded, a blocked CDN leaves the page complete.
Under reduced motion nothing runs and the CSS end state shows. Never hide content with `gsap.set()` or a
top-level `gsap.from()` outside this block.

**The hero headline without a flash.** The browser paints the page before deferred scripts run, so a
headline that GSAP then hides and reveals shows, vanishes and replays. Hold only that headline back,
briefly, from the `<head>`, and let the motion script release it:

```html
<script>
  // Hide the hero headline until motion.js has split it; never under reduced motion, never over 2 s.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('motion-wait');
    setTimeout(() => document.documentElement.classList.remove('motion-wait'), 2000);
  }
</script>
```
```css
html.motion-wait .hero h1 { visibility: hidden; }
```
In `motion.js`, check at the start whether the guard already let go (`const late =
!document.documentElement.classList.contains('motion-wait')`); if it did, skip the intro rather than
replay it. Otherwise remove `motion-wait` inside `onSplit`, right after creating the tween, and give that
tween `lazy: false`. With a blocked CDN the headline appears after 2 seconds.

## Defaults that look made by hand

- Durations 0.12 / 0.22 / 0.42 s for small, medium and large moves; 0.6 to 0.8 s for a reveal including
  its stagger. Nothing over 1 s except a scrubbed scroll.
- Stagger 0.04 to 0.08 s, 0.5 s in total at most.
- Distances 8 to 16 px, or `yPercent: 100` inside a mask.
- Eases: `"expo.out"` in, `"expo.in"` out, `"power2.inOut"` for toggles, `"none"` for anything scrubbed.
  No `back`, `elastic` or `bounce` (a playful look's one declared spring is the only exception).
- Ease names must be exact: a misspelled or CSS-style ease (`"ease-out"`, `"easeOutCubic"`) silently
  falls back to the default. A cubic-bezier needs the CustomEase plugin.
- Exits faster than entrances: `tl.timeScale(1.5).reverse()`.

## Six patterns worth using

**1. Masked line reveal** (the hero headline or one statement; the page's main reveal):
```js
SplitText.create(".hero h1", {
  type: "lines", mask: "lines", linesClass: "line", autoSplit: true,
  onSplit: (self) => {
    const tween = gsap.from(self.lines, { yPercent: 115, duration: 0.7, stagger: 0.07, ease: "expo.out", lazy: false });
    document.documentElement.classList.remove("motion-wait");     // see "without a flash" above
    return tween;
  },
});
```
```css
/* Each mask is one line box tall; at display leading it cuts the descenders of g, y, p. Give it room. */
.hero h1 .line-mask { padding-bottom: 0.15em; margin-bottom: -0.15em; }
```
Return the tween from `onSplit` so it re-syncs when fonts load or the width changes. SplitText adds the
right ARIA by itself (`aria: "auto"`). Turn off `text-wrap: balance` on that heading (`text-wrap: wrap`)
and break lines with a `<br>` at the natural pause instead. Check the last frame of the reveal in a
screenshot: no letter may be clipped.

**2. Pinned chapter** (a real sequence; the site's one scroll story; 40rem and wider):
```js
mm.add("(prefers-reduced-motion: no-preference) and (min-width: 40rem)", () => {
  const steps = gsap.utils.toArray(".chapter__step");
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: ".chapter", start: "top top", end: () => "+=" + innerHeight * steps.length,
      pin: true, scrub: 0.5, refreshPriority: 1, invalidateOnRefresh: true,
      snap: { snapTo: "labelsDirectional", inertia: false, duration: { min: 0.2, max: 0.5 } } },
  });
  steps.forEach((el, i) => tl.addLabel("s" + i).from(el, { opacity: 0.2, y: 12 }, ">"));
});
```
These settings were measured with real wheel and keyboard input: `"labels"` snaps a slow scroller back
to the step it left (they never get past step one), snap inertia overshoots so Page Down skips steps,
and less than one screen of scroll per step is shorter than Chrome's Page Down (87.5% of the screen). With
`labelsDirectional`, `inertia: false` and one screen per step, Page Down, Space, the arrow keys and every
wheel gesture move exactly one step.

Animate the children, never the pinned element itself. Put the ScrollTrigger on the timeline, never on
tweens inside it. Create ScrollTriggers in page order; when `matchMedia` rebuilds a pin after a resize,
`refreshPriority: 1` on the pin keeps the triggers after it in the right place. For a "one at a time"
viewer (each step replaces the last), fade with `opacity`, not `autoAlpha`: `autoAlpha: 0` sets
`visibility: hidden`, which hides the other steps from screen readers. Keep the sequence short (a pinned
section of more than six or seven screens is tiring) and give a way past it (a link to the next section).
`dk shots` pieces can catch a pinned section mid-fade: judge those parts from settled screenshots.

**3. Flip a layout change** (filter, sort, grid ↔ list):
```js
const state = Flip.getState(".work-item");
grid.classList.toggle("is-list");                              // or hide/show items for a filter
Flip.from(state, { duration: 0.42, ease: "power2.inOut", absolute: true, onEnter: (els) => gsap.from(els, { autoAlpha: 0 }) });
```

**4. A real figure counting up** (only real numbers; the final value is already in the HTML):
```js
const el = document.querySelector("[data-count]"), end = Number(el.dataset.count), fmt = new Intl.NumberFormat("en-IN");
const o = { v: 0 };
gsap.to(o, { v: end, duration: 0.9, ease: "power2.out", snap: { v: 1 }, onUpdate: () => (el.textContent = fmt.format(o.v)),
  scrollTrigger: { trigger: el, start: "top 85%", once: true } });
```
Give the element `font-variant-numeric: tabular-nums` and a fixed width so the line does not jump.

**5. A drawer or menu that reverses cleanly:**
```js
const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out", easeReverse: "power2.in", duration: 0.42 } })
  .from(panel, { yPercent: -4, autoAlpha: 0 }).from(panel.querySelectorAll("a"), { y: 8, autoAlpha: 0, stagger: 0.04 }, "<0.1");
const open = (yes) => (yes ? tl.timeScale(1).play() : tl.timeScale(1.5).reverse());
```

**6. A subtle magnetic main button** (playful or creator looks only; fine pointers only; ±6px):
```js
mm.add("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)", () => {
  const xTo = gsap.quickTo(btn, "x", { duration: 0.4, ease: "power3.out" }), yTo = gsap.quickTo(btn, "y", { duration: 0.4, ease: "power3.out" });
  const move = (e) => { const r = btn.getBoundingClientRect(); xTo(gsap.utils.clamp(-6, 6, (e.clientX - r.left - r.width / 2) * 0.2)); yTo(gsap.utils.clamp(-6, 6, (e.clientY - r.top - r.height / 2) * 0.2)); };
  const leave = () => { xTo(0); yTo(0); };
  btn.addEventListener("pointermove", move); btn.addEventListener("pointerleave", leave);
  return () => { btn.removeEventListener("pointermove", move); btn.removeEventListener("pointerleave", leave); };
});
```
One button per site. Everything magnetic is a tell.

## Smooth scrolling

Default: none; native scrolling is what visitors trust. If a cinematic site truly wants it, use Lenis
(MIT, pinned version, `respectReducedMotion` stays on) and connect it to ScrollTrigger:
`lenis.on("scroll", ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);`.
Never ScrollSmoother or Locomotive Scroll: they move the whole page with transforms and break
`position: sticky`.

## Performance and cleanup

- Animate `x`, `y`, `yPercent`, `scale`, `rotation`, `autoAlpha`; never layout properties.
- `quickTo` for pointer-driven values, never a new tween on every `pointermove`.
- Grids of reveals: `ScrollTrigger.batch` with `once: true`.
- No `scroll-behavior: smooth` and no `content-visibility: auto` near ScrollTriggers (`base.css` sets
  none; do not add it on a GSAP page).
- `ScrollTrigger.config({ ignoreMobileResize: true })` so the phone address bar does not re-layout.
- Remove `markers: true` and never ship GSDevTools (`dk check` M5).
- Single-page apps: `mm.revert()` (or `useGSAP` scope cleanup) on route change.

## Never (GSAP edition)

The same fade-up on every section; character-by-character headline staggers; ScrambleText or typewriter
headings; scroll-linked parallax on images; horizontal scroll hijacking three cards; pinning content that
is not a sequence; zooming the hero image on scroll; elastic or bounce easing; durations over a second;
counting invented numbers; making everything magnetic; content that flashes in after load.

*Further reference: GreenSock's official skills for AI agents (github.com/greensock/gsap-skills, MIT) and
gsap.com/llms-full.txt cover the full API.*
