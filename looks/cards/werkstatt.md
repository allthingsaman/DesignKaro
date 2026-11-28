# Werkstatt

Origin: adapted from Hallmark's Werkstatt theme (MIT, see CREDITS.md).

## Feel

A design school's printed prospectus pinned to a workshop wall: a warm putty ground, near-black ink,
heavy Jost capitals over a plain Karla body, square ink rules that box the facts into cells, and three
flat primaries (blue, red, yellow), each coding one category. The photographs are black and white
records of the shops at work. It reads taught and sure of itself, with dates and numbers set as large
as heads. It is not a toy-box palette and not a pattern of confetti shapes.

## Best for

Design schools, workshops and makerspaces, courses and bootcamps, academies, residencies, summer
schools, admissions pages and prospectuses.

**Use it when the real material says so:** the school has real categories to code (shops, tracks,
rooms or terms, three at most), real dates and fees, and black and white photographs of the benches.
A studio's portfolio should pick Studio or Gallery; an institution's identity or signage, Grid.

## Type

- **Headings:** Jost 700 in capitals, tracking -0.005em, line height 1.02. Every head is in capitals.
- **Figures:** dates, fees and counts in Jost 700 at display size and up, tabular, inside their cell;
  small figures and prices in Karla with `tabular-nums`.
- **Text:** Karla 400 at 17px, line height 1.5; 600 for strong words.
- **Labels, captions, tags, table heads, controls:** Karla 600 at `--step--1`, sentence case,
  untracked, `--text-3` (Hallmark set controls in capitals; here capitals stay with the display face).

## Colour

- `--bg` putty (lightness 84, hue 82); `--bg-2` a deeper putty band; `--bg-3` a lighter well inside a
  ruled cell, never a band. `--text` near-black; `--line` 1px rows; `--line-2` the ink of box rules.
- `--accent` is the ink, because Hallmark's main button is an ink block:
  `.btn { background: var(--accent); color: var(--on-accent); }`, beside a transparent button with a
  2px ink border. On an ink band the pair inverts: the filled one turns putty with ink type.
- `--band` the blue field with `--on-band` light type, for a band that belongs to the blue category.
- `--blue`, `--red`, `--yellow` (extras): each codes one category, the same one everywhere (a cell, a
  tag, a band, a nav link). Flat fills only, never type, never a tint, never on a control; a set of
  one kind takes none. A red fill that carries type takes `--red-deep` with light type; yellow, ink.

## Surfaces

- Rules do the boxing: 3px ink lines box and cross a grid of cells, a 2px ink rule (`--rule`) under
  the nav and over every table, 1px `--line` between rows. A cell is what the rules enclose.
- Square everywhere: radius 0, no shadow, no gradient, no texture.
- Two bands a page at most: `--bg-2`, an ink band with putty type, or the blue field.
- Photographs: the shops at work at bench height (a bench and its tools, hands at a plane, a press),
  daylight, nobody facing the lens. Black and white so the primaries stay the only colour; square, a
  2px ink border, flush with the cells; a category's primary is the bar under it, with the caption.

## Sections without photographs

- **Figures in boxed cells:** the real numbers in Jost 700 at display size, each in its own 3px ruled
  cell, the label in Karla beneath; no primary, since they are one kind.
- **A ruled schedule:** the deadline and the term as rows of capitals as large as a section head, the
  day on the left, what happens on the right, a 2px rule over the first row.
- **The coded grid:** each shop, track or room in its primary cell, flush with its neighbours, a black
  and white photograph or a list of what it covers above the fill.
- **The form as a ruled sheet:** fields boxed like an entry form, the category choice in its
  primaries, the submit an ink block at the foot.

## Variants

- **Putty** (the JSON light) and **blackboard** (the JSON dark: near-black ground, putty-white ink,
  primaries a step brighter, the blue fill with dark `--on-band` type; check type on red with
  `dk looks contrast`).
- **Blue:** ground oklch(50% 0.22 265), ink oklch(93% 0.02 85), rules oklch(64% 0.14 265); yellow
  becomes the field, and a blue category is lost on this ground (two categories at most).

## Motion

Still, like a printed prospectus: a link's 2px underline thickens to 3px on hover. Nothing else moves.

## Not the default

Flat ink, black boxes and heavy display type are close to the 2026 default. What saves it is the warm
putty ground, rules that enclose cells instead of filled black boxes, a geometric face rather than a
condensed one, and primaries that code the school's real categories. Without real categories, dates
and fees it is only a black-ruled grid: choose another look.

## Never

- A fourth colour, or a tint of a primary.
- A primary used as type, or on a control.
- A rounded corner, a shadow or a gradient.
- Mixed-case heads; Jost here is capitals.
- The primaries as confetti or a pattern; each fill means a category.
- A colour photograph.
