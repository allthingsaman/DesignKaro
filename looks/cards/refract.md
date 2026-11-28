# Refract

Origin: adapted from Hallmark's Refract theme (MIT, see CREDITS.md).

## Feel

White plaster in strong sun: near-white paper, deep pool-blue ink, Funnel Display at a light weight for
heads over Funnel Sans, clear white panels whose shadows carry the tint of water, and one water blue. A
real photograph of light on water or through glass does the decorating; everything else stays quiet.
It feels like a cool room on a hot afternoon. It is not a rainbow gradient, not frosted glass and not a
blue tech landing page.

## Best for

Pools and lidos, swimming, bathhouses, spa hotels, resorts, summer businesses, skincare and sunscreen,
eyewear.

**Use it when the real material says so:** the business has real sunlit photographs (its water, its
white walls, its product in hard sun) and something to book by the hour: sessions, lanes, rooms. A
strong photograph of light is the look's whole decoration; without one it is only white and blue, so
choose Linen for calm care or Meridian for a product.

## Type

- **Headings:** Funnel Display 400, `--tracking-display` (-0.032em), line height 1.02, sentence case,
  one colour; 300 for a figure set at statement size. Heads stay calm; the light is the loud part.
- **Text:** Funnel Sans 400 at 17px, line height 1.6, `--measure` 29.5em, in `--text-2`; a lead a step
  up.
- **Labels, table heads, times:** Funnel Sans 500 a step smaller, sentence case. Both Funnel faces have
  tabular figures by default, so times line up with no setting.
- Never mono, never capitals.

## Colour

- `--bg` warm near-white plaster is most of the page; `--bg-2` and `--bg-3` for bands and wells.
- `--text` deep pool blue for heads, `--text-2` reading, `--text-3` captions.
- `--line` horizontal hairlines in tables and lists; `--line-2` input edges.
- `--accent` water blue (hue 234): the main button (`--on-accent` text), focus, the present-time
  marker, links on hover.
- `--band` a pale water shade (lightness 86) with ink `--on-band`: the close or one statement.
- `--shade` and `--shade-2` (extras) are the water's two tones: the tint in panel shadows, the bars of
  a chart of the day. `--accent-soft` (extra) a hovered row or the next open session.

## Surfaces

- **Clear panels:** white, at high opacity where one sits over a photograph, never blurred. Their
  shadow (`--shadow`) falls down and right from one sun and carries the water's tint. A panel takes the
  shadow or a border, never both.
- Radius: pills on controls (`--radius-1` 999), 12px inside panels, 22px on panels.
- Hairlines horizontal only, in tables and lists.
- Two bands a page at most: `--bg-2` and the pale water band.
- **Photographs:** bright, sunlit, hard shadows: water, white architecture, the product in sun; no
  people posing. Square when full-bleed, 22px corners inside the container, no duotone. The hero
  photograph of light on water sits on the side away from the head; the head stays on plain paper.
- Removed: the generated caustics and prism light that moved across the ground. A moving light texture
  belongs to the glow family; the real photograph does that job.

## Sections without photographs

- **Sessions as lanes:** long ruled rows, the time in Funnel Display at `--step-3`, a status pill at the
  right edge, the next open row on `--accent-soft`.
- **A figure in sun:** one real number (the water's temperature, the pool's length) at `--step-6` in
  Funnel Display 300, its unit and source in one `--text-3` line.
- **The day as bars:** the opening hours as slim bars whose height is real demand or daylight, the
  present hour marked by an accent dot, the rest in `--shade`.
- **The product on the table:** the real product, or its real screen, on a clear panel with its tinted
  shadow; a larger cast shadow only under this one lead object.

## Variants

The JSON ships the light "pool" colourway only.
- **Noon (not in the JSON):** ink `oklch(20% 0.01 260)` and an accent close to black, so the photograph
  carries all the colour and the water tint stays only in the shadows. Build it as custom tokens and
  check contrast.
- Hallmark's "glass" light (a prism fan drifting across the page) is left out with the caustics.

## Motion

Quiet. A panel lifts 2px on hover, its longer shadow faded in by opacity on a pseudo-element. One
reveal at most, below the first screen. Nothing moves by itself: no moving water, no drifting light.

## Never

- Frosted glass or backdrop blur.
- Rainbow gradients, spectral borders or a gradient button.
- Grey drop shadows; every shadow carries the water's tint and falls from one sun.
- Generated caustics or any moving light behind text.
- Type over the bright part of a photograph.
