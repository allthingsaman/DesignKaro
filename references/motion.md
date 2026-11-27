# Motion

Motion is a budget, not decoration. Too much motion is the most common reason a site feels AI-made;
a little, placed exactly, is what makes a site feel crafted. Every site has a **motion level**, written
in `.designkaro/system.md` (`motion: quiet`) and read by `dk check`.

## The three levels

| | **Still** | **Quiet** | **Cinematic** |
|---|---|---|---|
| For | clinics, law, writing, tools people use daily | almost everything | creators, culture, luxury, venues, launches, portfolios that ask for it |
| State changes (hover, focus, press, menus) | yes | yes | yes |
| Entrance reveal | none | one kind of element, once (e.g. photos fade in) | a few, choreographed: hero headline line reveal plus section reveals |
| Scroll-linked effect | none | at most one, CSS only (patterns below) | one scroll story: a pinned chapter (GSAP), or scrubbed footage, or 3D linked to scroll |
| Page transitions | none | a short cross-fade (`page-transitions.md`) | a cross-fade plus one shared element |
| Libraries | none | none (CSS and a few lines of script) | GSAP (`gsap.md`), optionally Lenis; the footage engine; a 3D viewer |
| Budget | 0 KB | under 2 KB of script | under 80 KB of motion script (GSAP core plus ScrollTrigger is about 46 KB) |

Start from the look card's level (most looks are quiet; Ledger, Monograph and Linen are still; Night is
cinematic). Go one level up only when the user asks for animation, "premium", "scroll story", "like an
award site"; one level down when they ask for calm. On phones (under 40rem): cinematic keeps its hero
entrance and its short reveals, but pinned and scrubbed GSAP chapters become plain stacked sections;
scrubbed footage keeps its phone version. The quiet rule "nothing in the first screen is revealed" does
not bind a cinematic hero headline, which uses the flash-free recipe in `gsap.md`.

## Timing and easing (tokens)

- `--dur-1` 120ms: press, tick, colour · `--dur-2` 220ms: hover, menu, tooltip · `--dur-3` 420ms:
  drawer, dialog, accordion · `--dur-4` 700ms: an entrance reveal, stagger included.
- Exits run at 60 to 75% of the entrance. Staggers 40 to 80ms apart, 500ms in total at most.
- `--ease-out` for things arriving, `--ease-in` for things leaving, `--ease-in-out` for toggles,
  `--ease-heavy` for big moves (hero, page change), `linear` only for scroll-scrubbed progress.
- Never overshoot (no bounce, elastic, back easing) on interface elements. A playful look may have one
  spring moment on its main button, written down in `system.md`.
- Distances small: 8 to 16px for reveals, never more than 40px; scale changes within 0.96 to 1.04.

## What may move

Only `transform` and `opacity` (plus `clip-path` on one element at a time, and `filter` on a single
image). Never width, height, top, left, margins or padding; never `transition: all`. Never parallax,
custom cursors, cursor followers, tilt cards, typewriter or scrambling text, endless loops (other than a
loader, or a marquee with a pause control), or smooth-scroll libraries that hijack the wheel.

## The two safety rules

1. **Reduced motion:** with `prefers-reduced-motion: reduce`, nothing moves except instant state
   changes (a fade of 150ms or less is fine). CSS: put motion inside
   `@media (prefers-reduced-motion: no-preference)`. JavaScript: check
   `matchMedia('(prefers-reduced-motion: reduce)')` before starting anything, and listen for changes.
   `base.css` stops CSS animation under reduce; it cannot stop script-driven motion.
2. **Nothing is hidden without the script:** the page is complete with JavaScript off and if a library
   fails to load. Hide elements for an entrance only under a class that the motion script itself adds
   once it is running:

```html
<script>
  // Add .motion only when motion is wanted; base.css hides [data-reveal] only under .motion.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('motion');
</script>
```

When the motion depends on a library (GSAP), add `.motion` from the motion script after the library has
loaded, not from an inline script before it.

## Quiet level: the one reveal

