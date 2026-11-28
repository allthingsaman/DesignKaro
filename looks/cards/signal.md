# Signal

Takes ideas from Hallmark's Brutal theme (MIT, see CREDITS.md).

## Feel

A bold Swiss poster: off-white stock, near-black ink, huge wide Archivo heads set tight, one red
signal, one yellow band, and the programme printed like a bill in strong ruled tables, the date as
giant numerals. The grid is drawn: cells share their rules, and a number or a word set big inside a
box is the ornament. It is not a dark hacker page, a decorated zine or a sheet of black boxes.

## Best for

Events, conferences and festivals, music, theatre, workshops, sports clubs, gallery openings,
campaigns, agencies and startups with a point of view, streetwear.

**Use it when the real material says so:** the business has a real programme: dates, a line-up, a
schedule, a venue, prices. A brand that only wants to sound loud has nothing to print. A one-off
sale or fair belongs in Broadside; a gig venue's listings, in Overprint.

## Type

- **Headings:** Archivo 800 at width 112% (`font-stretch: 112%`), -0.02em, line height 0.95, sentence
  case. A statement or a cell's single word or number may be set in capitals at line height 1.0.
- **Text:** Archivo 400 at 17px, line height 1.5, in ink; item titles and strong words in 600.
- **Labels, captions, table heads:** Archivo 400 a step smaller, sentence case, `--text-3`.
- **Figures:** dates, times and counts in Archivo 800, `tabular-nums`. One family: the width axis
  (62 to 125) is the second voice, and a schedule's dense columns may set at 87.5%.

## Colour

- `--bg` off-white is most of the page; `--bg-2` a ruled band; `--bg-3` a pressed state.
- `--text` near-black ink, `--text-2` reading, `--text-3` captions. `--line` hairlines between rows;
  `--line-2` is ink, for every structural rule.
- `--accent` red is the signal: the main button (red fill, `--on-accent` type), link hover, the current
  item, one mark. Under a tenth of the page.
- `--band` yellow with `--on-band` ink: the one yellow band a page. From Brutal, yellow is only ever a
  fill under ink: the band, a chosen option, a `mark` in running text, a hovered row. Never type, a rule
  or a ring, and never on the same element as red.

## Surfaces

- Rules: `--rule` (2px) in ink opens a table or a schedule; 1px `--line` splits rows. Boxed cells
  share one 3px ink rule, never a doubled seam; a 2px and a 3px rule never touch.
- Zero radius, no shadow, soft or hard-offset. Depth is fill and border: bordered paper, an ink fill
  with paper type, or yellow under ink. Nothing floats above the paper.
- Bands: the yellow band, an ink band with paper type, or `--bg-2` ruled top and bottom; two at most.
- Photographs: the real event, people and place, cropped boldly. From Brutal, they print hard in the
  ink, tight and flush inside a 3px frame, or full-bleed where the page is loudest. Type meets a
  photograph only on a solid ink or paper block set flush against the frame, never a scrim. No
  texture, no ornament, no gradient.

## Sections without photographs

- **The schedule as a boxed table:** rows inside one 3px box, hairlines between, the time in 800 in its
  own cell, the act in 600 at title size; the current or hovered row fills yellow under its ink.
- **The date as giant numerals:** day and month set as large as the columns allow on a 2px rule, the
  city and venue in small print beneath.
- **Facts in boxed cells:** the real date, place, price and capacity as words or numbers in 800 inside
  cells that share their rules, one lead cell twice the size, one ink cell, a photograph flush in one.
- **The form as the grid:** fields as boxed cells, a choice as two big word cells that fill yellow when
  chosen, the red block to send.

## Variants

- **Signal** (the JSON's palette): red signal, yellow band. No dark version: a light sheet, black rules.
- **Brutal:** yellow is the only colour. The red leaves; the main button becomes an ink block
  (`.btn { background: var(--text); color: var(--bg); }`), yellow fills what is chosen or hovered, and
  the focus ring takes a deep olive `oklch(48% 0.1 110)`.

## Motion

Quiet. From Brutal, nothing glides: state flips in one frame, a button or a row inverts to ink with
paper type, a link fills yellow under its ink. At most one reveal: photographs wipe in once by
`clip-path`, below the first screen.

## Not the default

Flat ink, black boxes and heavy condensed display for any brand is cluster 5. Signal stays off it with
a wide face, not a condensed one; red and yellow that each have a job; one ink cell or band a screen,
the rest paper and rules; and a real programme in the tables. Black boxes everywhere is the tell.

## Never

- Soft shadows, hard-offset shadows or rounded corners.
- More than one accent at a time: red and yellow on one element, or red type on the yellow.
- Yellow as type, a rule or a focus ring; gradients, stickers, fleurons or layered offset stacks.
- Two rules where cells meet.
- Black paper, or ink fills on more than one cell or band a screen.
