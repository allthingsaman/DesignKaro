# GSAP, for cinematic sites

GSAP is the most capable animation library on the web and, since 2025, free for every use including
all its plugins (SplitText, ScrollTrigger, Flip, DrawSVG, MorphSVG…), under GreenSock's own "no charge"
licence (not open source). Use it only on the **cinematic** motion level, and only for what CSS cannot
do well. Each effect still spends the page's motion budget (`motion.md`).

Written for GSAP **3.15.1** (November 2026, the newest on cdnjs). A GSAP 4 beta exists; do not mix its
APIs in. This file is the overview; the tested code is in the **recipe book** (`gsap/`, index below),
and every recipe runs in `examples/gsap-lab/`.

## When GSAP, when CSS, when View Transitions

| Want | Use |
|---|---|
| Hover, focus, press, a simple dropdown, a fade | CSS transitions |
| A progress line, a picture reveal, simple pinned steps, a line drawn on scroll | CSS scroll timelines (`motion.md`) |
| Page-to-page changes, one shared element between pages | View Transitions (`page-transitions.md`) |
| A headline revealed line by line behind a mask, without a flash | **SplitText** (`gsap/intros.md`, `gsap/text.md`) |
| A pinned chapter or viewer that snaps to each step; a horizontal section | **ScrollTrigger** (`gsap/scroll.md`) |
| Filtering, sorting, grid ↔ list, a card opening into a dialog | **Flip** (`gsap/layout.md`) |
| A real diagram drawn once, a route followed, one icon changing state | **DrawSVG, MotionPath, MorphSVG** (`gsap/svg.md`) |
| A row you can throw, a before/after divider, real slides | **Draggable, Inertia, Observer** (`gsap/interaction.md`) |
| A real figure counting up | GSAP (`gsap/numbers.md`) or a few lines of script |
| A drawer that reverses cleanly when interrupted | a GSAP timeline with `easeReverse` (`gsap/menus.md`) |

Quiet and still sites use none of this. A state change inside a page (one element) is CSS; GSAP when
several parts must move in order and reverse cleanly.

## Loading

Pin the exact version, load only the plugins the page uses, `defer` everything, core first, your motion
script last. From the CDN:

```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.15.1/gsap.min.js" defer></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.15.1/ScrollTrigger.min.js" defer></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.15.1/SplitText.min.js" defer></script>
<script src="js/motion.js" defer></script>
```

Self-hosted: `node <skill-dir>/scripts/dk.mjs gsap add --plugins ScrollTrigger,SplitText --out js/vendor`
downloads the pinned files from cdnjs into the project with GreenSock's licence headers intact and
prints the tags in the right order (CustomEase before CustomBounce/CustomWiggle, MotionPathPlugin before
MotionPathHelper); it refuses ScrollSmoother and GSDevTools. Never copy GSAP files into DesignKaro or strip
their headers. With npm: `npm i gsap@3.15.1` and `import { gsap } from "gsap"; import { ScrollTrigger } from "gsap/ScrollTrigger";`.
React: `npm i @gsap/react`, `gsap.registerPlugin(useGSAP)`, then `useGSAP(() => { … }, { scope: ref })`;
wrap handlers that animate later in `contextSafe`. Sizes, gzipped as sent (minified in brackets), to
count against the cinematic budget in `motion.md`: core 28 KB (72), ScrollTrigger 18 (44), Draggable 13
(35), Flip 9.5 (25), MotionPath 9.5 (22), MorphSVG 9.3 (21), Observer 4.2 (10), ScrambleText 3.9 (11),
SplitText 3.6 (8), Inertia 3.2 (7), DrawSVG 2.2 (4).

## One entry point (reduced motion and the failsafe)

