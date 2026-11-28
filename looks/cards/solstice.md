# Solstice

Origin: adapted from Hallmark's Solstice theme (MIT, see CREDITS.md).

## Feel

An almanac's warmth: cream paper, warm brown ink, Yeseva One (a fat serif) for heads, Archivo for
reading and at its narrow width for small print, gold hairlines doing the ruling, square wells on hard
paper shadows, photographs in low late light and one vermilion. It reads as seasonal through ink, gold
and light, never through drawings of fruit or wheat, and it is not a terracotta-on-cream template.

## Best for

Cider and perry makers, wineries and vineyards, orchards, harvest and seasonal produce, farm shops,
craft drinks, rural businesses.

**Use it when the real material says so:** there are real bottles or produce, photographs taken in
evening light, and dated facts: a pressing day, a release, a run of bottles, a label with its style
and size. A grower photographed in daylight in the field takes Field; a café takes Clay.

## Type

- **Headings:** Yeseva One 400 (its only weight, `font-synthesis: none`), line height 1.0,
  `--tracking-display` (-0.005em), one colour a head; a big figure takes it too.
- **Text:** Archivo 400 and 500 at 17px, line height 1.55, `--measure` 28.5em, in `--text-2`.
- **Small print:** Archivo at width 75 (`font-stretch: 75%`) in 600 at `--step--1`, sentence case,
  untracked: dates, months, captions, axis labels, button labels. Meta and table heads: Archivo 500 a
  step smaller. Figures in a list take `tabular-nums`. No mono.
- **Swap:** Archivo's own width axis replaces Archivo Narrow, so the look keeps two families.

## Colour

- `--bg` cream (hue 80) is most of the page; `--bg-2`, lighter, for raised wells and inputs; `--bg-3`
  the deeper cream the hard shadow is made of.
- `--text` warm brown for heads, `--text-2` reading, `--text-3` meta. `--line` warm hairlines between
  rows; `--line-2` is the ink, a 2px rule across the top of a section.
- `--accent` vermilion (hue 20) under a twentieth of a screen: the main button (`--on-accent` text),
  the focus ring, a link's hover, one figure. `--band` the brown ink with cream `--on-band`: one band.
- `--gold` and `--gold-2` (extras) rule and never fill or colour text: the hairline under a head in a
  well, the inset line of a raised well, dotted rules on a label list, ticks on a year line.

## Surfaces

- Square everywhere but the controls: radius 0 on wells, photographs and inputs; the buttons and the
  stepper are pills (`--radius-1` 999).
- A raised well: `--bg-2`, a 2px ink border, a gold line inset 6px, and the hard `--shadow` (no blur,
  in `--bg-3`). One or two a page, never on a button or a photograph; no soft shadow anywhere.
- Two bands a page at most: a `--bg-2` band or the brown band. Never a vermilion field.
- Photographs: the season in low, late light (fruit on the branch, long grass, a bottle on a table
  outside, the orchard at evening), warm, a little hazy, long shadows. Square, a 1px ink hairline at
  10%, one fact in small print beneath. Type on a photograph sits on its shaded side over a brown scrim
  at 40 to 60%. No texture.

## Sections without photographs

- **The label as a ruled list:** a raised well, the facts as rows (style, bottle, run, price, release),
  small-print labels left, Yeseva values right, dotted gold rules between.
- **The year on one line:** the seasons from blossom to bottle as stops on a gold hairline across the
  brown band, months in cream small print, stages in cream Yeseva, the present one at a gold tick.
- **An order that counts:** a pill stepper beside the vermilion button, its label the running total.
- **A sentence on the brown band:** one line in Yeseva at `--step-4` in cream over a gold hairline, the
  action beneath (on the band the button turns cream with brown text).

## Variants

- **Dusk (the JSON's dark):** a plum-brown page under cream ink; vermilion lifts to lightness 72 with
  brown text on it; the band turns cream; gold lifts a little. For an evening event or a tasting room.
- **Midwinter (not in the JSON):** frost paper `oklch(95% 0.012 230)` under a cold brown
  `oklch(28% 0.03 260)`; vermilion keeps its hue; the gold rules go pale, `oklch(80% 0.06 230)`. For a
  winter release; build it as custom tokens and check contrast.
- Left out: Hallmark's sky grading from cream into dusk behind a glowing bottle (a gradient, a glow).

## Motion

Still. Only state: a row lights on hover, a link turns vermilion, a tab swaps its panel at once.

## Not the default

Cream paper, a serif and a red-orange signal are one step from the cream, serif and terracotta default.
What keeps Solstice off it: vermilion held at hue 20 (past about 28 it turns to clay), gold hairlines
and hard paper shadows, a fat serif rather than a light elegant one, and evening photographs. Without
real produce and real evening photographs, choose another look.

## Never

- Clay or terracotta in place of vermilion.
- A second warm colour; a second orange makes a fruit stand.
- Rounded cards or soft shadows.
- Gold as a fill or as text.
- Cold, noon-blue or flash-lit photographs.
