# Midnight

Origin: adapted from Hallmark's Midnight theme (MIT, see CREDITS.md).

## Feel

A cold, calm night instrument whose blue is the ground itself: deep midnight blue to every edge, cool
white ink, Mona Sans wide and light for the heads like titles on a film, the same family at its normal
width for reading, surfaces cut square in steps of lighter blue, one azure. Photographs arrive as
moonlight, shadows in the ground's blue and highlights in the ink. It is not a neon dark mode, not
frosted glass, and not a black page with a blue button.

## Best for

3D and animation studios, VFX and post-production, render tools, film studios, architectural
visualisation, observatories, businesses that work after dark.

**Use it when the real material says so:** the studio has real frames, renders or night photographs
(architecture after dark, a lit stairwell, a long corridor) and real figures from its work (frames,
hours, costs). Without night pictures it is only a blue page. A warm culture venue wants Night; cool
and technical on light paper wants Blueprint in its whiteprint version.

## Type

- **Display:** Mona Sans 300 at width 125% (`font-stretch: 125%`) on the hero and section heads;
  tracking -0.015em, line height 1.04, sentence case, roman. The wide light cut is the voice; a long
  head steps down a size rather than closing up. Item titles in 500 at the normal width.
- **Figures that are the point:** the wide 300 cut, tabular, from `--step-5` to past `--step-6`,
  tracking -0.03em, the unit beside it at the normal width 400 in `--text-2`.
- **Text:** Mona Sans 400 at the normal width, 17px, line height 1.6; 500 for strong words. One family
  at two widths: the cold comes from the ground and the ink, never from a second face.
- **Labels, table heads, status:** 500 one step smaller, sentence case, `--text-3`. No mono.

## Colour

- `--bg` midnight blue (hue 264, lightness 14) to every edge; `--bg-2` and `--bg-3` are the steps a
  surface rises through. `--band` is the `--bg-3` step with `--on-band` ink.
- `--text` cool white, `--text-2` a paler blue for leads and units, `--text-3` for meta. `--line`
  parts rows; `--line-2` outlines the second button and the meter track.
- `--accent` azure under a twentieth of a screen: the main button, square
  (`.btn { background: var(--accent); color: var(--on-accent); }`), a link's underline on hover, one
  meter value or one figure. Never a field, a gradient or a second light. A segmented choice fills
  ink when chosen.

## Surfaces

- Depth is a step of lightness, `--bg` to `--bg-2` to `--bg-3`, cut square at radius 0 like a frame.
  A lifted surface takes `--shadow` in the ground's own dark. No outline round a surface.
- Bands: `--bg-2` or `--bg-3`, two a page at most; never an azure field and never a light band.
- Photographs: low-key light after dark, one subject held still, cropped wide or tall. Printed as a
  duotone from the ground's blue in the shadows to `--text-2` in the highlights, made in the image
  file. Square, a 1px inset outline of ink at 8%, a caption giving the hour or the frame.
- No texture, no glass, no blur, no bloom.

## Sections without photographs

- **A figure as the statement:** one real number in the wide cut, alone on the ground with its unit
  and one line; the wide light cut makes a price read like a title card.
- **The product from another angle:** a detail of the interface cropped large on a `--bg-2` well (a job
  sheet, a meter, a contact sheet), never framed in a drawn window.
- **Steps or a night log:** an ordered list of stages or hours, heads in the wide cut, figures tabular,
  the current one in `--text`, the rest in `--text-3`; a 2px meter with an azure fill is the only line
  that moves.
- **Rows and a form on the ground:** hairline rows with wide titles on the left and the normal width
  on the right; a calculator on the band whose answer is a wide-cut figure.

## Variants

None in the theme, and no light version: a light section breaks the look.

## Motion

Quiet. The hero shows at once. One reveal below the first screen: the photographs fade in once over
`--dur-4` on an ease-out. Hover steps a surface one lightness up. A meter moves only when its value
does. Nothing slides, loops or follows the cursor.

## Not the default

Navy with a bright blue is the old "tech navy" default, usually with a gradient and a glow. Here the
blue is the ground to every edge, there is no gradient, no glow and no light section, the azure stays
tiny, and the wide light type and moonlit photographs carry the page. Keep every blue between hue
230 and 264, never toward violet.

## Never

- A warm accent; the light here is cold.
- A lamp: a radial glow, a halo or a lit card edge.
- A rounded corner or a light section.
- A daylight scene, or a photograph in its own colours beside the duotone ones.
- A heavy display weight, or a head at the normal width.