```js
// js/motion.js. Everything animated lives inside the no-preference condition.
(() => {
  const { gsap, ScrollTrigger, SplitText } = window;
  if (!gsap || !ScrollTrigger || !SplitText) return;           // a blocked CDN leaves the page as written
  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.defaults({ duration: 0.42, ease: "expo.out" });         // = --dur-3, --ease-out
  ScrollTrigger.config({ ignoreMobileResize: true });
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    document.documentElement.classList.add("motion");          // CSS hides things only under .motion
    // … every effect goes here …
    return () => document.documentElement.classList.remove("motion");
  });
  document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
```

Because `.motion` is added by this file, after GSAP loaded, a blocked CDN leaves the page complete.
Under reduced motion nothing runs and the CSS end state shows. Never hide content with `gsap.set()` or a
top-level `gsap.from()` outside this block. Interactions that must work for everyone (filters, dialogs,
drawers, a before/after divider) are wired outside it; only their animation waits for the condition. A
page with breakpoints uses one handler with named conditions (`gsap/scroll.md`), so a resize rebuilds
every trigger in page order. The hero headline needs the hold in `gsap/intros.md`.

## Defaults that look made by hand

- Durations 0.12 / 0.22 / 0.42 s for small, medium and large moves; 0.6 to 0.8 s for a reveal including
  its stagger. Nothing over 1 s except a scrubbed scroll or a journey the visitor starts.
- Stagger 0.03 to 0.08 s, 0.5 s in total at most (`stagger: { amount: 0.4 }` caps it for any count).
- Distances 8 to 16 px, or `yPercent: 115` inside a mask.
- Eases: `"expo.out"` in, `"expo.in"` or `"power2.in"` out, `"power2.inOut"` for toggles and Flip,
  `"none"` for anything scrubbed. No `back`, `elastic` or `bounce` (a playful look's one declared spring
  is the only exception).
- Ease names must be exact: a misspelled or CSS-style ease (`"ease-out"`, `"easeOutCubic"`) silently
  falls back to the default. A cubic-bezier needs the CustomEase plugin.
- Exits faster than entrances: `tl.timeScale(1.5).reverse()`, with `easeReverse` on the timeline's defaults.

## Measured settings (keep them)

Each was measured with real wheel, keyboard, touch and pointer input in headless Chrome; the numbers are
in the recipes.

- **Pinned sequences:** `snap: { snapTo: "labelsDirectional", inertia: false, duration: { min: 0.2, max: 0.5 } }`,
  one screen of scroll per step (`end: "+=" + innerHeight * steps`), labels where each step is fully shown,
  and a final `end` label after a short hold. `"labels"` sends a slow scroller back; snap inertia makes
  Page Down skip steps; less than a screen per step is shorter than Page Down (87.5%); without the `end`
  label slow wheel notches stay trapped on the last step. With all four, Page Down, Space, the arrow
  keys and every wheel gesture move exactly one step and the section lets go after the last.
- **Hide what is coming, never dim it.** Text at a quarter opacity measured 1.7:1 against the page
  (`dk shots` R3); a step or panel that has not arrived is `opacity: 0` and still read by screen readers.
- **Pinned grids:** a pinned section that is `display: grid` needs `grid-template-columns: minmax(0, 1fr)`,
  or a wide track inside it stretches the column and pushes the heading off screen.
- **Masks:** `yPercent: 115` and `.line-mask, .word-mask { padding-bottom: 0.15em; margin-bottom: -0.15em }`:
  no descender is cut and the text after it does not move.
- **The flash-free hero:** a 2 s hold from the `<head>`, released inside `onSplit` with `lazy: false`; a
  late GSAP skips the intro instead of replaying it.
- **CSS transitions and GSAP never share a property.** A button whose CSS transitioned `transform` ended
  8 px short after a GSAP entrance (measured). `base.css`'s `.btn` no longer transitions `transform`; on
  a site's own components, take `transform` out of the `transition` of anything GSAP moves.
- **`easeReverse` on interrupted drawers:** closing half way turns back from where the panel is (first
  frames 0, 0.013, 0 of opacity) instead of snapping back (0.115, 0.171, 0.241).
