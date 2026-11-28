# Sport

Origin: adapted from Hallmark's Sport theme (MIT, see CREDITS.md).

## Feel

A results sheet: cool concrete paper, blue-black ink, Saira Condensed 800 capitals over an Albert Sans
body, big condensed figures and mono times, hairlines and one heavier bar rule, and volt as the only
colour, always a fill under ink. Photographs print in the ink, like a race programme. It reads fast
because of the capitals, the numbers and the action, never a slant or a gradient. It is not a
sportswear advert and not a neon gaming page.

## Best for

Running clubs, marathons and races, athletics, sports leagues, fixtures and results, gyms and fitness
classes, training plans.

**Use it when the real material says so:** there are real fixtures, results, times, splits, distances
or a real training plan, and real race photographs. A gym that only wants to look energetic has
nothing to set in the tables: pick another look. A snow-sports club belongs in Piste.

## Type

- **Headings:** Saira Condensed 800, capitals, -0.015em, line height 1.02, upright and roman. A true
  condensed design, so the capitals stack without crowding; the speed is in the capitals, never a slant.
- **Text:** Albert Sans 400 at 17px, line height 1.5, sentence case; 500 for a strong word.
- **Figures:** at statement size (a distance, a field size, a price, a date) Saira Condensed 800,
  `tabular-nums`, from `--step-4` up, the label in Albert Sans beneath. In columns and live data (times,
  splits, bibs) JetBrains Mono 500, a step larger than its label: a stopwatch, never a label or head.
- **Labels, captions, table heads, units:** Albert Sans 500 a step smaller, sentence case, untracked,
  `--text-3`. Buttons in the display capitals with no added tracking.

## Colour

- `--bg` cool concrete (hue 250) is most of the page; `--bg-2` wells and a band; `--bg-3` the row of
  the runner being followed. `--line` rows and grids; `--line-2` the 2px bar rule.
- `--band` and `--volt` (extra) are the volt, a fill that cannot be text. The main button takes it with
  ink type: `.btn { background: var(--band); color: var(--on-band); }`. Volt fills the main button, an
  active row and one highlighted figure, under a twentieth of a screen; never a whole section.
- `--accent` is a deep volt that passes as text on paper: a link's underline on hover, the marker of
  the current row, the focus ring.

## Surfaces

- Two rule weights, never boxed cards: 1px `--line` rules rows and grids; a 2px bar in `--line-2`
  opens and closes a table and breaks a section.
- Radius 4px on controls, inputs and photographs; no pills. Depth from rules and paper steps, never
  shadows: a well is `--bg-2` under a bar rule.
- Bands: `--bg-2`, or one ink band (`--text`) with paper type; two a page at most.
- Photographs: race photography at the runner's eye or lower (a pack mid-stride, shoes on tarmac, a road
  climbing a valley side, a number being pinned on); hard daylight, the motion sharp, cropped tight,
  nobody posing. Printed in the ink on the paper (a duotone), 4px radius, an inset ink hairline at 8%.
  Type on a photograph is paper over an ink scrim from its edge; a small volt plate may hold a frame's
  corner with a fact (the mile, the time). No texture.

## Sections without photographs

- **The race in figures:** three or four real numbers in condensed capitals at display size under the
  bar rule, parted by hairlines, one at most on volt.
- **A working pace planner on the ink band:** the chosen time in mono at display size, every kilometre
  or mile in a ruled grid that changes in place, the finish cell in volt.
- **Results as a sheet:** the bar rule opening and closing a table of bibs and times in mono, the
  followed runner's row lifted a paper step and its latest split on volt.
- **The course as stages:** start to finish as numbered stages on one bar rule, a condensed title and
  one line each, the live stage on volt.

## Variants

None. For a club on snow use Piste; for a loud event poster, Signal.

## Motion

Still. Only state and live data move: a deep-volt underline grows under a link on hover (`scaleX`), a
row lifts one paper step, a live split changes in place and never counts up. No reveal, no parallax.

## Not the default

Flat ink with heavy condensed display for any brand is cluster 5. Sport stays off it with the cool
concrete paper and blue-black ink (not white and black), the upright face, 4px corners, real figures
(times, splits, fixtures) in the tables, race photography, and volt under ink in three places only.

## Never

- Slanted or italic display.
- Volt type or a volt line on paper.
- Medals, trophies, podiums or jersey textures.
- Warm paper.
- Display tracking loosened past zero, or tightened until two capitals touch.
- A figure that counts up.
