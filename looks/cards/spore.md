# Spore

Origin: adapted from Hallmark's Spore theme (MIT, see CREDITS.md).

## Feel

A cellar at night: coffee-ground black warmed toward brown, a fine grain on its wells, parchment
Young Serif over Libre Franklin, soft pills, photographs lit only by lamps and candles, and one
oyster-mushroom pink. It feels close and handmade because the warmth sits in the ground, the grain,
the figures and one soft colour, never in drawn light. Not a dark-mode template, not a wellness label.

## Best for

Natural wine bars and bottle shops, mushroom farms, fermentation and preserves, cellars, supper clubs,
small-batch producers, night markets and delis.

**Use it when the real material says so:** the place has its own photographs after dark (racks, a
pour, a candlelit counter) and real hours, days and prices to set in the serif. A vineyard in
daylight wants Solstice; a wine merchant with labels and a long history wants Vellum.

## Type

- **Display:** Young Serif 400, its only weight; tracking -0.012em, line height 1.02, sentence case,
  roman, one colour per head. Hierarchy comes from size, never from bolding.
- **Figures:** prices, days, hours and counts in Young Serif, lining; one may run past `--step-6`
  when that number is the section's reason.
- **Text:** Libre Franklin 400 and 500 at 17px, line height 1.55, in `--text-2`. A second name after
  a product's name (a grape, a vintage, a Latin name) is Libre Franklin italic 400, the only italic.
- **Labels, captions, table heads:** Libre Franklin 500 one step smaller, sentence case, `--text-3`.
- **Swaps:** Libre Franklin replaces Hallmark's Instrument Sans (now an AI default) and has the true
  italic the second names need.

## Colour

- `--bg` coffee-ground black (hue 60, lightness 15); `--bg-2` the grained well; `--bg-3` the band
  (`--band` is the same step, with `--on-band` parchment). `--text` to `--text-3`: parchment.
- `--accent` oyster pink (hue 350, chroma 0.09), only as a fill, a price or the focus: the main
  button, a pill (`.btn { background: var(--accent); color: var(--on-accent); }`), a chosen chip,
  the live-now chip, prices in a list. `--accent-2` (extra) is the lighter pink for the button's
  hover and the focus ring. Links are parchment with an underline that turns pink on hover.

## Surfaces

- Rules: 1px `--line` between rows; a 1.5px `--text-2` edge on fields; nothing else has a border.
  Pills on controls and chips (`--radius-1`); 14px on wells, photographs and fields.
- Depth is the ground's three steps. Something live now (tonight, the chosen row) lifts one step and
  takes a pink chip. `--shadow` only under a well that overlaps a photograph.
- Photographs: the place after dark, close, low warm light falling into shadow; never flash or
  daylight. 14px corners, a 1px ink ring at 8%. Type only on the dark side, over a straight scrim of
  `--bg` at 45 to 65%.
- Texture: light specks of grain on wells and the band only, at 0.15 at most and 0.05
  or none under running text; never over a photograph, never animated. The page works without it.

## Sections without photographs

- **One figure as the section:** a count or a price in Young Serif far past `--step-6` on a grained
  well, its plain label beneath, beside two or three hairline rows that say what it means.
- **The week as a timetable:** day names in Young Serif at `--step-2`, the hours beside them, closed
  days in `--text-3`, tonight's row lifted to `--bg-3` with its pink chip.
- **A price list:** ruled rows with the name in Young Serif, the second name in italic, the price flush
  right in pink; three or five columns deep it reads as the shelf.
- **A grained band holding a form:** the price large in pink beside the fields and the pink pill; or
  one statement in Young Serif across most of the width.

## Variants

- **Cellar** (the default, as the JSON ships it).
- **Lab** (the JSON's `lightAlt`): parchment ground, dark ink, a deeper pink. No grain on it: paper
  texture on a light page is a 2026 default. For a grow room or a fermentation lab shown in daylight.
- **Head-torch:** ground `oklch(12% 0.008 60)`, ink `oklch(93% 0.03 85)`, ochre `oklch(74% 0.13 80)`.
  For foraging at night; ochre on near-black nears gold on black, so the photographs must carry it.

## Motion

Still. State changes in one frame: a chip selects, a row lifts, the pill lightens. Nothing reveals,
grows or loops.

## Not the default

Near-black with one accent is a 2026 default. Here the ground is coffee brown, never neutral; the pink
is soft, not acid; and the serif timetable, the prices and lamp-lit photographs of the real place
carry the page. Without those photographs, choose another look.

## Never

- A second hue; a green for "in stock" makes a garden centre.
- Drawn light as the mood: a beam, a pool, a glow behind a head.
- A neutral or blue-black ground.
- Pink running text or a pink outline.
- Photograph after photograph; between two pictures a figure, a timetable or a list.
