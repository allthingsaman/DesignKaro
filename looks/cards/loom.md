# Loom

Origin: adapted from Hallmark's Loom theme (MIT, see CREDITS.md).

## Feel

A weaving studio speaking quietly: ecru paper, warm near-black ink, Libre Caslon Display for heads and
prices, a plain Hanken Grotesk for everything else, thin rules and one ink rule, square corners, and
one deep indigo, the colour of dyed yarn, as a band or a button and never a wash. The page is ruled
like a pattern book; the cloth is photographed close in window light and nothing drawn stands in for
it. It is not a cream craft page with a terracotta accent.

## Best for

Weaving studios, textiles, linen, wool, fabric and cloth by the metre, interiors and upholstery, dye
studios, knitwear.

**Use it when the real material says so:** the business makes or sells cloth and can show it close,
and has real facts to rule: fibre, width, weight, price a metre, lead time. The indigo is earned by
dyed yarn; without cloth it reads as the tech-indigo default. A general craft shop takes Clay; fashion
takes Ivory; a tailor or atelier with card stock takes Atelier.

## Type

- **Headings:** Libre Caslon Display 400 for the h1, every h2 and any price or figure at 40px or more;
  `--tracking-display` (-0.01em), line height 1.04, sentence case. One weight and no italic
  (`font-synthesis: none`); never under 32px, where its hairlines break up.
- **Item titles (h3):** Hanken Grotesk 500 at `--step-1` or `--step-2`, line height 1.25, in `--text`.
- **Text:** Hanken Grotesk 400 and 500 at 17px, line height 1.5, `--measure` 29.5em; a lead a step up
  in `--text-2`.
- **Labels, captions, table heads:** Hanken Grotesk 500 a step smaller, sentence case, `--text-3`.
- **Figures that compare in a row** (widths in centimetres, grams a metre, metres on the beam): Hanken
  Grotesk, whose figures are tabular by default, right-aligned.
- **Swap:** Hallmark's DM Mono for those figures is dropped: two families, and no mono voice.

## Colour

- `--bg` ecru is most of the page; `--bg-2` a band or a well; `--bg-3` sand, a deeper well. No extras.
- `--text` warm near-black for heads, `--text-2` reading, `--text-3` captions.
- `--line` between rows; `--line-2` input edges. One ink rule, 2px in `--text`, above a list's first
  row, under a table's head and under the nav.
- `--accent` indigo (lightness 34, hue 267) is a fill or a line: the main button (`--on-accent` ecru
  text, lightening one step on hover), a link's underline on hover, the focus ring.
- `--band` is the same indigo with ecru `--on-band`: one band a page, where the order is placed.

## Surfaces

- Square everywhere: radius 0 on wells, photographs, inputs and buttons. Flat: no shadows; depth is a
  paper step.
- Two bands a page at most: a `--bg-2` band, or the indigo band. On indigo the button turns ecru with
  indigo text, and the focus ring turns ecru.
- Photographs: the cloth and the loom, close, in side light from a window: the weave filling the frame,
  the warp on the beam, yarn on cones; the studio wide once. Colour true, softened a little. Square, an
  inset 1px outline of ink at 8%; a caption beneath carries a fact (the fibre, the price a metre). Type
  sits on a photograph only over an ink scrim at its calmest edge.
- No texture: the photographs carry the weave.

## Sections without photographs

- **The specification as ruled rows:** fibre, width, weight, lead time and price as a pattern-book
  sheet, the label left in Hanken, the value right in Caslon at 32px and up, the price row largest,
  the ink rule above the first row.
- **The price as a figure:** the price a metre in Caslon at display size beside the sum worked out in
  rows (metres, rate, total) on a sand well, or on the indigo band where the order is placed.
- **Time as a ruled scale:** the lead time as weeks on a hairline scale, the weeks the cloth is on the
  loom as a sand bar, the window it arrives in as an indigo line; drawn from the real weeks, never as a
  thread.
- **Two cloths compared:** linen beside wool in two columns parted by one ink rule, rows aligned.

## Variants

Not in the JSON; two colourways from the theme, built as custom tokens and checked for contrast:
- **Indigo:** the page on solid indigo (`oklch(34% 0.10 266)`), ecru ink, rules at
  `oklch(50% 0.09 266)`, the button ecru with indigo text. For a dye studio or one launch page; here
  the indigo is the ground, never a tint laid over ecru.
- **Oat:** a deeper oat paper (`oklch(88% 0.04 80)`), ink at `oklch(15% 0.01 60)`, every rule in the
  ink at 1px, indigo (`oklch(38% 0.10 266)`) kept to one rule and the button.

## Motion

Still. Only state moves: an underline turns indigo, the main button lightens one step on hover. No
reveal.

## Never

- Indigo as a page wash, a tint on ecru, or blending toward violet or blue.
- Drawn rulers, warps or thread patterns; the cloth is photographed and the metre priced in type.
- A warm accent (rust, clay, terracotta) beside the ecru.
- Radius, shadows or soft cards.
- Caslon under 32px, or a faked bold or italic.
