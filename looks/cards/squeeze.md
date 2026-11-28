# Squeeze

Origin: adapted from Hallmark's Squeeze theme (MIT, see CREDITS.md).

## Feel

A market stall in colour: a forest-green ground with real chroma, warm white ink, Gabarito's round
heavy heads and figures over a sturdy Manrope, soft tiles one green lighter or deeper, fruit
photographed bright and close, peach controls and one warm-white card. The green is the whole page
and the fruit is the colour on it; a price or a delivery day set huge is as much the material as a
crate of fruit. It is not a neutral grocery template with a green button, and not an organic label
in serif and kraft.

## Best for

Fruit and veg boxes, grocers and greengrocers, farm shop delivery, juice bars, market stalls, weekly
and subscription deliveries of fresh produce.

**Use it when the real material says so:** the business has its own bright photographs of the produce
(the crate, the stall, fruit held out) and plain facts to set big: a box price, a delivery day, what
is in this week. A farm that shows its land and seasons should pick Field; a café or bakery, Clay; a
cidery or orchard, Solstice.

## Type

- **Headings:** Gabarito 800, tracking -0.025em, line height 1, sentence case, one colour a head;
  never under 700.
- **Figures:** prices, dates and days in Gabarito 800, lining and tabular. One figure may run three to
  four times the section head, tracked -0.04em, its unit at the same weight.
- **Text:** Manrope 500 at 17px, line height 1.55, in `--text-2`; links and row titles at 700. Three
  weights in all: 800, 700, 500.
- **Labels, captions, table heads:** Manrope 700 at `--step--1`, sentence case, untracked. Never mono,
  never capitals.

## Colour

- `--bg` forest green (lightness 41, chroma 0.1) is the page, edge to edge. `--bg-2` one green
  lighter for tiles; `--bg-3` one green deeper for sunk wells, a chosen tile and the deeper band.
- `--text` warm white for heads, `--text-2` for reading, `--text-3` for captions. `--line` the 2px
  rules; `--line-2` a paler green for input borders.
- `--accent` peach with `--on-accent` brown type: the main button, a chosen chip, a chosen tile's 3px
  ring, a link's underline on hover, the focus ring. Never peach type, never a peach field.
- `--accent-2` (extra): the deeper peach, the main button's hover and pressed step only.
- `--band` and `--card` (extra): the warm-white card, once a page, for the thing a visitor pays for
  (the box, the plan), with `--on-band` deep green type. Inside it the focus ring takes `--on-band`.

## Surfaces

- Tiles, not cards: a tile is `--bg-2` at 24px corners (`--radius-3`), no border, no shadow. A tile a
  visitor can choose sinks to `--bg-3` when chosen and takes a 3px peach ring.
- The warm-white card is the one raised surface, on the soft green-black `--shadow`.
- 2px rules in `--line`; only a rule between list rows is 1px.
- Controls at 16px corners (`--radius-1`): the peach button beside a 2px warm-white outline, both in
  Manrope 700. Chips and tags are pills. Inputs take a 2px border.
- Two bands a page at most, both green: `--bg-2` or `--bg-3`. Never a white, grey or peach band.
- Photographs: fruit close in daylight, a crate from above, fruit held out, a heap on a stall; bright
  and filling the frame, 24px corners, no ring, no shadow, captions under. Type on a photograph sits
  over a flat `--bg-3` scrim at 45 to 65%.
- No texture: the green is a flat colour.

## Sections without photographs

- **One figure:** a price, a size or a delivery day at statement size in warm white straight on the
  green, the head and one line beside it. The green and the figure carry the screen alone.
- **The delivery days:** real dates as tiles or full-width rows, each date big in Gabarito, the
  weekday in the label style, the chosen one sunk and ringed in peach; it works as the control.
- **A promise on the deeper green:** one plain sentence in Gabarito at display size across ten
  columns, one action under it.
- **Questions or terms as rows:** Gabarito titles on the left, Manrope answers on the right, 1px rules
  between.

## Variants

None in the theme, and the JSON ships light only. The ground is always this green: a business whose
brand is another colour should pick another look rather than recolour this one.

## Motion

Still, and quick where a state changes: a control presses 1px down on `--dur-1` (a transform), a
choosable tile steps one green lighter on hover, a chosen tile takes its ring at once. No reveal, no
parallax, no loop; nothing that cannot be pressed reacts.

## Never

- A neutral or grey ground; white is for the one card.
- A dull, greyed green; the ground keeps its chroma or it turns to army surplus.
- Hairline borders round tiles or photographs.
- Dim photographs, or a photograph on every screen.
- Peach type or a peach field.
- A serif, a mono figure or a weight under 500.
