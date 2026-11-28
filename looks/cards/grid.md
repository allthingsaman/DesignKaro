# Grid

Origin: adapted from Hallmark's Grid theme (MIT, see CREDITS.md).

## Feel

Swiss style as practised now: a white sheet, blue-black ink, one neo-grotesque in two optical cuts,
and two flat colours with separate jobs, an ultramarine that floods fields and a Swiss red that
marks the one chosen thing. Structure comes from the column system: type hung from column lines,
fields that start and stop on them, jumps of three or four steps in scale, white held on purpose.
Not a poster pastiche, not a red-and-black template.

## Best for

Brand identities and design programmes, wayfinding and signage, museums, institutions and archives,
collections, type specimens, exhibition design.

**Use it when the real material says so:** the client has a real system to show (an identity and its
rules, a signage programme, a collection with its index) and pictures of print and its tools. A
brand that only wants to look Swiss gets a template: pick Gallery for a portfolio, Studio for a
studio's case studies.

## Type

- **Headings:** Radio Canada Big 700, sentence case, `--tracking-display` (-0.035em), line height
  0.95 (0.9 at poster size, 1.0 for section heads); flush left on a column line, never centred.
- **Poster scale:** once a site, the poster head may run past `--step-6` (about 10vw, at most 10rem)
  at -0.045em. Figures and index letters may run larger than any head; a statement sets at 400.
- **Text:** Radio Canada 400 at 17px, line height 1.5, measure 30.5em; 500 for strong.
- **Labels, captions, navigation:** Radio Canada 500 a step smaller, sentence case, untracked.
- **Wordmark:** the name in two lines at one size, the first word at 700, the second at 400, beside
  a square of `--mark` exactly two lines tall.
- **Swaps:** none. The theme's head that changes colour over a field is dropped (one colour).

## Colour

- `--bg` white sheet (lightness 97.5); `--bg-2` wells and the photographs' ground; `--bg-3` pressed.
- `--text` blue-black (hue 266) for type; `--text-2` reading; `--text-3` labels.
- `--accent` is the ink: the main button is an ink block with paper text, 52px tall, the same on
  paper and on a field. A second action is text with a 1px underline that turns red on hover.
- `--band` and `--field` (extra): the ultramarine (hue 266, lightness 44), the flood a section is
  printed on, with paper type (`--on-band`); inside it `--focus` becomes the paper colour.
- `--mark` (extra): the Swiss red (hue 29), only for what is chosen or current (a letter, a year, a
  hovered link) and for `::selection`. Never on the ultramarine.
- `--line` hairlines, only between table rows and under an input.

## Surfaces

- No strokes: sections part by space, a change of paper or a field, never a rule. Radius 0, no
  shadow; depth is scale and colour. A well is `--bg-2` with no border.
- Fields: ultramarine, two a page at most, edge to edge or from a column line off the page, abutting
  white; two never touch. Red never floods a field.
- Photographs: frontal in even light, of print and its tools (type, presses, drawers), a duotone in
  the blue-black on `--bg-2`; square, both edges on column lines.
- No texture: the white is the material.

## Sections without photographs

- **The field sheet:** a poster head hung from column 1 on the white, a field from a later column
  line off the page beside it, one real figure set large at its foot.
- **The index as a specimen:** letters, decades or names at display size as a ragged line of
  buttons; the chosen one turns red and repeats at full height beside the line.
- **A field that holds a control:** a range or a choice on the ultramarine, its value at poster
  scale in paper type, changing as it moves; inputs there are type over a hairline.
- **A statement hung asymmetric:** one sentence at statement size from column 3 or 4, white to its
  left, its key nouns as links.

## Variants

None in the theme, and no dark version.

## Motion

Still. State only: a letter or link turns red, a value at poster scale swaps in place. No reveal.

## Not the default

Red and black on white with a heavy grotesque is the Swiss template, and flat ink with black boxes a
2026 default. Grid is carried by the column system and the ultramarine fields; red is one mark, the
ink stays in type and one button, and nothing is a black box.

## Never

- Rules above sections, strokes round controls, or boxed cards.
- Red on the ultramarine, two fields touching, or a second blue.
- A centred head or a centred block of text.
- A lowercase or all-capitals head.
- A photograph in colour, framed, toned in a field colour, or under type.
