# Vantage

Origin: adapted from Hallmark's Vantage theme (MIT, see CREDITS.md).

## Feel

Reality capture at night: the client's own scan of a site, a ridge or an object, set as measured
points on a blue-black ground and lit only by its own heights. Around it the page is instrument-quiet:
a light Geologica with sharpened corners, pale steel ink, frames drawn only at their corners, figures
with their units, one survey yellow for what was found. It is not a particle network or a neon page.

## Best for

Lidar and 3D scanning, land and building survey, mapping and geospatial, point clouds and digital
twins, drone survey, inspection, robotics.

**Use it when the real material says so:** the client has a real scan (a point cloud file of a real
site or object) or real survey photographs, and real figures with tolerances. Without a scan the hero
has nothing to show: for drawings pick Blueprint; for captures from orbit, Rim.

## Type

- **Headings:** Geologica 300 with `font-variation-settings: "SHRP" 100` (its sharpened corners),
  -0.035em, line height 1.0, sentence case; 400 for small titles. Never set on dense points.
- **Text:** Geologica 300 at 17px with `"SHRP" 0`, line height 1.6, in `--text-2`; 400 to stress.
- **Labels and captions:** Geologica 400 a step smaller, sentence case, `--text-3`.
- **Figures:** Geologica 400, `tabular-nums`, the unit a step smaller in `--text-3` after a thin space;
  a figure at statement size may go to 200. There is no mono in this look.

## Colour

- `--bg` blue-black is most of the page; `--bg-2` wells and inputs; `--bg-3` hover.
- `--text` pale steel heads, `--text-2` reading, `--text-3` units and captions. `--line` hairlines;
  `--line-2` corner ticks and the outline of a secondary control.
- `--accent` survey yellow (hue 100, the colour of survey instruments) marks what was found, measured or
  live, and fills the main button (a pill, `--on-accent` text). Never a head, never a fill larger than a
  pill. It replaces Hallmark's lime: acid lime on near-black is the cluster-2 default.
- `--band` light steel (lightness 92, `--on-band` ink) is the second surface, for the spec table.
- `--point-lo`, `--point-mid`, `--point-hi` (extras) colour points by height; found points `--accent`.

## Surfaces

- **The cloud:** from the client's real scan only, thinned to what a phone can draw. Points only, no
  lines between them, no glow: size by distance, colour by height, a soft depth fade by opacity. It
  sits beside or behind the hero head and fades to paper at its edges; it is never under running text
  or behind a form. Without script, a still render of the same scan.
- **Frames:** hairline boxes drawn only at their corners (10px ticks in `--line-2`); full boxes only
  for inputs. `--radius-2` (4px) on surfaces; controls are pills (`--radius-1`).
- **Callouts:** a leader (a hairline with a 3px dot) from a measured point to its figure; two a screen.
- **Bands:** `--bg-2` for one quiet band, or the steel band; two a page at most. No shadows.
- **Photographs:** the real site or object in flat daylight, muted (saturation down a fifth), 4px
  radius; never a sci-fi render.

## Sections without photographs

- **A section cut:** one thin slice through the cloud across the full width as a profile of points,
  two or three heights called out by leader and figure.
- **A scan log on the steel band:** captures in rows with date, area, points and accuracy in tabular
  figures, the live row marked by a small yellow square.
- **Layers as working toggles:** ground, structures, canopy and found items as a ruled list of switches
  that really recolour or hide the cloud beside them.
- **A figure measured:** one number at statement size inside corner ticks, its tolerance beneath.

## Variants

- **Steel** (the JSON's palette): as above.
- **Sodium:** a warm ground `oklch(13% 0.012 55)`, points from `oklch(40% 0.05 50)` to
  `oklch(95% 0.03 80)`, ink warmed, the survey yellow kept as the signal.
- The cloud's subject follows the scan: terrain from above, one object whole, or a room from inside.

## Motion

Quiet. The cloud is still until a person drags it (or uses the arrow keys); it stops when they let go,
with no spin of its own and no drift after release. Hallmark's endless turn, repeating sweep and
pointer tilt are removed. The one reveal: rows or panels fade up once, below the first screen. The
canvas draws nothing while off screen.

## Not the default

Near-black with one acid accent is cluster 2. Vantage stays off it with the survey yellow in place of
lime, the light steel band as a second surface, and the real scan as the picture. With no scan and no
real site photographs, it is a dark template: choose another look.

## Never

- Lines joining points, glow or bloom, or a grid floor running to a horizon.
- A sample, stock or made-up cloud, or a rendered sci-fi scene.
- The cloud under running text or behind a form.
- Monospace labels; figures are tabular Geologica.
- A model that spins by itself or follows the pointer.
