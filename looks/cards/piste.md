# Piste

Origin: adapted from Hallmark's Piste theme (MIT, see CREDITS.md).

## Feel

A mountain morning in print: snow-white paper, cold near-black ink, Barlow Condensed 800 capitals for
every head and figure, square edges on 2px ink rules, and one cobalt doing all the colour work, from
the main button to a full field. Photographs bring the mountain in, crisp and in full colour, cut
square, and the paper is the snow they open onto. It is not a lens-flare resort brochure, a sporty
gradient or a rounded app.

## Best for

Ski resorts and ski schools, mountain and snow sports, lift tickets and season passes, alpine clubs,
trail running and outdoor clubs.

**Use it when the real material says so:** there are real conditions (snow depth, lifts open, the
morning's temperature), real lessons, groups, times and prices, and real daylight photographs of the
mountain. A road race or a running club with results belongs in Sport; a nature reserve or walking
trail, in Hedgerow or Field.

## Type

- **Headings:** Barlow Condensed 800, capitals, roman, -0.005em; line height 1.0 on a head that can
  wrap, 0.9 only on a single line that cannot. Condensed, so it sets a step larger: section heads at
  `--step-4` and up, the hero head up to about 8rem.
- **Figures:** Barlow Condensed 800, tabular, from `--step-5` to twice it; cobalt on snow, white on the
  field. The label beneath in Barlow 500.
- **Text:** Barlow 400 at 18px, line height 1.5; 500 for a strong word. It is read outdoors on a phone,
  so never lighter.
- **Buttons:** Barlow Condensed 800 capitals at 18px, untracked. Nav links, table heads and captions:
  Barlow 500 a step smaller, sentence case, `--text-3`.

## Colour

- `--bg` snow is most of the page; `--bg-2` under a form or a dense table; `--bg-3` a pressed state.
- `--text` cold ink, `--text-2` reading, `--text-3` meta. `--line` rows; `--line-2` the 2px ink rules.
- `--accent` cobalt: the main button (cobalt fill, `--on-accent` white), a link's hover, figures on
  snow, the focus ring.
- `--band` is the same cobalt as a field with white type. Cobalt is the only colour on the page.
- `--accent-deep` (extra) is the hover and pressed step of anything cobalt.

## Surfaces

- Rules: `--rule` (2px) in ink above a list, a figure row or a table's head, and under a floating bar;
  1px `--line` between rows. Ruled, never boxed.
- Radius 0 on everything: wells, photographs, inputs, controls and tags are cut square. Depth is flat:
  a paper step or the cobalt field, never a shadow.
- Bands: the cobalt field or `--bg-2`, two a page at most.
- Photographs: the mountain in daylight and colour (a group on a slope from behind, a line of children
  after an instructor, skis standing in fresh snow, a lift against the sky); crisp and high-key, never
  a dusk grade or a flare. Square, with an inset ink hairline at 8%. Ink sits straight on bright snow;
  white type sits on sky only over a cold ink scrim.
- No texture, no blur.

## Sections without photographs

- **A figure row as a lift board:** today's real conditions in condensed capitals up to twice
  `--step-5`, cobalt on snow, under a 2px ink rule and parted by hairlines, each with one Barlow line.
- **A statement on the field:** one short line in condensed capitals at display size, white on cobalt
  edge to edge, the line the morning report would shout.
- **Steps or a timetable:** an ordered list with each numeral in cobalt over a 2px ink rule, a capital
  title and one line; or a ruled table of times and groups.
- **A form as a ticket desk:** square 52px inputs and ink steppers on `--bg-2`, the cobalt button the
  only colour on the band.

## Variants

- **Snow** (the JSON's light): as above.
- **Night-piste** (the JSON's dark): a cold dark ground, white ink and 2px white rules, the cobalt
  lifted with dark type on it, and a lighter cobalt step for hover.
- **Blue-run:** the whole page is the cobalt field under white ink; white takes the controls and the
  focus ring. For a single season-pass or race-day page.

## Motion

Still. A control steps to `--accent-deep` on hover over `--dur-1` on `--ease-out`. Nothing draws in,
loops or follows the scroll.

## Never

- Rounded corners, pills or soft cards.
- Sky gradients, sunset grades or lens flare.
- Drawn mountains, snowflakes or piste maps (the resort's own published map may be shown as it is).
- Cobalt running text, or cobalt as a card fill on snow.
- Lowercase or light condensed display.
- A second accent hue.
