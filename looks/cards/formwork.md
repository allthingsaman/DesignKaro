# Formwork

Origin: adapted from Hallmark's Formwork theme (MIT, see CREDITS.md).

## Feel

A site office: warm grey concrete for paper, near-black ink, Oswald 700 capitals over Archivo, square
cast edges, hard shadows and one safety orange. It feels heavy and exact because the surface is poured,
every edge is straight and the photographs show the concrete itself in black and white, so the orange
is the only colour. It is not a black-and-yellow hazard page and not a glossy architecture portfolio.

## Best for

Contractors and builders, concrete and civil engineering, construction companies, foundries, welding
and fabrication, workshops, skateparks, hardware and industrial suppliers.

**Use it when the real material says so:** the business pours, casts, welds or builds, and has real
photographs of the work and real measurements (a depth, a radius, a week on site). A brand that only
wants to look tough has no use for it; drawings and plans belong in Blueprint.

## Type

- **Headings:** Oswald 700, capitals, -0.005em, line height 1.0 to 1.05 (0.9 only on a line that
  cannot wrap). Condensed, so section heads take a step up; a lone figure may run very large.
- **Text:** Archivo 400 and 500 at 17px, line height 1.5, in `--text-2`.
- **Figures:** Archivo at width 75 (`font-stretch: 75%`) 500, tabular, for a radius in millimetres, a
  depth, a week. It replaces Hallmark's Archivo Narrow, so the page keeps two families.
- **Labels, captions, table heads:** Archivo 500 a step smaller, sentence case, untracked. Buttons
  follow the display in Oswald capitals, untracked. No mono.

## Colour

- `--bg` concrete is most of the page; `--bg-2` a darker pour for a band; `--bg-3` a pressed state.
- `--text` near-black ink, `--text-2` reading, `--text-3` meta, which sits on `--bg` and `--bg-2`
  only; on anything darker the text is ink. `--line` rows; `--line-2` ink rules and borders.
- `--band` and `--orange` (extra) are the safety orange, a fill with ink type that cannot itself be
  text. The main button takes it on a hard edge in `--orange-deep` (extra):
  `.btn { background: var(--band); color: var(--on-band); box-shadow: 0 3px 0 var(--orange-deep); }`.
- `--accent` is a deep burnt orange that passes as text on the concrete: a link's hover, a figure in
  running text, the focus ring. `--plate` (extra) is the lighter cast plate.
- Orange stays under a twentieth of a screen: the main control, one figure, the focus ring.

## Surfaces

- Rules: `--rule` (2px) in ink across the top of a section or a table; 1px `--line` between rows.
  Radius 0 everywhere: concrete is cast against straight boards.
- Depth is cast, never soft: a plate is `--plate` with a 2px ink border and the hard `--shadow`
  (`6px 6px 0` in ink), one or two a page. Nothing is blurred.
- Bands: `--bg-2` or one ink band with plate-coloured type; two a page at most.
- Photographs: concrete close and at work in hard daylight (board-marked walls, the pour and the float,
  coping and edges, a worker or skater from behind). Hard black and white, square in a 2px ink frame,
  no shadow, a caption beneath; type on one only over an ink scrim from its edge.
- Grain: a faint speck across the whole paper (opacity about 0.05, faint enough to sit under text),
  multiplied, screened on the night pour. It is what makes the paper read as cast.

## Sections without photographs

- **A figure cast as a plate:** one real count in Oswald set very large on a plate with the hard
  shadow, its unit and what it counts in Archivo beside it.
- **Steps as a pour sequence:** three or four real stages under a 2px rule, each an Oswald numeral, a
  one-word stage and one plain line, thin verticals between.
- **Two plates compared:** two audiences or two jobs, rows on hairlines, orange on the one action.
- **A statement on the ink band:** one line of Oswald capitals at display size in `--plate` on ink.

## Variants

- **Cast** (the JSON's light): as above.
- **Night pour** (the JSON's dark): a dark grey ground, pale ink, the orange lifted so it also passes as
  text, the plate a lighter step, the grain screened.
- **Drawing:** tracing paper `oklch(95% 0.012 85)` under blue-black ink `oklch(22% 0.02 260)`, no grain,
  a red `oklch(58% 0.21 30)` in place of the orange as the fill under ink; for a fabricator's drawings.

## Motion

Still. A control presses in over `--dur-1`: the main button moves down 3px (`transform`) as its edge
closes. State lands at once. Nothing on scroll, nothing ambient.

## Not the default

Flat ink, black boxes and heavy condensed display for any brand is cluster 5. Formwork stays off it
with the concrete paper (neither white nor black), the light plate on its hard shadow only once or
twice, real photographs of the concrete, measurements with units, and orange on three things only.

## Never

- Rounded corners, blurred shadows, or drawn board seams, tie holes, cracks or hazard stripes.
- Colour photographs beside the orange.
- Oswald in lowercase or a light weight.
- Safety orange as text, or as a full-width band.
- More than two plates on a screen.
