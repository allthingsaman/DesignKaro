# Map or diagram

One large drawn map or diagram organises the page: a festival site, a venue's floor plan, a trek
route, a campus, the areas a nonprofit works in, how a system's parts connect. Information is laid
out in space, not in a line.

## Use it when

- **Kinds of site:** a festival or event on a site with stages and gates, a museum or campus, a
  homestay with a walk to it, a trade's area served, a nonprofit working across villages, a tool explaining where
  it sits in a system, a trek or tour.
- **Material it needs:** a real place or system to draw, with its real parts and names: a site plan,
  a route, a floor plan, an architecture. `dk deal` only gives this shape for kinds that list it, and
  prints what it needs.
- **Not for:** a story that reads better in order, or a page where the map would be decoration.

## Structure

1. **Header** · Edge, Minimal, or Info strip with today's hours or the next date.
2. **Hero** · the h1 (what and where), the dates or today's hours, an orientation line ("Two
   stages, one river, the gate on the east side") and the action; the map begins on the first
   screen.
3. **The map** · an inline SVG drawn from the real place or system, labelled, with a legend. Each
   area or node can link to its detail lower on the page. Hover and focus states on the links.
4. **The legend as text** · a list of every place or node with its facts, so everything on the map
   is also in words (for screen readers, search and phones).
5. **Details per area** · a short section for the two or three most important places: what, when,
   how to get there.
6. **Getting there** · a facts block: address, transport, parking, accessibility.
7. **Footer** · Facts, Statement or Colophon.

## Hero, nav and footer

- **Hero:** Index (the map itself starts on the first screen, the line small above it) or
  Statement.
- **Nav:** Edge, Minimal, or Info strip for places and events.
- **Footer:** Facts for a place, Statement or Colophon.

## Rhythm and spacing

- The map across 10 to 12 columns, 560px tall or more on desktop; one composition, nothing inside
  it but the drawing and its labels.
- Lines in `--line-2`, areas in `--bg-2` and `--bg-3`, the one highlighted area in `--accent`.
  Labels in the interface face at `--step--1` or larger.
- A quiet, text-only section right after the map (the legend), then details.
- At quiet motion a route may draw itself once as it scrolls into view (`motion.md`).

## On phones

- The map scrolls sideways inside its own box with a visible edge, or turns into the ordered list of
  its places; the legend list is always there.
- Labels never shrink below 13px; drop minor labels on phones instead.
- Tapping an area jumps to its details.

## AI tells it risks

- **A decorative world map or glowing network graph** → a drawing of this real place or system,
  with its names.
- **A map as an image with no text** → every fact also in the legend list.
- **Embedded map widgets as the design** → a drawn plan for orientation; one link to a map app for
  directions.
- **Nodes pulsing or animating in a loop** → still, with clear hover and focus states.

## Skeleton

```html
<main id="main">
  <section class="hero container">
    <h1>Riverbank music festival, Pune</h1>
    <p><time data-slot="festival dates">…</time> · two stages, one river, the gate on the east side</p>
    <a class="btn" href="/tickets">Get tickets</a>
  </section>
  <figure class="map container">
    <svg viewBox="0 0 1200 640" role="img" aria-labelledby="map-title">
      <title id="map-title">Festival site plan</title>
      <a href="#river-stage"><rect x="80" y="120" width="320" height="200" /><text x="100" y="150">River stage</text></a>
      …
    </svg>
    <figcaption>Site plan, not to scale.</figcaption>
  </figure>
  <section class="section container">
    <h2>On the site</h2>
    <ul role="list" class="legend"><li id="river-stage"><strong>River stage</strong> · north field · music from 4 pm</li>…</ul>
  </section>
  <section class="section container facts">…address · transport · parking · access…</section>
</main>
```

```css
.map svg { width: 100%; height: auto; }
.map rect { fill: var(--bg-2); stroke: var(--line-2); }
.map a:is(:hover, :focus-visible) rect { fill: var(--bg-3); }
.map text { font-family: var(--font-ui); font-size: 16px; fill: var(--text); }
@media (max-width: 40rem) { .map { overflow-x: auto; } .map svg { min-width: 40rem; } }
```

*Origin: adapted from Hallmark (MIT, Copyright (c) 2026 Hallmark contributors), macrostructure 19 "Map / Diagram".*
