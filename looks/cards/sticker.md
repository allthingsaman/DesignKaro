# Sticker

Origin: adapted from Hallmark's Sticker theme (MIT, see CREDITS.md).

## Feel

A print shop's sheet: warm off-white paper, warm black ink, heavy wide Bowlby One SC capitals over
Sofia Sans, hot pink and lime fills, and every raised thing edged in a thick white die-cut on a hard
offset shadow. It is loud and handmade because the depth is printed and the colours are fills, never
tints. It is not a soft pastel shop with blurred shadows, and not a cartoon toy page.

## Best for

Sticker and label shops, merch and print on demand, maker shops, vinyl stickers, packaging, craft
markets and gift shops.

**Use it when the real material says so:** the shop makes things it can photograph held up close (the
stickers, the labels, the packed order) and sells by facts it can set big: a price, a pack size, a
ship day, a free-shipping threshold. Until it has its own pictures, the fills carry the page. For
one drink with one colour, pick Halftone; for loud food or a record label, Carnival.

## Type

- **Display:** Bowlby One SC 400 (capitals by design), tracking 0.005em, line height 1.02. It is wide
  and heavy, so the hero head caps at 4.5rem and section heads at 3.25rem. Never a paragraph.
- **Figures:** prices, counts and step numbers in Bowlby; one figure on a fill may run to 12rem. It
  is the loudest thing the look owns, so one a screen.
- **Text:** Sofia Sans 400 at 17px, line height 1.5; 600 for strong words; `tabular-nums` on prices.
- **Labels, tags, captions, table heads:** Sofia Sans 700 at `--step--1`, sentence case, untracked,
  `--text-3`. No third face.

## Colour

- `--bg` warm off-white; `--bg-2` for a quiet band; `--bg-3` the brighter white of a raised card.
  `--text` warm black, `--text-2` and `--text-3` for the rest; `--line` the dashed divider.
- `--accent` hot pink, the fills that act: the main button, a price on a fill, the focus ring, a
  link's underline on hover. Always a fill with `--on-accent` white on it, never pink text on paper.
- `--band` and `--lime` (extra): the fills that mark (a tag, a count, a highlight, the one lime
  field), with ink type.
- `--white` (extra): the die-cut border, and nothing else.
- Colour in thirds: pink acts, lime marks, ink writes.

## Surfaces

- The die-cut: a raised surface (a card, a fill that holds a fact, a tag, a photograph, the main
  button) carries a 6px `--white` border and the hard `5px 6px 0` ink offset (`--shadow`). Surfaces
  that are the sheet itself (a table, a band) stay borderless, parted by a 2px dashed `--line`.
- A raised card may tilt between -6 and 6 degrees, never all one way; tables and inputs stay square.
- Corners: pills on buttons and tags (`--radius-1`), 18px on cards and inputs (`--radius-2`), 22px on
  photographs (`--radius-3`).
- The main button: a pink pill with a 5px white ring on the hard offset,
  `box-shadow: 0 0 0 5px var(--white), var(--shadow)`, beside a ghost pill with an inset 2px ink
  border. A chosen chip is ink-filled. Inputs take a 2px ink edge.
- Two bands a page at most: `--bg-2`, an ink band with paper type, or the lime field.
- Photographs: the product in use or held to the lens, close, colour kept loud, 22px corners inside
  the white die-cut, one a screen tilted 3 degrees or less. A tag may overlap a corner with a fact;
  type never sits on a picture. No texture anywhere: depth is the hard offset alone.

## Sections without photographs

- **Facts as die-cut fills:** a small set of real facts, each on a pink, lime, ink or white fill in
  Bowlby with one Sofia line, edged white on the hard shadow, tilted in alternate directions; the
  first carries the one big figure.
- **Steps as stuck-down cards:** only for a real sequence (how an order is made and shipped): three
  or four cards in a row, the numeral in Bowlby on a lime disc, overlapping the dashed rule beneath.
- **A working control on the lime field:** a stepper, a running total in Bowlby and a bar that fills
  toward the real threshold the brief gave, on a white die-cut card.
- **A statement on the ink band** in Bowlby, with one pink or lime tag stuck across its corner
  carrying the fact it argues.

## Variants

- **Sheet** (the JSON light): the tokens above.
- **Vinyl** (the JSON dark): a warm black ground, cards one step lighter, warm off-white ink. The pink
  lifts to lightness 68 and takes dark type; the lime and the white die-cut stay as they are.

## Motion

Quiet. Sticker physics on what can be clicked: on hover a raised surface lifts 2px and turns one
degree, on press it pushes down onto its shadow (a transform on `--dur-1` with an ease-out, the offset
shrinking in the same frame). Nothing moves on scroll.

## Never

- A soft blurred drop under a raised surface.
- A die-cut thinner than 4px, or in any colour but white.
- Pink text on the paper.
- Drawn stickers, mascots or doodles; the die-cut edges a real surface, a fact or a photograph.
- Every card tilted the same way, or a table that tilts.
- A photograph that only stands near the subject (a pencil pot, a stapler) instead of the product.
