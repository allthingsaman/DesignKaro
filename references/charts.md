# Charts

A chart answers one question. Generated charts decorate a page with colour and curves; designed charts
make one point, label it where the eye already is, and stay honest about scale. Every number in a chart
is real (the brief's "Real" line or the product's own data), or the chart is a slot.

## Pick the form from the question

| The question | The form |
|---|---|
| How much is one value? | the number in a sentence, or a figure with label, unit, period and comparison; never a one-bar chart or a gauge |
| How do 2 to 7 things compare? | horizontal bars, sorted by value unless the order means something, labelled at the bar end |
| How did it change over time? | a line (continuous) or columns (a few discrete periods); four lines at most, otherwise small multiples |
| What share of the whole? | one 100% stacked bar, or bars of shares; a pie only for two or three slices labelled on the slice |
| How are values spread? | a histogram or a dot plot; a box plot only for an expert audience |
| Do two measures move together? | a scatter plot with the outliers named |
| Where? | a map only when place is the point; otherwise a sorted bar |
| Exact values to look up | a table |
| More than about 7 categories | a sorted bar list or a table; more colours is not an answer |

## One message per chart

- **The title says the finding:** "Orders doubled after the March menu change", not "Orders by month".
  A line under it says what is counted, the unit, the period and the source.
- **One series argues:** it gets `--accent`; context series are `--line-2` or `--text-3`.
- **Annotate the moment that matters:** one or two labels or a thin rule at the event, in words.
- **Cut the rest:** no background panels, borders, 3D or shadows; 3 to 5 horizontal gridlines in
  `--line`, 1px, solid; no vertical gridlines on time; the baseline in `--line-2`.

## Labels over legends

- Label lines at their right end and bars at their end. A legend only when direct labels would collide,
  then above the chart, in the same order as the data.
- Label text in `--text-2` (values in `--text`); colour the mark, not the words, unless coloured text
  passes 4.5:1.
- Tabular figures on every number (`font-variant-numeric: tabular-nums`): axes, labels, tooltips.
- The body face at `--step--1`, never under 13px. Units once, in the title or the axis title.
- Short numbers with the audience's grouping: `Intl.NumberFormat('en-IN', { notation: 'compact' })`
  gives 12L and 12Cr; `'en-GB'` gives 1.2M.

## Honest axes

