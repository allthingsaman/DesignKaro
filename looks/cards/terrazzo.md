# Terrazzo

Origin: adapted from Hallmark's Terrazzo theme (MIT, see CREDITS.md).

## Feel

A materials library's spec sheet: off-white paper, near-black ink, wide Archivo heads over a plain
Onest body, JetBrains Mono for codes and millimetres, and white cards ruled in 2px ink over a hard
offset, holding the surfaces themselves photographed flat-on and close. Controls are ink; colour
arrives only in the stone, timber and glaze the photographs show, and rust marks a code. Organised
like a sample drawer, read like a specification. Not a pastel lifestyle page, not confetti.

## Best for

Materials libraries, tile and stone suppliers, surfaces, showrooms and samples, interiors suppliers,
flooring, joinery, specification.

**Use it when the real material says so:** the business has a real range with codes, sizes and
finishes, and a photograph of each surface flat-on in even light. A brand with only lifestyle
pictures has nothing for the spec sheet: pick Atelier for made objects with wall labels, Ivory for a
showroom told through rooms.

## Type

- **Headings:** Archivo 700 at width 125 (`font-stretch: 125%`), `--tracking-display` (-0.025em),
  line height 1.0, sentence case. The face sets wide, so heads stay short rather than drop a step; a
  figure at display size takes -0.04em. Never 800.
- **Text:** Onest 400 at 17px, line height 1.5, measure 31em; 500 for strong and a surface's name.
- **Labels, captions, table heads:** Onest 500 a step smaller, sentence case, untracked.
- **Codes and measures:** JetBrains Mono 500 for a sample code, a size in millimetres, a count in a
  table (real ones only), the size of the text beside it; never a label or a head.
- **Swaps:** Archivo at width 125 replaces Syne (an AI default) and keeps the wide stance.

## Colour

- `--bg` off-white (lightness 96, hue 82); `--bg-2` a quiet band; `--bg-3` the cards' hard offset.
- `--text` near-black for heads; `--text-2` reading; `--text-3` family and finish.
- `--line` hairlines between rows; `--line-2` is the ink itself, for 2px rules and card borders.
- `--accent` is the ink: the main button is an ink block with paper text, the second a 2px inset ink
  outline. On the ink band the button turns `--plate` with ink text.
- `--plate` (extra): the white of the cards and inputs.
- `--rust` (extra): a sample code, a selected chip, a link's hover underline, the focus ring
  (`--focus: var(--rust)`). `--rust-soft` (extra): the fill of a hovered or selected row.
- `--band` the ink band with paper text, once a page.

## Surfaces

- Rules: 2px ink atop a table, along a band and round a card; 1px `--line` between rows. Radius 0.
- Cards: `--plate` in a 2px ink border over the hard offset (`--shadow`, 14px of `--bg-3`, no blur),
  the page's one container; a linked card's offset turns ink on hover.
- Two bands a page at most: the ink band or a `--bg-2` band; never a coloured field.
- Photographs: the surface itself, flat-on and close in even daylight, so grain, chips, veins and
  joints read near one to one; a set of four at one ratio, true colour, each edge to edge in a card
  with its family and finish captioned beneath. Never a background, never under type.
- No texture and nothing drawn: the surfaces in the photographs are the pattern.

## Sections without photographs

- **The specification table:** the range under a 2px ink rule, code and size in mono, the name in
  Onest 500 at `--step-1`, family and finish in `--text-3`; a selected row takes `--rust-soft`.
- **Finishes compared:** the range's real finishes as a ruled table against what each suits, in
  words; no drawn swatches.
- **Steps on rules:** how to order samples as a real ordered list on hairlines, each numeral in
  Archivo at `--step-3`, the stage in Onest 500 with one line beside it.
- **The request as a card:** the sample request on a white card with its offset, square inputs on
  `--plate`, choices as square cells joined edge to edge, the checked cell ink with paper text.

## Variants

- **Black (the JSON dark):** near-black ground, bone ink, cards still white, rust lifted to
  lightness 68, a dark `--rust-soft`; the main button bone and the band white, both with ink text.
- **Stone:** a warm grey ground (about `oklch(85% 0.012 80)`) under the same ink, rust and ink
  controls. Not in the JSON: run `dk looks contrast`, and keep rust codes on the white cards there.
- The theme's one big number on the ink band is left out (a giant count as a section).

## Motion

Still. A linked card's offset turns ink (`--dur-1`); a filtered row leaves without animation.

## Never

- Drawn chips, specks or confetti; a surface's colour comes from its photograph.
- A photograph as a background or under type.
- A coloured button on the off-white.
- Rounded corners on a card, a control or a photograph.
- A hard offset on anything but the cards.
