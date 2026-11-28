# Almanac

Origin: adapted from Hallmark's Almanac theme (MIT, see CREDITS.md).

## Feel

A reference book: cool slate stock, a pale printed sheet laid on it, blue-black ink, a grotesque
for heads over a reading serif, mono figures lined up to the decimal, rules in two weights, one deep
magenta kept small. The rules and the numerals carry the authority, not colour or ornament. It is
not a dashboard on grey and not a warm editorial page.

## Best for

Handbooks, field guides, yearbooks, catalogues, datasets, directories, specifications, tide tables.

**Use it when the real material says so:** the business has real tables, figures, editions or
records that visitors read and compare (a tide table, a price list by edition, a dataset with a
source). A business that only wants to look serious has no use for it: pick Ledger.

## Type

- **Headings:** Hanken Grotesk 600, `--tracking-display` (-0.02em), line height 1.05, sentence case.
  The hero head may tighten to -0.035em at line height 0.95. The serif never sets a head.
- **Text:** STIX Two Text 400 and 500 at 18px, line height 1.55, in `--text-2`. Italic only for
  emphasis inside a paragraph.
- **Labels, captions, table heads:** STIX Two Text 500 one step smaller (`--step--1`), sentence
  case, `--text-3`. Never mono, never capitals.
- **Figures:** JetBrains Mono 400 and 500 (`--font-mono`), `tabular-nums`, right-aligned in a
  column, decimals lined up. Mono sets numerals and nothing else; one lone figure (a price, a count)
  may run to `--step-5` in 500 at -0.04em.
- **Swaps:** Hallmark set prose in Newsreader and figures in IBM Plex Mono. Both are now AI-default
  faces, so STIX Two Text (made for scientific publishing) and JetBrains Mono take their places.

## Colour

- `--bg` slate stock (lightness 84) is most of the page; `--bg-2` for wells and alternate rows;
  `--bg-3` only for a pressed state.
- `--sheet` (extra): the pale printed page laid on the slate, with a 2px ink rule at its head. The
  product's own pages and tables sit on it, never a paragraph.
- `--text` blue-black for heads, `--text-2` for reading, `--text-3` for captions and meta.
- `--line` hairlines between rows; `--line-2` the one firm 2px line under a head or a table head.
- `--accent` magenta under a twentieth of a screen: the main button, link underlines, the one
  series a chart argues from, one row a table points at.
- `--band` the ink band with `--on-band` (sheet colour) text; one a page.

## Surfaces

- Two rule weights only: 1px `--line` between rows and divisions, 2px `--line-2` under a head.
- Square corners on every surface, 2px at most on a control (`--radius-1`). No boxed cards, no
  shadows: depth is a rule and a paper step.
- Two bands a page at most: a `--bg-2` band, or the ink band. Never a magenta field.
- Photographs: the subject at working distance (a harbour at low water, a slipway, the sea under
  weather), flat overcast or first light, no face to the lens. Square, an inset 1px `--line-2`
  outline, a caption beneath that carries a fact. Type never sits on a photograph.
- No texture.

## Sections without photographs

- **The table as the page:** a dated head over a 2px rule, row names in the serif, times and
  heights in mono right-aligned, one row in magenta where the page points. It can carry a hero alone.
- **One chart, set large:** a single series in magenta at 2px across the full width, off-hours
  shaded in paper steps, every turning point labelled in mono.
- **The file on the ink band:** a header row and a handful of real sample lines in mono, column
  names in magenta, a caption saying what the full file holds.
- **Editions or plans compared:** a table of two or three columns, the firm rule under the head,
  prices as mono figures, the actions in the last row.

## Variants

None in the theme. For the same exactness on white paper, use Ledger; for a newspaper, Newsprint.

## Motion

Still. Only state moves: a linked row tints on hover, a link's underline thickens. No reveal, no
count-up, no marquee.

## Not the default

Two rule weights and square corners are close to the broadsheet default. What saves it is the slate
stock with the pale sheet laid on it and the mono figures in real tables. Without real tables it is
only hairlines: choose another look.

## Never

- A hot pink or violet; the magenta stays deep (lightness about 40, hue 350).
- Warm or white paper; the slate is always tinted.
- Boxed cards or drop shadows.
- A giant count as the hero, a page of small charts, or one mark per day.
- A decorative wave or line behind the type; a curve appears only as a chart with its axes.
- Proportional figures in a column.
