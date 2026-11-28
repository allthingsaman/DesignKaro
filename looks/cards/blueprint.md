# Blueprint

Origin: adapted from Hallmark's Blueprint theme (MIT, see CREDITS.md).

## Feel

A drafting sheet as a material: Prussian-blue paper, a white line for ink, Chakra Petch drafted
capitals over Overpass, measurements in Overpass Mono with their units, keylines instead of cards, and
photographs printed as cyanotypes, the sheet's blue in the shadows and its white in the light. It
reads technical because everything is a line, a dimension or a print on one ground. It is not a dark
product page with a blue gradient and not a glowing wireframe.

## Best for

Engineering and structural firms, construction, surveyors, architects, fabrication and prefab,
renovation, timber frame, drafting and planning services.

**Use it when the real material says so:** the business has real drawings, real stage schedules and
real measured projects (spans, areas, years) for the page to carry. A firm with only photographs of
finished rooms belongs in Gallery; a contractor whose story is the pour and the site, in Formwork.

## Type

- **Headings:** Chakra Petch 600, -0.012em, one weight a head. The h1 and h2 are capitals at line
  height 1.02; the h3 is sentence case.
- **Text:** Overpass 400 at 17px, line height 1.6, in `--text-2`; reversed on the sheet, so never
  lighter than 400. Overpass 500 for labels and controls.
- **Labels, captions, table heads, meta:** Overpass 500 a step smaller, sentence case, `--text-3`.
- **Mono:** Overpass Mono 500 sets a measurement with its unit, a drawing or stage number, a year on a
  dimension string, and code. Nothing else.
- **Swap:** Hallmark set IBM Plex Sans and Mono, now an AI default. Overpass and Overpass Mono, a
  matched pair drawn from highway signage, take their places.

## Colour

- `--bg` Prussian blue is most of the page: the sheet is the colour. `--bg-2` and `--bg-3` are
  darker steps for wells and bands.
- `--text` white line ink for heads, `--text-2` for reading, `--text-3` for captions.
- `--line-2` (near-white) draws the keylines; `--line` (a mid blue) splits rows and draws the second
  keyline inside a figure.
- `--accent` is the white line itself, the same as `--text`. The main button is a white block with
  blue type (`--on-accent`); the focus ring is white. No other colour exists on the sheet.
- `--band` the deepest blue with white type; `--grid` and `--grid-2` (extras) are the minor and major
  lines of the drafting grid.

## Surfaces

- Lines only: a 1px `--line-2` keyline on every surface, and a second 1px keyline 5px inside on a
  figure or a photograph. Radius 0, no shadow; depth is a second line or a darker ground.
- The dimension string: a hairline with a 45° tick at each end and short extension lines, its value
  set above it in mono. It measures something real, never a decoration.
- The grid: 24px minor lines in `--grid`, 120px major lines in `--grid-2`, only under a drawing, a
  schedule or a chart of real data.
- Bands: `--bg-2` or `--band`, two a page at most.
- Photographs: structures built and building, shot square-on so they read like drawings (a frame going
  up, a roof from below, a model on a table), printed as cyanotypes inside the double keyline. Choose
  frames with a real white and a real shadow. Type over one sits on a `--bg-3` scrim from its edge.

## Sections without photographs

- **A figure on a dimension string:** one real number in Chakra Petch at display size, set on a string
  between its two real ends (a first year and now, the smallest and largest span), the ends in mono.
- **The table as a drawing register:** a stage schedule or price list as a keylined table, stage
  numbers in mono in their own column, a 2px line under the head row.
- **The form as a title block:** fields as cells of a keylined block, each label at its cell's top
  left, the submit as the white block at its foot.
- **Options as elevations:** two choices side by side parted by one heavy line, or stages as ticks
  along one long dimension string, each a numeral, a title and a line.

## Variants

- **Cyanotype** (the JSON's light): white on Prussian blue, as above.
- **Whiteprint** (the JSON's lightAlt): a near-white sheet, the blue as ink and accent, a blue band
  with white type, the grid in blue.
- **Brownline:** buff ground `oklch(86% 0.045 80)`, brown ink `oklch(28% 0.05 50)`, muted
  `oklch(45% 0.05 55)`, and a red pencil `oklch(45% 0.19 28)` for annotations only, never a button.

## Motion

Quiet. The one reveal: a rule or a dimension string draws itself once, `scaleX` from its left tick
over `--dur-4` on `--ease-out`, below the first screen. Hover on a keylined surface that links darkens
its ground one step.

## Never

- Filled cards, blur or lifted panels: the sheet has lines, not layers.
- A second colour on the blue sheet, in type or in a photograph.
- A drawing made up to stand in for a project, or a dimension string with an invented value.
- The grid as wallpaper behind prose.
- Rounded corners, or a lowercase h1 or h2.
