# Field

Takes ideas from Hallmark's Garden theme (MIT, see CREDITS.md).

## Feel

Grounded and outdoors: pale linen-green paper, forest ink, one moss signal, Zilla Slab heads with
old-style figures over Libre Franklin, hairlines, wide landscapes, and the place and the produce
photographed in daylight and true colour. Every neutral leans green, the fruit keeps its real colour
and every number carries its source. It is not a sage-and-slate wellness page and not a cream bookshop.

## Best for

Farms, orchards, apiaries and honey, cideries, nurseries and growers, nonprofits, sustainability,
conservation, landscape, outdoor gear, travel, schools, community groups, charities, energy.

**Use it when the real material says so:** the business has a real place outdoors and real facts
about it: photographs of its land in season, the months things happen, produce by batch with where and
when it was picked, a report with its sources. A grower who sells mostly from a café counter takes
Clay; a cidery whose story is the bottle in evening light takes Solstice; software for farm records
takes Furrow.

## Type

- **Headings:** Zilla Slab 600, `--tracking-display` (-0.01em), line height 1.1, sentence case, one
  weight for every head, never italic. Zilla Slab 500 sets item names in a list.
- **Figures (from Garden):** Zilla Slab's old-style figures (`oldstyle-nums`) for a number set large,
  an acreage or a count of hives at `--step-6`, descending below the line; heads keep lining figures.
- **Text:** Libre Franklin 400 at 17px, line height 1.6, `--measure` 30em, in `--text-2`; 600 for a
  strong word.
- **Labels, captions, lot codes, dates:** Libre Franklin 400 a step smaller, sentence case,
  `--text-3`. A photograph's caption is one fact a line, like a nursery label.
- **Tables:** Libre Franklin as served has neither old-style nor tabular figures, so figure columns
  set in Zilla Slab 500 with `lining-nums tabular-nums`, right-aligned. Garden's Vollkorn is not used.

## Colour

- `--bg` linen-green (hue 110) is most of the page; `--bg-2` wells and rows; `--bg-3` pressed states.
- `--text` forest ink for heads, `--text-2` reading, `--text-3` captions.
- `--line` hairlines between rows; `--line-2` the top of a table and the edge of a control.
- `--accent` moss under a twentieth of a screen: the main button (`--on-accent` text), a link's hover,
  the focus ring, one figure.
- `--band` deep forest with `--on-band`: one statement or the main action.
- **Quiet tints (from Garden):** a moss tint, `color-mix(in oklab, var(--accent) 11%, var(--bg))`,
  fills the open months of a season and may fill one band. A clay tint, a warm wash at about a tenth
  of `oklch(54% 0.14 46)`, declared in tokens.css as `--tint-clay` with a comment, may fill one band
  behind produce. Clay never touches a control, the nav or a head.

## Surfaces

- Nearly square: 2px on controls (`--radius-1`), 4px on photographs and wells, 6px on the largest
  surface. 1px rules. No shadow: depth is a paper step or a tint, never a bordered card.
- Two bands a page at most: a tint band, a `--bg-2` band or the forest band. Never a solid moss field.
- Photographs: wide (21:9 and 16:9), the place in its season, in daylight and true colour: the rows
  from the grass, fruit on the branch, hives at the field edge, hands and crates at the work; overcast
  or low sun, the produce never pushed past its real colour. 4px corners, a 1px `--line` outline. The
  headline sits beside a full-bleed landscape, not on it.
- Maps are real (the owner's own, or open map data), drawn in the ink and the moss. No texture.

## Sections without photographs

- **One figure, set large:** a real acreage or count in Zilla Slab old-style figures at `--step-6`,
  with the sentence it proves beside it and its source beneath. One figure, not a strip of three.
- **The season as a ruled strip (from Garden):** twelve months in one hairline row, the open ones on
  the moss tint with what happens in them (blossom, picking, pressing), the rest left as paper; the
  hours and the address below as two-column rows.
- **What is in now, batch by batch:** hairline rows, the name in Zilla Slab 500 at `--step-1`, a line
  of provenance (the field, the picking date, the batch), the price in tabular figures at the right; a
  missing fact stays a marked slot.
- **Facts with their sources:** a short ruled list of claims, each with its source and year in
  `--text-3`, on a `--bg-2` band.

## Variants

None ship in the JSON (no dark version), and Garden has none. Two dials: the clay tint band on or off;
the season strip on the moss tint or left as ruled paper.

## Motion

Quiet. A route or map line draws once when it comes into view, by a clip-path wipe along its length,
and is simply drawn with reduced motion or without JavaScript. Otherwise only state: an underline
turns moss, the main button darkens one step.

## Never

- Leaf icons, globe illustrations or stock volunteers.
- Bright lime green or a cool teal; the moss stays calm at hue 150.
- Grey or slate paper; every neutral leans green.
- A number without its source, or a strip of big numbers over one-word labels.
- Produce styled on white or a staged picnic; the place is a working one.
