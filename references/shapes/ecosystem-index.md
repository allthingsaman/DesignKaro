# Ecosystem index

Several rails and grids of real content, each a different cut: featured, latest, by series, by
people. Browsing is the value; the page is a front door to a lot of material.

## Use it when

- **Kinds of site:** a creator with hundreds of videos in series, a podcast network, a publication
  with sections, a template or asset marketplace, a directory, a community with many members'
  works.
- **Material it needs:** a lot of real content with real thumbnails: twenty or more videos, pieces,
  templates or listings, with titles, dates and a way to group them. `dk deal` only gives this shape
  for kinds that list it, and prints what it needs.
- **Not for:** one product, one service, or a small body of work; a page of half-empty rails looks
  worse than a short list.

## Structure

1. **Header** · Search-led (search is how people find things here), Edge, or Slab for a creator's
   loud look.
2. **Hero** · the h1 naming who and what, a short line on how often it grows ("New videos every
   Tuesday and Friday", if that is true) and the first rail or the latest video starting on the
   first screen.
3. **The rails** · three to five, each opening with its own `<h2>` ("Latest", "GTA series",
   "Shorts", "Most watched this year"), five or more items with the next one cut by the edge, and a
   "See all" link at the rail's end.
4. **One grid** · the biggest group at full width, so the page is not only rails.
5. **A schedule or a cadence** · for creators: the stream days and times with the time zone, as a
   table.
6. **Who is behind it** · short, with the platforms as plain links.
7. **Footer** · Sitemap of the sections, Mast, or Subscribe for a real newsletter.

## Hero, nav and footer

- **Hero:** Index (the first rail or grid starts on the first screen) or Video (the latest video or
  the live stream playable in place).
- **Nav:** Search-led, Edge or Slab.
- **Footer:** Sitemap, Mast or Subscribe.

## Rhythm and spacing

- Rails parted by `--section` or by a change of paper, never by label bands.
- Thumbnails one ratio throughout (16:9 for video, 4:5 or 1:1 for products), titles under them at
  `--step-0`, dates in `--text-2`.
- Dense rails next to one quiet block (the schedule, the bio), so the page breathes.

## On phones

- Rails stay rails: native horizontal scroll with `scroll-snap-type: x mandatory`, the next item
  peeking at the edge, keyboard reachable (the rail is focusable with a label).
- The grid becomes two across for thumbnails, one across for long titles.
- Search stays visible in the header as a field or one tap.

## AI tells it risks

- **Invented subscriber counts and "as seen on" logos** → real numbers with their date and source,
  or none.
- **Rails with arrow buttons and autoplay** → native scroll, no autoplay, arrows only for long rails
  on desktop.
- **Neon gaming clichés and glow** → the look's material; the thumbnails bring the colour.
- **Rails of five identical placeholder cards** → only real items; fewer rails if the content is
  thin.

## Skeleton

```html
<header class="site-header">…wordmark · <form role="search"><label class="visually-hidden" for="q">Search videos</label><input id="q" type="search" placeholder="Search videos"></form> · Schedule</header>
<main id="main">
  <section class="hero container">
    <h1>Rohan plays GTA and Minecraft: videos and streams</h1>
    <p>New videos every Tuesday and Friday.</p>
  </section>
  <section class="section rail-block" aria-labelledby="latest">
    <div class="container"><h2 id="latest">Latest</h2> <a href="/videos">See all videos</a></div>
    <ul role="list" class="rail" tabindex="0" aria-label="Latest videos">
      <li><a href="/v/heist"><div data-slot="Thumbnail of the latest video, 16:9" style="aspect-ratio: 16 / 9"></div>
        <h3>The heist that went wrong</h3><time datetime="2026-11-25">25 Nov</time></a></li>
      …
    </ul>
  </section>
  <section class="section container"><h2>Stream schedule</h2><table>…day · time (IST) · game…</table></section>
</main>
```

```css
.rail { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(16rem, 22%); gap: var(--space-l); overflow-x: auto; scroll-snap-type: x mandatory; padding-inline: max(var(--gutter), (100% - var(--container)) / 2); }
.rail > li { scroll-snap-align: start; }
.rail h3 { font-size: var(--step-0); margin-top: var(--space-s); }
@media (max-width: 40rem) { .rail { grid-auto-columns: 75%; } }
```

*Origin: adapted from Hallmark (MIT, Copyright (c) 2026 Hallmark contributors), macrostructure 20 "Ecosystem Index".*