```html
<figure data-reveal style="--i: 0">…</figure>
<script type="module">
  if (document.documentElement.classList.contains('motion')) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -10% 0px' });
    document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
  }
</script>
```

`base.css` already holds the CSS (`.motion [data-reveal]` and `.is-in`). Use it on one kind of element
(photographs, or section headings, not both), and **never on anything in the first screen**: the hero is
shown at once (its only entrance is the page itself). A group that may start near the fold (a list, a
grid) is revealed as one: put `data-reveal` on the group, not on each item. `dk shots` R12 warns when
first-screen content is still invisible two seconds after load.

## Quiet level: CSS scroll effects (pick at most one)

All of these live inside both `@supports (animation-timeline: view())` and
`@media (prefers-reduced-motion: no-preference) and (min-width: 40rem)`, so other browsers, phones and
reduced motion get the finished page. Declare `animation-timeline` after the `animation` shorthand.

**Progress line** (long articles):
```css
.progress { position: fixed; inset: 0 0 auto; height: 2px; background: var(--accent); transform-origin: left; transform: scaleX(0); z-index: var(--z-sticky); }
@supports (animation-timeline: scroll()) { @media (prefers-reduced-motion: no-preference) {
  .progress { animation: grow linear both; animation-timeline: scroll(root); }
  @keyframes grow { to { transform: scaleX(1); } }
} }
```

**Pinned steps** (a real sequence of 3 to 5 steps; the section is tall, its inner pane sticky):
```css
.steps { min-height: 260vh; view-timeline: --steps block; }
.steps__pane { position: sticky; top: calc(var(--header, 0px) + var(--space-2xl)); }
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) and (min-width: 40rem) {
  .steps__list li { animation: step linear both; animation-timeline: --steps; }
  .steps__list li:nth-child(1) { animation-range: contain 0% contain 25%; }
  .steps__list li:nth-child(2) { animation-range: contain 25% contain 50%; }
  .steps__list li:nth-child(3) { animation-range: contain 50% contain 75%; }
  @keyframes step { from { opacity: 0.25; transform: translateY(0.5rem); } to { opacity: 1; transform: none; } }
} }
```
Without support the section shows all steps; under 40rem drop the extra height (`min-height: auto`).

**A line that draws itself** (a route on a map, a diagram, a signature; never decoration):
```css
.route path { stroke-dasharray: 1; stroke-dashoffset: 0; }      /* the path has pathLength="1" */
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .route path { animation: draw linear both; animation-timeline: view(); animation-range: entry 10% cover 50%; }
  @keyframes draw { from { stroke-dashoffset: 1; } }
} }
```

**Picture reveal through a clip** (the lead photograph only):
```css
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .lead-photo img { animation: unveil linear both; animation-timeline: view(); animation-range: entry 0% entry 70%; }
  @keyframes unveil { from { clip-path: inset(12% 0 0 0); transform: scale(1.04); } }
} }
```

## Smooth jumps to anchors (optional)

`base.css` leaves scrolling to the browser. On a page without GSAP, smooth jumps to in-page links are
fine: `@media (prefers-reduced-motion: no-preference) { html:focus-within { scroll-behavior: smooth; } }`.
Never on a page with ScrollTrigger.

## Quiet level: a header that steps aside

On long pages, the sticky header may hide while scrolling down and return when scrolling up. A passive
scroll listener, throttled with `requestAnimationFrame`, toggles a class; the CSS moves it with
`transform: translateY(-100%)` over `--dur-2`. Always visible when focus is inside it and at the top of
the page. Under reduced motion it stays put.

## Springs, if a playful look declares one

A spring that settles without overshoot is "critically damped": damping ratio ζ = c / (2·√(k·m)) of 1
or more. In Motion for React: `{ type: "spring", visualDuration: 0.42, bounce: 0 }`. Anything with
bounce above 0.1 is decoration; keep it to the one declared moment.

## Performance

`will-change` only while something animates (add it on start, remove it at the end), never on a class
that matches many elements. Animate a few elements at a time. Pause anything off-screen
(IntersectionObserver) and when the tab is hidden (`visibilitychange`).