- **Bars and areas start at zero.** Always.
- A line may start above zero when the variation is the point; say so on the chart ("axis starts at
  94%") and never let a small change look dramatic.
- **One y-axis.** Two measures with different units get two charts stacked on the same x-axis.
- **Time is spaced as time:** a missing month is a gap, not closed up.
- Small multiples share one scale, unless labelled "scales differ".
- Show uncertainty where it exists (a range band in a 12% tint, "n = 48").
- Sample data appears only inside a product sample and is labelled "Sample data" on the chart.

## Colour

- **Highlight and greys** first: one accent series, everything else neutral.
- **Several series that all matter:** at most four or five, declared as chart tokens in `tokens.css`
  with a comment (`--chart-1 … --chart-4`), in the look's lightness and chroma range
  (`colour.md` § Colours beyond the look). For ordered series, a lightness ramp on the accent's hue,
  12 to 15 points of lightness apart, chroma held.
- **Sequential** (a heat map): one hue, lightness steps. **Diverging:** two hues around a neutral middle.
- **Colour-blind safe:** never red against green as the only difference; neighbours at least 15 points
  of lightness apart; add shape, dash or a direct label. Check with Chrome DevTools > Rendering >
  Emulate vision deficiencies.
- **Contrast:** marks 3:1 against the background (WCAG 1.4.11), text 4.5:1.
- **Dark:** marks lighter and slightly less colourful, gridlines from the dark `--line`, no glow
  (`dark-mode.md`). Read colours from the tokens at draw time (`getComputedStyle`) and redraw when the
  scheme changes.
- **Fills are flat:** an area is one tint at 10 to 15% opacity, never a gradient.

## Marks

- **Bars:** the gap 25 to 40% of the bar's thickness; square ends, or a 2px radius at the data end only.
- **Lines:** 2px for the argued series, 1.5px for context; round joins; markers only on labelled points.
- **Sparklines:** only inside a table or a sentence, only on real series, no axes, one colour, the last
  value written beside them.
- **Small multiples:** a grid of 2 to 4 columns, one shared scale, labels once; clearer than eight
  lines on one chart.

## When a table is better

When people look up or compare exact values, give a table (`components.md` § Tables). A chart that
needs its numbers too gets the table under it: `<details><summary>Show the numbers</summary>`.

## Inline SVG for simple charts

For one to three charts of fixed data, draw them at build time: no library, no script, complete
without JavaScript, crisp at any size.

```html
<figure class="chart">
  <figcaption><strong>Weekend orders more than doubled from July to October</strong>
    <span>Orders per day, July to October 2026, from the shop's till</span></figcaption>
  <svg viewBox="0 0 680 240" role="img" aria-labelledby="c1-sum">
    <title id="c1-sum">Weekend orders rose from 40 to 96 a day; weekday orders stayed near 60.</title>
    <g class="grid"><line x1="40" x2="560" y1="200" y2="200"/><line x1="40" x2="560" y1="120" y2="120"/><line x1="40" x2="560" y1="40" y2="40"/></g>
    <polyline class="series" points="40,120 213,119 386,116 560,123"/>
    <polyline class="series is-hi" points="40,147 213,119 386,93 560,72"/>
    <text x="566" y="76" class="label">Weekends 96</text><text x="566" y="127" class="label">Weekdays 58</text>
  </svg>
  <details><summary>Show the numbers</summary><table>…</table></details>
</figure>
```
```css
.chart svg { inline-size: 100%; block-size: auto; overflow: visible; font-variant-numeric: tabular-nums; }
.chart .grid line { stroke: var(--line); stroke-width: 1; vector-effect: non-scaling-stroke; }
.chart .series { fill: none; stroke: var(--line-2); stroke-width: 1.5; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
.chart .series.is-hi { stroke: var(--accent); stroke-width: 2; }
.chart .label { fill: var(--text-2); font-size: var(--step--1); }
```

Leave room on the right for end labels (`viewBox` wider than the plot), and on phones let the figure
scroll sideways in its own box rather than shrink labels under 13px.

## Accessible charts

- The title states the finding; the `<title>` or a sentence under the chart gives the key numbers.
- SVG: `role="img"` with `aria-labelledby`. Canvas (Chart.js, ECharts): `role="img"` and an
  `aria-label` on the `<canvas>`, fallback text inside it, and the data table beside it.
- Tooltips are extras, never the only way to read a value; the table holds every value.
- Motion: none at `still`; at most one 400ms draw on first view, off under reduced motion
  (Chart.js `animation: false`). Never animate a count-up of a figure.
- Without JavaScript: inline SVG shows; a script-drawn chart shows its HTML table until it draws.

## Which library

- **Inline SVG or HTML bars:** fixed data, a few charts. 0 KB.
- **Observable Plot** (with D3): analysis-style charts in SVG with good defaults and little code.
- **Chart.js:** interactive charts on canvas, tooltips, a dashboard of a few charts.
- **ECharts:** large data, maps, many chart types; SVG or canvas renderer; built-in `aria` and patterns.
- **D3:** a bespoke chart nothing else draws.
Install lines and what changed lately: `libraries.md`. Whatever the library, switch off its default
palette, gradients, shadows and animation, and feed it the tokens.

## Chart tells

3D bars and pies; gradient fills and glowing lines; a donut wall or a row of gauges; dual y-axes; a
rainbow palette; decorative sparklines; legends far from the data; a pie with nine slices; tooltips as
the only labels; a chart in a card in a card; titles that name the metric but not the finding; every
chart in a different library's default look; a count-up animation of an invented figure.

*Origin: adapted from Hallmark (MIT, Copyright (c) 2026 Hallmark contributors), references/data-viz.md.*
