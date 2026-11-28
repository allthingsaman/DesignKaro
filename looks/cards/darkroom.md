# Darkroom

Origin: adapted from Hallmark's Darkroom theme (MIT, see CREDITS.md).

## Feel

A print room with the lights off: a warm print-black ground set a step lighter than a print's own
black, so each photograph sits on it as an object; fibre-white ink; hairline extra-condensed capitals
at poster size; one amber safelight. The prints are black and white, deep and large, and the type does
the rest. It is not a film-strip costume, not flat screen black and not a white-matted gallery.

## Best for

Photographers who print, film and black-and-white work, photo books and editions, cinematographers,
photo archives, print shops.

**Use it when the real material says so:** the photographer has real black-and-white prints or scans
with full blacks and open highlights, and facts to set beside them (plates, editions, papers, sizes).
A photographer whose work is in colour wants Gallery; a dark site for a bar or a cinema wants Night.

## Type

- **Display:** Sofia Sans Extra Condensed in capitals, 200 for the hero, section heads and figures,
  400 for an item title and a control. Line height 1.0, tracking -0.005em. Being so narrow, a head
  may sit one step above the usual scale; the hero runs to poster size across most of the width.
- **Text:** Barlow 400 at 17px, line height 1.6, so reading holds on the dark; 300 only at lead size
  and above; 600 for strong words.
- **Labels, captions, table heads:** Barlow 400 one step smaller, sentence case, untracked,
  `--text-3`. A plate number and a month are in this voice. Figures `tabular-nums`. No mono.

## Colour

- `--bg` print-black (lightness 12.5) is the page; `--bg-2` for wells; `--bg-3` for a raised surface
  and the band (`--band` is the same step, with `--on-band` ink).
- `--text` fibre white, `--text-2` for reading, `--text-3` for captions and meta.
- `--accent` amber, the safelight, kept scarce: the main button
  (`.btn { background: var(--accent); color: var(--on-accent); }`), a chosen plate, a number or a
  link's underline on hover. Never a head, a section or a field. `--accent-deep` (extra) is the
  quieter amber fill under ink text, for a chosen cell. Links are fibre white, underlined in `--line`.

## Surfaces

- Depth is lightness, never light: ground, well, surface. No shadow, no vignette, no bloom. A print's
  blacks fall below the ground, which is why it reads as a print.
- Rules: 1px `--line` full width between rows of a sheet, and as vertical hairlines between figures.
  Radius 0 everywhere. Bands: a `--bg-2` well for sections with no picture; two a page at most.
- Photographs: the work, full-bleed or across the columns, never thumbnail size. No frame, no mat.
  A caption beneath with the plate number. Type crosses a print only over its darkest third, on a
  straight scrim of `--bg` at 40 to 70%.
- Texture: film grain is this material. Light specks at 0.07
  on a well only; never over a photograph, never animated.

## Sections without photographs

- **Figures as an edition:** the real numbers (plates, prints of each, the run) in the 200 hairline,
  very large, on a grained well, vertical hairlines between them, a Barlow line under each.
- **A collector's sheet:** rows under full-width hairlines, the label in Barlow on the left, the value
  in display capitals on the right: series, subject, negative, paper, edition, sizes.
- **A process in stages:** exposed, developed, printed, editioned; each a hairline numeral over a
  short line, parted by verticals. Nothing drawn.
- **Choosing a print:** plates or sizes as 1px cells with a display numeral each, the chosen one lit
  amber, beside a plain order form on the ground.

## Variants

- **Amber** (the default, as the JSON ships it).
- **Fibre paper** (the JSON's `lightAlt`): warm white fibre stock, print-black ink, a red signal, the
  band printed in black. For a photographer who shows the prints as paper in daylight.
- **Red safelight:** the signal at `oklch(62% 0.19 32)`, its deep fill at `oklch(44% 0.16 32)`. Only
  for a real darkroom under a red lamp; red on black is nearer the default below, so keep it scarce.

## Motion

Quiet, as still as a print. One reveal: a photograph rises once from the ground in opacity, as in the
tray, never in the first screen. Hover on a linked plate turns its number amber. Nothing else moves.

## Not the default

Near-black with one hot accent is a 2026 default, and so is heavy condensed display. Here the
condensed face is a hairline, the amber lights one control, there are no mono labels, and the prints
fill the page. Without real black-and-white prints, choose another look.

## Never

- An amber wash, band, glow or amber head.
- Film strips, sprocket holes, grease-pencil rings or drawn frames.
- Flat screen black under the prints, or grain over a print.
- The display face above 400, or a figure in anything but the 200.
- Sepia, duotone or any tint on a black-and-white print.
