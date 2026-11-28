# Index first

The page is a list: of projects, pieces, episodes, events or documents, starting on the first
screen. No hero picture, no story before it. The navigation is the design.

## Use it when

- **Kinds of site:** a writer's or journalist's site, an architect's or studio's project list, a
  podcast's episodes, a venue's "what's on", a festival line-up, a documentation hub, an archive, a
  researcher's papers, a personal site with substance.
- **Material it needs:** ten or more real entries, each with two or three facts (title, date, type,
  place, client, length). Small thumbnails are a bonus, never required.
- **Not for:** a hard sell, a launch, a shop with prices (use Catalogue).

## Structure

1. **Header** · the name and the few real sections.
2. **Hero** · the h1 naming who and what ("Meera Iyer: essays and reporting on water"), a short line
   on the sort ("newest first", "2016 to 2026"), then the list begins on the same screen.
3. **The index** · rows parted by hairlines: the title as the link, then its facts in columns (year,
   type, place). The lead row may be larger. A filter or sort row above it only past about 20 rows.
4. **A second cut of the same material** · by topic, by year or by client, as a short table or list,
   for people who browse differently.
5. **Who it is** · two or three lines, a photo slot, the contact.
6. **Footer** · Colophon, or the subscribe field for a writer with a real newsletter.

The list is 6 to 40 rows on the home page; a full archive page holds the rest.

## Hero, nav and footer

- **Hero:** Index (`layout.md` § 3): a short line, then the list itself.
- **Nav:** Edge; Side rail for a portfolio; Search-led for a large archive or docs; Masthead for a
  publication; Minimal for one page.
- **Footer:** Colophon, Statement, Subscribe (only with a real newsletter) or Sitemap.

## Rhythm and spacing

- Rows 56 to 96px tall, the title at `--step-1` or `--step-2`, facts at `--step--1` in `--text-2`,
  numbers in tabular figures.
- Columns aligned across every row (a CSS grid per row with the same template, or a real table).
- One idea only: the list. Everything else on the page is short.

## On phones

- Each row becomes a small block: the title on its own line, the facts in one line beneath.
- Filters fold into a disclosure; the sort stays one tap.
- Row tap targets cover the whole row, at least 44px.

## AI tells it risks

- **Turning the list into a card grid with images and excerpts** → keep it a list; thumbnails small.
- **Invented entries to fill the list** → the real ones; a short real list beats a long fake one.
- **Hover effects that move the row** → a colour or underline change only.
- **Category pills in bright colours** → the category as plain text in a column.

## Skeleton

```html
<header class="site-header">…wordmark · Writing · About · Subscribe</header>
<main id="main" class="container">
  <section class="index-head">
    <h1>Meera Iyer: essays and reporting on water</h1>
    <p>Newest first.</p>
  </section>
  <ol role="list" class="index">
    <li class="index__row">
      <a href="/kaveri">Who owns the Kaveri</a>
      <span>Essay</span>
      <span><a data-slot="name of the publication">Scroll</a></span>
      <time datetime="2026-02">Feb 2026</time>
    </li>
    …
  </ol>
  <section class="section">…by topic: a short list…</section>
</main>
<footer class="site-footer container"><p>…name · email · year…</p></footer>
```

```css
.index-head { padding-block: var(--space-3xl) var(--space-xl); }
.index__row { display: grid; grid-template-columns: minmax(0, 6fr) minmax(0, 2fr) minmax(0, 2fr) minmax(0, 2fr); gap: var(--space-l); padding-block: var(--space-l); border-top: var(--rule) solid var(--line); align-items: baseline; }
.index__row > a { font-size: var(--step-1); }
.index__row :is(span, time) { font-size: var(--step--1); color: var(--text-2); font-variant-numeric: tabular-nums; }
@media (max-width: 40rem) { .index__row { grid-template-columns: 1fr auto; } .index__row > a { grid-column: 1 / -1; } }
```

*Origin: adapted from Hallmark (MIT, Copyright (c) 2026 Hallmark contributors), macrostructure 13 "Index-First".*