- **Observer slides:** one move per gesture with `onStop` (0.2 s); a fixed cooldown let a trackpad glide
  skip two slides.
- **Headless testing:** headless Chrome has no mouse, so `(hover: hover) and (pointer: fine)` never matches;
  `dk shots` therefore shows the touch version of mouse-only effects. Judge those in a real browser.
- `dk shots` pieces can catch a pinned or scrubbed section mid-fade: judge those from settled screenshots.

## Performance and cleanup

- Animate `x`, `y`, `xPercent`, `yPercent`, `scale`, `rotation`, `opacity`, `autoAlpha`; never layout
  properties. Flip with `scale: true` only on empty boxes and lines, never text.
- `quickTo` for pointer-driven values, never a new tween on every `pointermove`.
- Grids of reveals: `ScrollTrigger.batch` with `once: true`.
- No `scroll-behavior: smooth` and no `content-visibility: auto` near ScrollTriggers (`base.css` sets
  none; do not add it on a GSAP page).
- `ScrollTrigger.config({ ignoreMobileResize: true })` so the phone address bar does not re-layout.
- `refreshPriority`: higher refreshes first; pins 1, a page-wide progress line −1.
- Remove `markers: true` and never ship GSDevTools (`dk check` M5).
- Single-page apps: `mm.revert()` (or the `useGSAP` scope) on route change; `SplitText` instances and
  Draggables created in the handler are reverted with it.

## Smooth scrolling

Default: none; native scrolling is what visitors trust. If a cinematic site truly wants it, use Lenis
(MIT, pinned version, `respectReducedMotion` stays on) and connect it to ScrollTrigger:
`lenis.on("scroll", ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);`.
Never ScrollSmoother or Locomotive Scroll: they move the whole page with transforms and break
`position: sticky`.

## The recipe book

`node <skill-dir>/scripts/dk.mjs gsap recipes` lists these. Each recipe says when to use it and when
not, which part of the motion budget it spends, the code (plain JS inside `gsap.matchMedia`, with a
React note), what reduced-motion and no-JavaScript visitors see, the accessibility, and what the lab
measured.

| File | Recipes | Lab page |
|---|---|---|
| `gsap/intros.md` | the flash-free hero | `intro.html` |
| `gsap/text.md` | masked line reveal · masked word reveal · ScrambleText on one technical label | `text.html` |
| `gsap/scroll.md` | pinned chapter · one-at-a-time viewer · horizontal section · batch reveals · scrubbed progress line | `scroll.html` |
| `gsap/layout.md` | filter and sort a grid · grid and list · a card that opens into a dialog | `layout.html` |
| `gsap/svg.md` | a diagram drawn once · an object on a real route · one icon changing state | `svg.html` |
| `gsap/interaction.md` | a carousel you can throw · a before/after divider · Observer slides · one subtle pointer effect | `interaction.html`, `deck.html` |
| `gsap/numbers.md` | a real figure counting up | `numbers.html` |
| `gsap/menus.md` | a drawer that reverses cleanly, with focus handled | `menus.html` |
| `gsap/never.md` | 22 patterns that look AI-made, each with its reason | |

## When a recipe does not cover it

Read the full API reference in `references/vendor/gsap-skills/` (GreenSock's official agent skills, MIT):
core, timelines, ScrollTrigger, every plugin, `gsap.utils`, React and other frameworks. Its README lists
where DesignKaro differs (it recommends GSAP for everything; DesignKaro does not) and two mistakes found
against GSAP 3.15.1. Then build the new effect in the lab, test it there, and add it as a recipe.

## Never (GSAP edition)

The same fade-up on every section; letter-by-letter headlines; ScrambleText or typewriter headings;
scroll-linked parallax on pictures; zooming the hero on scroll; horizontal scroll hijacking three
cards; pinning content that is not a sequence; elastic or bounce easing; durations over a second;
counting invented numbers; making everything magnetic; content that flashes in after load. The full
list with the reason for each: `gsap/never.md`.
