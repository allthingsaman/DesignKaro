# Ink

Origin: adapted from Hallmark's Ink theme (MIT, see CREDITS.md).

## Feel

A notice printed in plain black: white paper, a black with no hue, Epilogue at 700 for heads and 400
for everything you read, hairline rules, and one teal that means in or open. Photographs show the
things on the shelves in daylight with the colour turned down. It feels competent, local and kind,
like a well-run community desk; not a cold corporate monochrome, not a warm editorial page.

## Best for

Libraries and tool libraries, repair cafés, community centres, civic services and councils,
neighbourhood groups, volunteers, memberships, notice boards.

**Use it when the real material says so:** the place has things or times with a real state: items in
or out, rooms free or booked, a desk open or closed, a rota, opening days. Without a state to show,
the teal has nothing to mean: pick Ledger for a professional service, Field for an outdoor
nonprofit.

## Type

- **Headings:** Epilogue 700, `--tracking-display` (-0.04em), line height 1.02 (1.0 at hero size),
  sentence case. A figure that matters (today's hours, a fee, how many are in) takes the same
  setting a step larger than the head beside it, inside its sentence.
- **Text:** Epilogue 400 at 17px, line height 1.55, measure 32.5em, in `--text-2` (pale greys tire
  on white); a thing's name in a row, links and tags at 600.
- **Labels, captions, table heads:** Epilogue 400 a step smaller, sentence case, untracked.
- **Figures in columns:** loan counts, card numbers, times on a rota with `tabular-nums`.
- **Swaps:** the theme's IBM Plex Mono (an AI default) is dropped; one family does everything.

## Colour

- `--bg` white paper (lightness 99.5); `--bg-2` wells and a quiet band; `--bg-3` a neutral tag.
- `--text` black with no hue for heads; `--text-2` reading; `--text-3` meta. The greys have no hue
  on purpose: a notice board is printed in plain black.
- `--line` hairlines between rows; `--line-2` input borders and the outline of an "out" tag.
- `--accent` teal (hue 188) means in or open: a link's hover, a figure that means open, the focus
  ring. Never running text, never a field.
- `--teal-soft` with `--teal-soft-ink` (extras): the "in" tag.
- The main button is an ink block, `.btn { background: var(--band); color: var(--on-band); }`, so
  teal keeps its one meaning; the second is `--bg-2` with a 1px `--line` border.
- `--band` the ink band with paper text, once a page.

## Surfaces

- A list or table opens on a 1px ink rule and continues on `--line` hairlines.
- Corners: 10px on controls and inputs, 12px on wells and photographs. State tags are fully round,
  the only pills, because a tag is a state.
- Flat paper: a well is `--bg-2` with a 1px `--line` edge. The look's `--shadow` sits only under
  what floats over the page (a menu, a dialog), never under a surface at rest.
- Two bands a page at most: a `--bg-2` band or the ink band; never teal.
- Photographs: the things and the street that shares them, plain daylight at arm's length (a
  pegboard of tools, a neighbour carrying something home, from behind); colour turned down, 12px
  corners, a 1px `--line` outline. Name and state tag sit under the picture, never on it.
- No texture.

## Sections without photographs

- **The shelf as a ruled list:** every thing a row under the ink rule, its name at 600, one line on
  what it is, its state tag at the row's end; a filter field narrows the rows as you type.
- **How it works as steps:** three or four real stages, each numeral in Epilogue 700 at display size
  over a hairline; the stage that means in carries the teal tag.
- **Opening times as a notice:** today's hours set large in the head weight, the week as rows below,
  today's row inked and "open now" in teal, computed from the real opening rules.
- **The ink band:** the one call (join, volunteer, lend something) reversed out in paper with its
  short form.

## Variants

- **Board:** notice-board yellow ground (about `oklch(93% 0.10 95)`), rules about
  `oklch(84% 0.10 92)`, ink warmed to about `oklch(20% 0.02 80)`, teal deepened to about
  `oklch(46% 0.078 190)`; wells and tags turn white. For a group whose real board is yellow card.
  Not in the JSON: run `dk looks contrast`.
- No dark version.

## Motion

Still. Only state: a filter applies as you type, a tag changes state on click, an underline turns
teal on hover (`--dur-1`). No marquee, no reveal, no counter.

## Never

- A second colour: out is an outline, never red.
- A warm black on the white paper.
- A teal field or teal running text.
- A shadow under anything at rest.
- Pills on anything but a state tag.
