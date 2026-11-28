# Furrow

Origin: adapted from Hallmark's Furrow theme (MIT, see CREDITS.md).

## Feel

Working records on the land: warm manila paper, near-black ink, Red Hat Display heads over Red Hat
Text, ruled lists, figures with their units, a real map of the place with records pinned where they
happened, tangerine (ear tag and baler twine) as the fill for the action, green for what is in date.
It is not a pastoral lifestyle page, not a glossy dashboard and not a sat-nav.

## Best for

Farm software, agriculture, livestock, crop records, land management, field service, inspections,
compliance records, fleet, rural businesses.

**Use it when the real material says so:** the product keeps records tied to real places (fields,
yards, sites) and units (hectares, millilitres, tag numbers, dates), and the owner can supply a real
map from their own records or open map data. A farm selling its produce takes Field; invoicing, Coral.

## Type

- **Headings:** Red Hat Display 600, `--tracking-display` (-0.035em), line height 1.0, sentence case;
  an offer's price at display size; an entry's time at `--step-4`, tabular.
- **Text:** Red Hat Text 400 at 17px, line height 1.55, `--measure` 29em; 500 for a row's title.
- **Labels, chips, tabs:** Red Hat Text 500 a step smaller, sentence case, never mono, never capitals.
- **Figures copied onto a form:** Red Hat Mono 400 and 500, tabular, a step smaller than the text
  beside them: dates, times, tag numbers, doses, batches, hectares. Mono is the material here only.
- Place names on the map in Red Hat Text 500, sentence case, set along their field.

## Colour

- `--bg` manila; `--bg-2` near-white for the notebook card and fields; `--bg-3` a deeper well.
- `--text` near-black, `--text-2` reading, `--text-3` labels; `--line` row hairlines, `--line-2` inputs.
- `--accent` the "in date" green, text-safe: links, the in-date chip's text, the focus ring.
- `--band` tangerine with ink `--on-band`: a fill that cannot be text. The main button takes it:
  `.btn { background: var(--band); color: var(--on-band); }`.
- `--tangerine` (extra, the same fill): the selected tab, the open pin, the holding's edge, one band.
- `--green` and `--green-soft` (extras): an in-date chip, soft fill and green text; an "in withdrawal"
  chip is an ink outline. `--sheet` (extra): the white of an exported record.

## Surfaces

- **The map:** a real map of the land, from the owner's records or open map data, drawn as vectors in
  the look's colours (field edges in ink, hedges in `--green`, the holding edged in tangerine); water
  or contours, where the data has them, take extra map colours declared in tokens.css. Pins in three
  shapes for the kinds of record, an ink tag beside each with its time; the open pin turns tangerine.
- **The notebook card:** `--bg-2` at 14px corners with `--shadow`, an ink head with the kind and the
  time, cells on an 8px notebook grid parted by 1px ink lines, 56px step keys at the foot.
- **An exported record:** a letter-folded sheet opened flat on `--sheet`, 3px corners, two fold lines.
- **Rules:** a 1px ink rule over a list, `--line` between rows, a 2px ink rule over a total. Only the
  card and the sheet lift.
- **Keys:** 6px corners, 48px tall; the main key tangerine with ink text, a lit inset top edge and a
  shaded inset bottom; the second key white with a 1px `--line` border. Fields hold their label inside
  at the top left, the value beneath, 52px tall; a figure field sets in mono.
- Photographs: the holding in ordinary weather at mid distance, natural, never golden hour; 10px
  corners, or full-bleed under an ink scrim. No texture.

## Sections without photographs

- **The day on the map:** entries pinned where they happened, one open as a notebook card.
- **The book as an index:** a ruled table on the white sheet, a segmented filter of the logs above,
  chips for in date and in withdrawal.
- **One day by the hour:** logs as rows against the hours, each entry a pin with its tag.
- **The bill on the tangerine band:** the price as ruled ink lines, a quiet crop of the real map behind.

## Variants

None in the theme and none in the JSON (no dark version). The theme's map loupe that follows the
pointer is left out: a cursor follower.

## Motion

Quiet. Once, in view: pins land in time order (transform and opacity), a movement draws as a dashed
route (clip-path), the card opens; keys sink 1px when pressed. Reduced motion or no JavaScript: the
pins down, one entry open.

## Not the default

Records software slides into the card kit: soft cards, stat tiles, coloured badges. What keeps Furrow
off it: the real map and the notebook card carry the page; figures sit with units in rows, not tiles;
chips exist only for real states. Without a real map and real records, choose another look.

## Never

- Tangerine as type; it is a fill with ink on it.
- Satellite tiles, pin-drop icons, or contours invented from noise (invented content).
- Mono on labels, chips or heads.
- A pastoral lifestyle photo shoot.
- A number without its unit.
