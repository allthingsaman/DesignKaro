# Carnival

Origin: adapted from Hallmark's Carnival theme (MIT, see CREDITS.md).

## Feel

A screen-printed poster pinned to a wall: tinted paper, deep warm ink, tall Big Shoulders capitals
over a plain Golos Text, a hard ink shadow under every raised thing, and two colours that take turns
as whole fields. The default drop is the diner sign: cherry for the fill, navy for the line. The
loudest thing on a page is a fact set in poster capitals (a price, a heat level, a date), not a
picture. It is not a pastel playground, a soft-shadow app or a retro costume.

## Best for

Hot sauce and snack brands, diners and food trucks, record labels and vinyl, comedy nights and live
shows, merch, zines and podcasts.

**Use it when the real material says so:** the business sells or stages a loud, specific thing it can
photograph close (the bottle, the sleeve, the stage) and has hard facts worth shouting: a heat level,
a price, a pressing count, a show date. Without those facts the capitals have nothing to say. For one
drink with one colour, pick Halftone; for a sticker shop, Sticker; for gig listings, Overprint.

## Type

- **Display:** Big Shoulders Display 800 in capitals, tracking 0.015em, line height 1. It is narrow,
  so it sets large: the hero at `--step-5` or `--step-6`, section heads at `--step-4`, item titles at
  `--step-2`. A lone word on one line may tighten to -0.005em at line height 0.9.
- **Text:** Golos Text 400 at 17px, line height 1.55, in full `--text`; 500 for strong words.
- **Labels, captions, table heads:** Golos Text 500 at `--step--1`, sentence case. Never mono.
- **Figures:** the fact that sells sets in the display capitals at the hero's size, its unit beside
  it in the same capitals; small figures in Golos Text with `tabular-nums`.

## Colour

- `--bg` yellow-tinted paper (lightness 95, hue 90) for most of the page; `--bg-2` for wells, `--bg-3`
  for a pressed state. `--text` deep warm ink (hue 30); `--text-2`, `--text-3` for the rest.
- `--band` cherry, the first colour: the main button and one cherry field, always with `--on-band`
  ink type. `.btn { background: var(--band); color: var(--on-band); }`
- `--accent` navy, the second colour: 2px rules between sections and rows (`--line-2` is the same
  navy), link underlines, the focus ring, and the other field, with `--on-accent` paper type.
- The two take turns: cherry fills one surface, navy the next. Never both inside one surface.

## Surfaces

- The hard ink offset (`4px 4px 0` in `--text`, no blur) on wells, controls and photographs, never
  clipped by an overflow. Nothing else casts depth. 2px corners at most.
- 2px rules: navy between sections and rows, ink round a shadowed surface.
- Controls: the cherry button beside the same block outlined in ink on the paper, both on the hard
  shadow, both in the display capitals. Inputs take a 2px ink border and no shadow.
- Two bands a page at most: a cherry field, a navy field or a `--bg-2` band.
- Photographs: the thing itself, close, in hard light or flash, colour pushed (the bottle in a hand,
  the fruit cut open, a sleeve). A 2px ink border on the hard shadow, free to tilt a degree or two.
  Type never on a picture; a flat block with one fact may overlap a corner.
- Texture, if any: an ink halftone (small dots on a 12px cell) in one corner of a field or a well,
  never under type or over a photograph.

## Sections without photographs

- **Facts on a field:** three or four real facts in poster capitals across the cherry field, each
  over its one line in Golos, parted by 2px ink bars.
- **Ruled rows:** a question or a name in capitals on the left, the answer in Golos on the right,
  navy rules between; a chosen row inverts to ink with paper type.
- **The statement:** one line in capitals on the navy field in paper type, one action beside it.
- **The order form:** a well on the hard shadow, options as ruled rows that invert when chosen, a
  live total in the capitals.

## Variants

The JSON ships diner-sign, light only. Other drops (paper, ink, fill, second; the fill is `--band`):
- **Cold snap** (music, vinyl): 92% 0.045 50, 18% 0.08 20, mustard 86% 0.18 95, oxblood 40% 0.21 25.
- **Citrus riot** (skate, summer): 94% 0.04 85, 20% 0.07 145, lime 82% 0.2 130, magenta 28% 0.28 350.
- **Aqua park** (pools, surf): 94% 0.04 180, 20% 0.06 200, turquoise 72% 0.16 195, coral 36% 0.24 35.
Dropped: studio-night (cyan with plum is the violet-and-cyan pair). Check any with `dk looks contrast`.

## Motion

Still. Hover swaps a colour; a press pushes a control 3px into its offset (a transform, the offset
shrinking in the same frame); nothing lifts. Hallmark's word marquee is removed: nothing loops.

## Not the default

Capitals on hard offsets everywhere is the black-box default: keep the colours taking turns and real photographs.

## Never

- A soft or blurred shadow; a hard offset or none.
- Both colours inside one surface, or a gradient between them.
- Sentence-case heads, or loose tracking on the capitals.
- Cherry as text on the paper; cherry is a fill with ink on it.
- A drawn mascot, flame, skull or doodle; the loud thing is photographed or set in type.
