# Broadside

Origin: adapted from Hallmark's Broadside theme (MIT, see CREDITS.md).

## Feel

A printer's bill: grained buff stock, near-black ink, tall wood-type capitals fitted line by line to
the measure, narrow small print, rules at one point or five, and one vermilion. It is loud because the
capitals are tall and the rules heavy, never because anything is drawn; photographs print plainly in
the ink, like the plate on a sale bill. Not a western pastiche, and not a soft cream editorial page.

## Best for

Auctions and sales, markets and fairs, flea markets, village fetes, one-night events, notices and
announcements, lots and tickets.

**Use it when the real material says so:** there is a real date, a real place, real lots or a real
programme, the facts a bill exists to carry. A brand that wants to look loud all year belongs in
Signal; a gig venue's weekly listings, in Overprint.

## Type

- **Display:** Six Caps 400, capitals, 0.02em, line height 0.92, for the h1, big figures and fitted
  lines. Fitted, not stepped: each line is its own element that never wraps (`white-space: nowrap`),
  sized in container query units to fill its column; stacked lines differ in size, like hand-set type.
- **Section heads:** Six Caps fitted to a narrower column, or Archivo Narrow 600 at `--step-3` in
  sentence case. Hallmark's Bevan slab is dropped: two families at most.
- **Text:** Archivo Narrow 400 at 17px, line height 1.5, measure 24em, in `--text-2`; 600 to stress.
- **Labels, captions, table heads, meta:** Archivo Narrow 500 a step smaller, sentence case,
  `--text-3`. Figures in a row are Archivo Narrow tabular.

## Colour

- `--bg` buff stock is most of the page; `--bg-2` wells and a band; `--bg-3` a pressed state.
  `--line` hairs between rows; `--line-2` is ink, for the heavy rules.
- `--accent` is ink, the same as `--text`: the main button is an ink block with buff type
  (`--on-accent`), links are ink, the focus ring is ink.
- `--vermilion` (extra) carries the colour: one whole fitted display line (its own element, never a
  word inside a head) or one figure a screen, and a link's hover.
- `--band` vermilion with `--on-band` buff type: one band a page, such as the form or the date. Outside
  it, vermilion stays under a twentieth of a screen.

## Surfaces

- Rules at one point or five, nothing between: a 5px ink rule above a section, a table or between two
  columns of the bill; 1px ink under a running head; 1px `--line` between rows.
- Square corners everywhere, no shadow. A frame is a double rule, a 5px ink border with a 1px ink
  keyline 3px inside it, round a well or a photograph.
- Bands: `--bg-2`, ink with buff type, or the vermilion band; two a page at most.
- Photographs: plain daylight documentary at eye level, the thing for sale whole and side-on, a detail
  at arm's length, nobody facing the lens. Printed in the ink on the stock (a duotone, ink to buff),
  square, in the double-rule frame, a fact in the caption; type never on one. Half the bill is type.
- Grain is the only texture: a faint speck of the stock, multiplied on buff and screened on ink, on
  bands, wells and photograph frames, never under running text.

## Sections without photographs

- **A timetable as a bill:** each day a column under a 5px rule, its name fitted in Six Caps, the hour
  in Archivo Narrow 600, the small print under a 1px rule; columns parted by 5px vertical rules.
- **A date or count fitted to the full measure:** in Six Caps, the one vermilion line of its screen,
  the small print beneath.
- **Particulars as rows:** a label left in Archivo Narrow 600, the fact right, hair rules between, a
  5px rule over the first; a fact not yet known prints as a muted slot, never invented.
- **A form on the vermilion band:** buff fields with an ink keyline, the ink block as its action.

## Variants

- **Bill** (the JSON's light): as above.
- **Inked** (the JSON's dark): ink stock, buff type, the vermilion lifted until it reads as text and
  becomes `--accent`; the band turns buff with ink type; the grain is screened.
- **Red-bill:** the page is the vermilion with buff ink (about 5.5:1); buff takes the controls.

## Motion

Still. A live figure updates in place; a fitted line fits once when the fonts load. No marquee, no
hover growth, no reveal.

## Not the default

Flat ink with heavy condensed display everywhere is cluster 5. Broadside's capitals are tall and light
wood type fitted line by line, not a heavy condensed face; the buff stock, the rules at one or five
points, the one vermilion and the real particulars carry it. No black boxes: one ink band at most.

## Never

- A ragged big line: fit it or cut it.
- A rule between one point and five.
- Rounded corners, or photographs in colour.
- Drawn gavels, stars, fleurons or western ornaments.
- A vermilion word inside a head.
