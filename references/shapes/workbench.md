# Workbench

Real screens of the product are the content. The page is a guided tour of the product at work,
with short factual captions instead of marketing copy.

## Use it when

- **Kinds of site:** SaaS, web apps, developer tools, editor extensions, internal tools with a public
  page; anything where seeing it in use is the sale.
- **Material it needs:** four or more real screenshots or short screen recordings of the product
  doing real jobs (take them with `dk shots <url>` and crop to what matters), or the product built
  live in the page when it cannot be captured (`imagery.md` § 1). A command and its real output
  counts for a command-line tool.
- **Not for:** services, ideas, anything without an interface to show.

## Structure

1. **Header** · wordmark, Docs, Pricing, Sign in, and the one action ("Start a free trial").
2. **Hero** · a short headline that names the product class and the job, one sentence, the action
   with its terms in one line, and the main screen big beside or under it.
3. **The tour** · three to five capture blocks, each a `<figure>`: the screen crop, big, and a
   caption that states one fact ("Filters run as you type; 2 million rows stay under 100 ms").
   Each block shows a different job, not a different angle of the same one.
4. **The details** · a table of limits, formats, versions, integrations: the facts a buyer checks.
5. **Pricing** · a table (`components.md` § Pricing), real prices or a slot.
6. **The action again** · beside one last screen or under the price.
7. **Footer** · links to docs, changelog, status, legal.

## Hero, nav and footer

- **Hero:** Product (the real screen, big) or Counter (the download or sign-up buttons beside a
  screen).
- **Nav:** Edge, or Search-led when the docs are large and search is how people arrive.
- **Footer:** Sitemap for a site with docs, Statement or Mast for a small one.

## Rhythm and spacing

- Each capture at least 8 of 12 columns wide and 360px tall; never three equal small screens in a
  row.
- The figure is the divider: no rules or cards between blocks, just `--section` and the next
  capture.
- Captions under the capture in `--step--1`, one or two lines, set at the measure.

## On phones

- Capture a phone-sized crop of each screen (or a phone version of the app), not the desktop screen
  shrunk to 360px where nothing can be read.
- Tables scroll in their box; the pricing table turns into plan rows.
- The action sits under the hero screen and once more after the tour.

## AI tells it risks

- **A device frame at an angle with an invented dashboard** → the real screen, flat, no frame.
- **Three icon cards of features** → each feature shown in its own capture.
- **"Trusted by" logo strip** → only logos the owner has permission to show; otherwise nothing.
- **Glow, gradients and dark-mode neon behind the screens** → the look's plain surface.

## Skeleton

```html
<header class="site-header">…wordmark · Docs · Pricing · Sign in · <a class="btn" href="/signup">Start a free trial</a></header>
<main id="main">
  <section class="hero container hero--product">
    <div>
      <h1>Log search for teams running their own servers</h1>
      <p>Query a day of logs in under a second, from the terminal or the browser.</p>
      <a class="btn" href="/signup">Start a free trial</a> <small><span data-slot="trial terms the owner gave">…</span></small>
    </div>
    <figure data-slot="Screenshot: the query screen with a real search, 16:10" style="aspect-ratio: 16 / 10"></figure>
  </section>
  <section class="section container tour">
    <figure>
      <div data-slot="Screenshot: filter panel while typing, cropped to the panel" style="aspect-ratio: 16 / 9"></div>
      <figcaption>Filters run as you type.</figcaption>
    </figure>
    …two to four more figures…
  </section>
  <section class="section container"><h2>Limits and formats</h2><table>…</table></section>
</main>
```

```css
.hero--product { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: var(--space-3xl); align-items: center; padding-block: var(--space-3xl); }
.tour { display: grid; gap: var(--section); }
.tour figure > div { width: min(100%, 60rem); }
@media (max-width: 60rem) { .hero--product { grid-template-columns: 1fr; } }
```

*Origin: adapted from Hallmark (MIT, Copyright (c) 2026 Hallmark contributors), macrostructure 05 "Workbench".*
