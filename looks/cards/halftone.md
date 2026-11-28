# Halftone

Origin: adapted from Hallmark's Halftone theme (MIT, see CREDITS.md).

## Feel

A loud one-colour print, like the back of a soda can: butter-cream stock, brown-black ink, the fat
Ultra slab for heads, Chivo for everything else, 3px ink rules doing the work of borders, and one
turquoise spot that prints solid on buttons and through a dot screen that thins to nothing. The
photographs are the only full colour. It reads screen-printed because there is one ink and its dots,
not because anything is drawn. It is not a comic-book pop-art page and not a pastel snack brand.

## Best for

Soda and drinks brands, food and snack brands, packaging and labels, ice cream and sweets, print
shops, a campaign for one product.

**Use it when the real material says so:** the product has a label or a pack to read from (what is in
it, the size, the price) and bright, close photographs of it and what goes into it. A brand with two
or more colours of its own should pick Carnival; a printer that runs two drums, Riso; a sticker
shop, Sticker.

## Type

- **Display:** Ultra 400, its only weight (never a synthesised bold), roman, sentence case, line
  height 1.08 (tighter and its descenders touch the next line), tracking 0.005em, one colour a head.
- **Text:** Chivo 400 at 17px, line height 1.55, in `--text-2`; Chivo 700 on controls and on the
  names in a label panel.
- **Labels, captions, table heads:** Chivo 500 at `--step--1`, sentence case, untracked. No mono.
- **Figures:** Ultra's numerals are its loudest letters. One real number may stand alone at 200px or
  more, solid spot, tracked -0.02em, line height 0.9, `tabular-nums`.

## Colour

- `--bg` butter-cream stock; `--bg-2` for wells and a quiet band; `--bg-3` for a pressed state.
- `--text` brown-black ink for heads, `--text-2` for reading, `--text-3` for captions. `--line`
  hairlines between rows; `--line-2` the ink of the 3px rules.
- `--accent` the turquoise spot (hue 200; it replaces Hallmark's vermilion to keep the looks' hues
  apart): the main button, link underlines, the dot screen, one big figure. As type only from a
  section head up.
- `--spot-deep` (extra): the spot pressed. Hover, the focus ring (`--focus: var(--spot-deep)`) and
  any spot type under 24px.
- `--band` the spot as a field, with `--on-band` cream type knocked out of it; one a page.

## Surfaces

- Rules do the work of borders: a 3px ink rule across the top of a section, a table or a list, 1px
  `--line` between rows.
- A well is the one boxed surface: `--bg-2` inside a 3px ink border, square, nothing boxed inside it.
- 3px corners on buttons and inputs (`--radius-1`), a pill on a chip; all else square, no shadow.
- Two bands a page at most: `--bg-2`, the spot field, or an ink field with cream type.
- Photographs: the product and what goes into it, close and bright (a cut lemon, bubbles in a glass),
  hard daylight on a plain light ground. Square, a 1px ink hairline, a caption beneath naming what is
  in it. The spot never tints a picture.
- The dot screen: a spot layer masked by a `radial-gradient` dot (3px on a 12px cell) and faded
  toward one edge by a second mask layer (`mask-composite: intersect`). On a band or a well only, one
  a section, never under type or across a photograph. It is this look's one texture.

## Sections without photographs

- **A figure as a poster:** one real number (the calories, the size, the price) in Ultra at 240px or
  more, solid spot on the cream, its unit and one line beside it in ink at section size.
- **The label panel:** a 3px ink rule over full-width rows, the name in Chivo 700, the value in Ultra
  at item size, hairlines between, the way the back of a can reads.
- **The order on the spot:** the spot band with a cream head, a stepper and its running total in
  Ultra, the dot screen fading in from the empty side.
- **A statement knocked out:** one plain sentence in Ultra at display size, cream out of the ink or
  the spot, nothing else on the field but its links.

## Variants

- **Cream and turquoise** (the JSON light): the tokens above.
- **Lemon on black** (the JSON dark): warm black stock, cream ink, a yellow spot (lightness 88) with
  dark type on it, and a deeper yellow as `--spot-deep`. The dots print yellow on the black.
- **Blood orange:** the colour goes into the stock, oklch(72% 0.17 45), under plum ink oklch(24% 0.06
  25). The plum is also the spot, so buttons fill plum and the dots print dark.

## Motion

Still. State only: a button darkens one step to `--spot-deep` on hover. The screen never moves.

## Never

- A second ink; one spot does the dots, the buttons and the field.
- A smooth colour ramp; a fade is the dot screen thinning out.
- Dots under or across type or a photograph.
- Comic-book pop-art clichés: speech bubbles, dotted faces, bursts.
- A synthesised bold Ultra, a soft shadow or a rounded well.
- Turquoise type under 24px; small spot type takes `--spot-deep`.
