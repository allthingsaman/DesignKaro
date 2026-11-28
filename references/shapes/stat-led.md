# Stat-led

The hero is one real figure with the line that says what it means. Every section after it backs
the figure up, explains it or qualifies it. The data is the story.

## Use it when

- **Kinds of site:** a nonprofit or public project reporting outcomes, a research group, a B2B
  service with measured results, a product whose speed or size is the point.
- **Material it needs:** three or more real figures, each with its unit, its source and the date it
  was measured. One of them must be strong enough to lead. `dk deal` only gives this shape for kinds
  that list it, and prints what it needs.
- **Not for:** a brief with no numbers, or with numbers nobody can source. A made-up figure is worse
  than no figure: pick another shape.

## Structure

1. **Header** · Edge or Minimal.
2. **Hero** · the lead figure at display size with tabular numerals, and beside it the h1 naming the
   organisation and where (`layout.md` § 3), the line that says what the figure means ("4 seconds.
   From the alert to the slow line of code."), the source in small type and the one action.
3. **How it was measured** · a short list or table: method, period, sample. This is what makes the
   figure believable.
4. **The supporting figures** · two to four more, each inside the sentence it proves, with its unit
   and source; or rows of a table when the numbers are the content. Never a strip of big numbers
   over one-word labels.
5. **What it means for the visitor** · a split or a product shot: the work behind the numbers.
6. **The action** · donate, get the report, start a trial, with one line of terms.
7. **Footer** · the sources once more as a short list, then the legal line.

## Hero, nav and footer

- **Hero:** Figure (`layout.md` § 3): the number is the biggest thing on the screen, never the only
  words.
- **Nav:** Edge, or Minimal for a one-page report.
- **Footer:** Statement, Colophon, or Sitemap for a large site.

## Rhythm and spacing

- Hairline rules (`--rule`, `--line`) between figure blocks; `font-variant-numeric: tabular-nums`
  everywhere numbers appear.
- The hero figure at `--step-6` or larger; supporting figures at `--step-4`; never more than one
  display-size number per screen.
- Quiet sections between the figure blocks: a paragraph of method, a table, a photo of the work.

## On phones

- The figure and its headline stack: number first, then the sentence, then the source.
- Supporting figures go to one column; each keeps its unit and source on the same block.
- Tables of results scroll inside their box with the first column fixed, or stack into rows.

## AI tells it risks

- **Invented or rounded-up numbers** ("10,000+ happy customers") → the user's figures with a source,
  or a different shape.
- **A row of three big numbers with tiny labels** → each figure gets a sentence and a source.
- **Counters ticking up from zero** → the figure is simply there. If it ever animates, the markup
  holds the final number and reduced motion shows it at once.
- **Charts as decoration** → a chart only where it shows a change the text talks about.

## Skeleton

```html
<main id="main">
  <section class="hero container figure-hero">
    <p class="big-figure"><span data-slot="the main outcome figure, with its unit">…</span></p>
    <div>
      <h1>Shiksha Trust: girls' schooling in rural Maharashtra</h1>
      <p class="lead">Girls in school this year who were not last year.</p>
      <p class="caption">Source: <a data-slot="link to the 2025 annual report">Annual report 2025</a>, audited.</p>
      <a class="btn" href="/give">Give to the next school</a>
    </div>
  </section>
  <section class="section container">
    <h2>How we count</h2>
    <table><caption>Method</caption>…period · schools · who checked…</table>
  </section>
  <section class="section container">
    <h2>What else changed</h2>
    <p>…each number inside the sentence it proves, with its source…</p>
    <table><caption>Outcomes by year</caption>…year · schools · girls enrolled · source…</table>
  </section>
</main>
```

```css
.figure-hero { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: var(--space-3xl); align-items: end; padding-block: var(--section); }
.big-figure { font-family: var(--font-display); font-size: var(--step-6); line-height: 1; font-variant-numeric: tabular-nums; }
.figure-hero .lead { font-size: var(--step-2); margin-block: var(--space-s); }
@media (max-width: 40rem) { .figure-hero { grid-template-columns: 1fr; gap: var(--space-l); } }
```

*Origin: adapted from Hallmark (MIT, Copyright (c) 2026 Hallmark contributors), macrostructure 04 "Stat-Led".*
