# Rim

Origin: adapted from Hallmark's Rim theme (MIT, see CREDITS.md).

## Feel

An instrument at night: warm black paper, warm off-white ink, Switzer at a medium weight, JetBrains
Mono for every number that measures something, square surfaces parted by hairlines, an amber signal
and a sky-blue second, and the earth shown the way an instrument sees it, from straight above. It
reads exact because every edge is hard and every time carries its zone. It is not a sci-fi page of
starfields and halos and not a neon dashboard.

## Best for

Space and satellite companies, earth observation, ground stations, telemetry, hardware and sensors,
drones, mission control software, aerospace.

**Use it when the real material says so:** the business has real captures, real pass windows, real
coordinates and times for the page to show. A software company with code and logs but no captures
belongs in Graphite; a survey or scanning firm with point clouds, in Vantage.

## Type

- **Headings:** Switzer 500 (from Fontshare), -0.04em on the hero head and -0.03em on section heads,
  line height 1.02, sentence case. Medium, never bold.
- **Text:** Switzer 400 at 17px, line height 1.55, in `--text-2`; 500 for a strong word.
- **Labels, captions, table heads:** Switzer 500 a step smaller, sentence case, `--text-3`, never mono.
- **Measurements:** JetBrains Mono 400, tabular, for every time, coordinate, area, price and duration.
  A time always carries its zone, UTC by default. A measurement that is the point sets at `--step-4`
  or `--step-5` at -0.03em, its unit or zone at half size in `--text-3`. Mono never sets a head, a
  label or a paragraph.
- **Swaps:** amber (hue 66) replaces Hallmark's orange so the looks spread across hues; JetBrains Mono
  replaces Geist Mono, now an AI default.

## Colour

- `--bg` warm black (lightness 9) is most of the page; `--bg-2` lifts a well; `--bg-3` (darker) sinks
  an input or the chosen row, never a raised card. `--text-3` for units and meta.
- `--line` hairlines above section heads, around wells and between rows; `--line-2` input borders and
  corner ticks.
- `--accent` amber is the action and the current state: the main button (amber fill, `--on-accent`
  text), the focus ring, a small square on the chosen row. Under a twentieth of a screen.
- `--sky` (extra) is the second state: a pass window on a time axis, a scheduled capture. Nothing else
  is coloured.
- `--band` is the `--bg-2` step with `--on-band` text; there is never a light band.

## Surfaces

- Zero radius: nothing on the page is round. Depth by lightness only; no shadow, glass, halo or texture.
- Corner ticks: a well or a photograph may drop its border for two 12px L-shaped ticks in `--line-2`
  at opposite corners, set just outside the frame.
- Bands: `--bg-2` or `--bg-3`, edged by hairlines, two a page at most.
- Photographs: the earth straight down at the scale a capture delivers (a field, a coastline, roofs, a
  river mouth), sharp edge to edge, no horizon, no sky, no planet. Square, natural colour a little
  desaturated, a 1px inset ring of ink at 8%; the capture's facts in mono on a solid `--bg` strip.

## Sections without photographs

- **Measurements as figures:** two to four real quantities in mono at display size across the width,
  parted by vertical hairlines, each unit half size in `--text-3`.
- **A diagram of real time:** a UTC axis in hairlines with ticks, the window as a 10px `--sky` band,
  each event a 1px pin with its time in mono beside it.
- **The product built:** the order or the queue in a `--bg-2` well with corner ticks, fields in mono,
  the chosen row on `--bg-3` with an amber square.
- **Ruled rows, then the form:** titles left and lines right on hairlines; values typed in mono.

## Variants

- **Night** (the JSON's palette): as above. Rim is dark only.
- **Station:** a navy ground `oklch(19% 0.055 262)`, rules `oklch(32% 0.06 262)`, amber kept for the
  action at `oklch(76% 0.14 55)`, and ice `oklch(84% 0.1 200)` in place of the sky for the second
  state. The ice never becomes the main signal: cyan leading on a dark ground is an AI tell.

## Motion

Still. A state changes over `--dur-2` on `--ease-out`; a live time updates once a minute. Nothing
pulses, loops or reveals.

## Not the default

Near-black with one accent and mono labels is cluster 2. Rim stays off it with the sky second signal
and its own job, labels in Switzer, every measurement with its unit or zone, corner ticks, and real
photographs from straight above. Without real captures and times, choose another look.

## Never

- Anything round: a pill, an avatar circle, a rounded button or frame.
- A bare time without its zone; `09:30` alone is the page lying.
- Bold display (Switzer 500 is the ceiling); starfields, glows, or an orbit traced round a globe.
- A third colour, or a translucent panel over a photograph.
