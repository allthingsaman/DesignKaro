# Hum

Origin: adapted from Hallmark's Hum theme (MIT, see CREDITS.md).

## Feel

Cut paper made by hand, cheerful without turning childish: cream paper pulled toward pear, sheets
torn along an edge so a pale core shows, card-stock buttons you can press down, all lit from the top
left. One rounded face, Chillax, runs from head to label in a blue-black ink; its single-storey a
and g read like an early reader's page. Three colours never blend: pear for the action, blue for
links, coral for one loud moment; mint means growth. It is not a pastel nursery template, not a
rainbow page and not clip-art.

## Best for

Habit and practice apps, learning apps, reading clubs, products for kids and families, schools,
puzzles, streaks, small communities.

**Use it when the real material says so:** there is a real product with real moments to show (a
lesson, a streak, a puzzle, a finished book) and daylight photographs of it in use. A product for
grown-ups at work should pick Meridian; medicines, carers or elderly users, Dose.

## Type

- **Headings:** Chillax 600, tracking -0.03em, line height 1.04, sentence case.
- **Text:** Chillax 500 at 18px, line height 1.5, in `--text-2`; 600 for strong words. Two weights in
  all. Emphasis in running text may be a pear highlighter band behind the words, never in a head.
- **Labels, captions, units:** Chillax 500 at `--step--1`, sentence case, `--text-3`.
- **Figures:** a streak or a count at `--step-5` or larger in 600, its unit beneath at `--step-1`.
- **Swaps:** Chillax comes from Fontshare; Hallmark's Geist Mono (an AI-default face) is dropped.

## Colour

- `--bg` cream pulled toward pear (hue 95) for most of the page; `--bg-2` and `--bg-3` for quiet
  bands and wells. `--card` (extra): the card-stock face of a button, a tile or a sheet.
- `--text` blue-black for heads, `--text-2` for reading, `--text-3` for captions.
- `--accent` the link blue: links, the focus ring, a chosen tab's underline.
- `--band` and `--pear` (extra): the pear fill with ink type, for the main button and the one pear
  field. `--pear-deep` (extra) is the solid edge under the pear button:
  `.btn { background: var(--band); color: var(--on-band); box-shadow: 0 5px 0 var(--pear-deep); }`
- `--coral` (extra): one loud fill a page (an offer, a new card). `--mint` (extra): growth only (a
  streak that grew, a finished step).
- Each colour keeps its job. A chosen pill is ink with paper type.

## Surfaces

- Round everywhere: `--radius-1` 14px on inputs, `--radius-2` 16px on card-stock buttons and tiles,
  `--radius-3` 24px on sheets and photographs (28 to 32px for a children's product). No square corner.
- Torn edges: a band, a sheet or a photograph may end in a `clip-path` polygon with an irregular
  edge, a pale `--card` strip a pixel proud beneath it as the paper's core. The torn edge is this
  look's one texture: no grain or fibre wash on top.
- Light from the top left: the soft two-layer `--shadow` falls down and right under a card or a
  sheet. Never a shadow that falls up or left, never a border and a shadow together.
- Card-stock controls: 54px tall, an inset highlight on top and a solid 5px edge below (`--pear-deep`
  under the pear button, `--line` under a `--card` button). Inputs 52px, a 1px `--line-2` border.
- Two bands a page at most: `--bg-2`, a torn ink sheet with paper type, or the pear field.
- Photographs: bright daylight at a child's height, never a face to the lens; torn on one edge, one
  or two a page.

## Sections without photographs

- **The product as card stock:** the app's own moment built large (a word puzzle, a lesson card), its
  pieces as card-stock tiles on a torn strip, each pressed tile turning to its colour.
- **Growth in mint:** the product's real progress view (a streak, pages read) as mint fills on a torn
  paper strip, switched between states by a row of pills; real numbers or a marked slot.
- **Figures on the pear field:** three or four real numbers at display size in ink on one pear sheet,
  each unit beneath in 500.
- **A choice as pills:** a working control on the real facts (an age, minutes a day), the answer a
  sentence with its key value in a pear highlighter band.

## Variants

None in the theme, and the JSON ships light only. The one dial: 28 to 32px corners for children.

## Motion

Quiet. Hallmark's springy easing is removed (bouncy UI is an AI tell): every control settles with an
ease-out on `--dur-1`. Build the solid edge as a slab that stays put under the face, so only the face
moves: on hover it rises 2px, on press it drops 4px onto the edge (a transform). A pressed tile turns
to its colour. Nothing scales. With reduced motion or no script, the end state.

## Never

- A serif, a square corner or pure white paper.
- Springy or bouncy motion, or a `scale()` on hover.
- A gradient between the colours, or a rainbow ground.
- Emoji, stock icons or drawn characters; type, paper and the product carry it.
- A clean vector edge on a torn sheet, or a shadow that falls up or left.
- Drawn hills, plants or scenery behind the product.
