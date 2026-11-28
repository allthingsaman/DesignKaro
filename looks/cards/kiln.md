# Kiln

Origin: adapted from Hallmark's Kiln theme (MIT, see CREDITS.md).

## Feel

A dark workshop with the kiln door open a crack: a near-black ground, cream ink, Boska's cut
high-contrast serif over a plain Onest, and heat only where something is hot. The photographs carry
the fire; a ramp from ash through oxblood, ember and amber to white heat colours a temperature as it
climbs. Warm in one place, cold everywhere else. Not a dark luxury page with an orange button.

## Best for

Kilns and pottery studios, glassblowers, foundries and blacksmiths, workshops that fire or forge,
ceramics classes, makers whose work goes through heat.

**Use it when the real material says so:** the studio has real firing data (a schedule, a logged
curve, cone and peak temperatures) and photographs of the work in low light. Without the data the
ramp has nothing to colour. A pottery studio shown in daylight wants Clay; finished objects for sale
on a calm page want Atelier.

## Type

- **Display:** Boska 500 (from Fontshare), tracking -0.02em, line height 1.04, sentence case, roman,
  one colour per head; a statement may run to `--step-6` at line height 1.0.
- **Figures:** a temperature, a firing time or a key price in Boska 500, lining and tabular, at
  -0.03em, the unit (°C, h) in the same face; one lone figure a page may run twice the hero head.
- **Text:** Onest 400 and 500 at 17px, line height 1.55. **Labels, axis ticks, table heads:** Onest
  500 one step smaller, sentence case, untracked, `--text-3`. No mono.
- **Swaps:** Hallmark set text in Geist and figures in Geist Mono. Geist is now an AI default, so
  Onest, a plain grotesque with a little warmth, takes its place, and the mono is dropped.

## Colour

- `--bg` near-black (lightness 13, hue 40) so the heat has somewhere to rise from; `--bg-2` smoked
  wells and the band (`--band` is the same step, with `--on-band` cream); `--bg-3` for hover.
- `--accent` ember. It passes contrast, but here it is only ever a fill: the main button, a pill
  (`.btn { background: var(--accent); color: var(--on-accent); }`), a slider's thumb, the live point
  on a curve, the focus ring. Never a letter: all type stays in the three `--text` steps of cream.
- `--heat-1` to `--heat-6` (extras): oxblood low to white heat at the peak. They colour a real
  temperature, in steps, each band of degrees its own colour, and nothing else.

## Surfaces

- Rules: 1px `--line` between rows, on a well's edge and a chart's grid. Radius 28px (`--radius-3`)
  on photographs and built screens, 16px (`--radius-2`) on wells and inputs, pills on controls.
- Wells are smoked: `--bg-2`, a 1px `--line` edge, no shadow, never blurred, never nested. `--shadow`,
  a deep low drop, only under a built screen standing on the ground or a photograph.
- Heat never fills a box, a band or the ground, and no text sits on it. A range track is three flat
  steps (`--heat-2`, `--heat-4`, `--heat-6`), never a gradient. Two bands a page at most. No texture.
- Photographs: the work, close and in low light: a kiln at temperature, glaze, pots on a shelf, hands
  in clay, lit by the kiln, a lamp or a window. A 1px inset ring of cream at 8%. Type only on the dark
  side, over a straight scrim of `--bg` at 40 to 65%.

## Sections without photographs

- **A firing schedule as rows:** each segment's rate and target in Boska figures, keyed by a short bar
  of the heat step its target reaches.
- **A reading set as a statement:** a temperature or a warning in Boska at `--step-6`, cream on the
  ground, the hour and the kiln beside it in Onest; nothing else on the screen.
- **A log as a full-width table:** date, firing and cone in Onest, the peak in Boska keyed to its heat
  step, a small line of the whole curve per row in `--text-2`.
- **One figure on the smoked band:** a price or a temperature, the action beside it.

## Variants

- **Ember** (the default, as the JSON ships it).
- **Bisque** (the JSON's `lightAlt`): pale clay ground, dark ink and band, a deep amber fill. The heat
  steps run pale to dark, so the hottest step keeps the strongest contrast.
- **Reduction:** an oxblood ground `oklch(21% 0.06 22)`, ink `oklch(95% 0.02 85)`, the signal
  `oklch(84% 0.12 62)`; the heat steps begin at the ground. Only for a studio that fires reduction.

## Motion

Quiet. One reveal: the firing curve draws once from the left as it comes into view (a clip-path),
never in the first screen. A live reading changes only when the sensor does. Nothing pulses.

## Not the default

Near-black with one orange accent is a 2026 default. Here the ember never colours a letter, the heat
steps appear only on real temperature data, and photographs of work in the fire carry the warmth.
With no real curve or schedule, choose another look.

## Never

- The heat steps as a fill behind text, on the ground or across a band, or as a gradient.
- Orange type, or a glow on hover or round the ember; the ember is a flat fill.
- A bright, flat-lit photograph, or a pot on a white studio backdrop.
- A third hue beside the heat steps, or an invented firing curve or temperature.
