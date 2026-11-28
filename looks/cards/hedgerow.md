# Hedgerow

Origin: adapted from Hallmark's Hedgerow theme (MIT, see CREDITS.md).

## Feel

A dark page that reads as green, not night: a deep leaf-green ground, cream ink, Prata's sharp
high-contrast names over a quiet Manrope, plants photographed close in shade, and one chartreuse that
marks the controls and the few lines the page draws. It feels exact and fresh, like a field guide
opened on a bench. It is not black luxury with a gold accent, and not a rustic kraft-paper page.

## Best for

Distilleries and gin, breweries, botanicals and foragers, nature reserves and walking trails, seed
companies and plant nurseries, countryside businesses.

**Use it when the real material says so:** the business works with real plants it can name (the
botanicals in the gin, the seeds in the packet, the hedges on the walk), has its own photographs of
them in shade, and knows its batches, dates or distances. A grower who sells in daylight wants Field;
a cider maker or vineyard wants Solstice; a heritage distiller with labels and seals wants Vellum.

## Type

- **Display:** Prata 400, its only weight, `font-synthesis: none`; line height 1.08, tracking
  -0.005em, sentence case, roman. Item titles in Prata too, never under 22px, where its hairlines
  thin out. Statement figures in Prata, lining.
- **Text:** Manrope 400 at 17px, line height 1.6, in `--text-2`; 500 for labels and strong words, 700
  only on controls.
- **Labels, captions, table heads:** Manrope 500 one step smaller, sentence case, untracked,
  `--text-3`. A plant's Latin name sits beside its common name in this voice, roman.
- **Swaps:** Hallmark kept IBM Plex Mono for code; it is now an AI default and these sites show no
  code, so there is no mono.

## Colour

- `--bg` leaf green (hue 158, lightness 24) is the page. `--bg-2` is a deeper green for a band,
  `--bg-3` a lighter green for a well. `--text` cream for heads, `--text-2` (green-tinted) for
  reading, `--text-3` for captions. `--line` between rows, `--line-2` where two sections part.
- `--accent` chartreuse: the main button, a pill
  (`.btn { background: var(--accent); color: var(--on-accent); }`), the second button outlined in
  1.5px chartreuse, link underlines, one 1.5px rule heading the list that matters most, one figure.
  Never running text.
- `--band` cream with `--on-band` green text: one band for the densest section. On it, controls turn
  hedge green (`--bg` fill, cream text) and line work turns `--moss`.
- `--moss` (extra): the signal's deep strength, for rules and figures on the cream band, where
  chartreuse vanishes.

## Surfaces

- Square and flat: radius 0 on wells, photographs and inputs; pills only on controls (`--radius-1`).
  No shadow, no blur, no gradient but a photograph's scrim.
- Bands: the cream band and one `--bg-2` band; two a page at most.
- Photographs: plants as a forager meets them, close and low-key: one plant at arm's length in shade,
  a hedge along a lane, the land at first light, a glass on a dark bench. Square, a 1px cream ring at
  8%, colour kept true. A caption names the plant. Type on a photograph only over a straight scrim of
  `--bg` at 45 to 70%.
- Line work only for a chart or a map of real places, 1.2px chartreuse strokes, unfilled. No texture.

## Sections without photographs

- **The index as a field guide:** under the chartreuse rule, rows with the common name in Prata at
  `--step-3`, the Latin name beside it in the label voice, then one line on where it grows.
- **Figures as a bottle label:** the batch, the count, the price, the distance in Prata, parted by
  vertical `--line` rules on the `--bg-2` band; one figure in chartreuse.
- **A statement in cream:** one Prata sentence at display size on the cream band, or the band holding a
  working control (a quantity and its running total in Prata) with moss rules.
- **A still log:** batch, date bottled, count and price as ruled rows, tabular figures, the current
  row's rule in chartreuse.

## Variants

- **Hedge** (the default, as the JSON ships it). No light version ships.
- **Sloe:** a plum ground `oklch(25% 0.06 320)`, ink `oklch(94% 0.02 80)`, a straw signal
  `oklch(88% 0.15 95)`. Only for a real sloe gin, damson or blackthorn product. Work out a deep straw
  for the cream band, as moss is for chartreuse, and check it.

## Motion

Still. Only state changes: the main button lightens, an underline thickens, a row's rule turns
chartreuse. No reveal, no drift, no growth.

## Never

- A black or blue-black ground; the dark is leaf green (or plum on sloe).
- A bright, high-key photograph (a berry on white, a sunny meadow), or a photograph toned green.
- Chartreuse running text, a chartreuse band, or chartreuse on cream.
- A second accent; sold out is `--text-3`, not red.
- Gold-on-black luxury: gold foil, crests, a gold rule.
- An invented distance, month or batch; only what the business knows.
