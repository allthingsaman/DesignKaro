# Wayfind

Origin: adapted from Hallmark's Wayfind theme (MIT, see CREDITS.md).

## Feel

Public signage set as a page: cool grey paper, blue-black ink, every glyph in Chivo Mono (a sober
grotesque cut to the fixed cell of a departure board), square 2px ink borders, ink plates that carry a
sign, cobalt for what is live and amber for figures on ink. It reads in daylight, at a glance, from
three metres. It is not a developer tool, a dark terminal or a retro departures pastiche.

## Best for

Transit, rail and metro, departures and timetables, stations and airports, logistics, travel booking,
journey planners.

**Use it when the real material says so:** the business has real lines, stops, platforms, times or
routes that people look up. The mono here is the board's face, never a sign that the client is
technical: a software product belongs in Graphite, and a sign-design studio or museum in Grid.

## Type

- **Headings:** Chivo Mono 800, -0.03em, line height 1.0, sentence case. A mono line runs wide, so the
  h1 caps at about 4.75rem and a head stays short enough to read in one look.
- **Text:** Chivo Mono 400 at 16px, line height 1.55, `tabular-nums` on everything, measure 39.5em (a
  mono cell is wide). Mono is the material here: the board's face sets the whole page, prose included.
- **Figures:** minutes, platforms and exits in 800, at `--step-4` or larger when a figure is the
  section's reason; amber on ink, ink on paper.
- **Labels, table heads, buttons:** Chivo Mono 500 a step smaller (buttons in 800), sentence case,
  untracked. Three weights only: 400, 500, 800. Signage reads through mono and borders, never capitals.

## Colour

- `--bg` cool grey paper is most of the page; `--bg-2` for alternate bands; `--bg-3` (the lightest)
  for inputs and a plate's paper face.
- `--text` blue-black, `--text-2` reading, `--text-3` meta. `--line` row dividers on paper; `--line-2`
  is ink, for the 2px border on every surface.
- `--accent` cobalt is what is live: the current stop, a clock, the main button (cobalt fill,
  `--on-accent` text), the focus ring.
- `--band` ink with `--on-band` paper type: the board band, where figures turn amber.
- `--amber` (extra) colours figures on ink, or fills under ink text (a late row). Never text on paper.
  `--ink-rule` (extra) divides rows on the ink band.

## Surfaces

- Rules: a 2px ink border (`--rule` in `--line-2`) on every surface: wells, plates, buttons, the
  underside of the nav, a table's head rule. Row dividers 1px `--line`, or `--ink-rule` on ink.
- Radius 0 everywhere, controls and status marks included. Depth is borders; `--shadow` (a soft drop
  below) only under a surface that floats over another: an open menu, a station picker, a sticky ticket
  bar. Never on a card.
- The plate: a square field of ink (or amber under ink text) inside a 2px border, holding one
  instruction and its figure, the way a sign holds a platform number.
- Bands: `--bg-2` or the ink band, two a page at most. No texture, no gradient.
- Photographs: the network at eye level (platforms, tiled walls, a train in, stairs up to daylight);
  people only from behind and moving. Square, natural colour slightly muted, inside the 2px ink border;
  type never sits on the picture, only on a plate inside the frame; the caption names the station or
  the line. A phone screen built from the real product takes a 9:19.5 frame in that border, no bezel.

## Sections without photographs

- **A departure board on the ink band:** destination in 500, the line as a small square in its own
  colour, minutes in 800 amber at title size, a late row as an amber fill under ink text.
- **A route as steps:** the way out as three or four plates in a row (carriage, stairs, exit), each with
  its figure, joined by a 2px ink rule like a corridor sign.
- **Status as rows:** each line a full-width row with its swatch, its name in 800, its ends in 400 and
  its state at the right edge; the row that just changed gets one cobalt mark.
- **A figure as a sign:** one number in 800 inside a plate, its unit beside it, and a picker of square
  cells joined edge to edge that changes it.

## Variants

- **Platform** (the JSON's light): as above.
- **Night** (the JSON's dark): an ink ground, white type, cobalt lifted to stay readable, and the band
  turned amber with ink type.
- **Signal:** a cobalt ground `oklch(51% 0.22 264)` with white ink and rules `oklch(75% 0.12 264)`;
  the cobalt button becomes the ink one. For a single live-status page.

## Motion

Still, and departure-board stiff: colour changes in `steps(1)` over `--dur-1`, rows update in place,
nothing reveals on scroll. A live mark blinks once when a row updates; it never loops.

## Never

- A proportional face anywhere, not even for prose.
- Amber text on the paper.
- Rounded cards, pills, or the soft shadow on a card.
- A third bright colour beyond a network's own line squares.
- Drawn trains, platforms or carriage rows standing in for the place.
