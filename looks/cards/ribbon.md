# Ribbon

Origin: adapted from Hallmark's Ribbon theme (MIT, see CREDITS.md).

## Feel

The hour before sleep, set quietly: warm off-white paper or a blue-black night, one upright grotesque
(Figtree) at a quiet weight for everything, hairline rules instead of boxes, machined controls lit
from above that really set the levels, and one teal. The calm comes from light type, still pictures
and well-made parts. It is not a glossy wellness app and not a sky of stars and moons.

## Best for

Sleep apps, soundscapes and white noise, meditation and breathing apps, ambient audio, wind-down and
rest products, headphones, audio subscriptions.

**Use it when the real material says so:** the product has real controls that do something (levels to
set, a timer, a mix) and real sounds to play, and its pictures can show the night held still. A
medication app takes Dose; a therapist takes Linen; a music-making tool takes Bloom.

## Type

- **Headings:** Figtree 400, upright, `--tracking-display` (-0.035em), line height 1.04, sentence
  case, one colour; 500 for small titles (a panel's name, the wordmark).
- **Text:** Figtree 400 at 17px, line height 1.6, `--measure` 29.5em, in `--text-2`; 500 for a part's
  name and value.
- **Labels:** Figtree 500 a step smaller, sentence case, untracked, `--text-3`.
- **Figures:** levels and big figures in Figtree 400 with `tabular-nums` (its default figures are
  proportional), so a level does not jitter as it changes.
- **Swap:** Hallmark set heads in Instrument Sans over Figtree. Instrument Sans is an AI default, and
  two similar sans side by side read as a mistake, so Figtree does everything.

## Colour

- `--bg` warm off-white; `--bg-2` and `--bg-3` the panel steps.
- `--text` warm near-black, `--text-2` reading, `--text-3` labels.
- `--line` hairlines in reading sections; `--line-2` input edges.
- `--accent` teal (hue 190, lightness 44) is the one lit thing: the main button (`--on-accent` text),
  the focus ring, a fader's fill and index line, one figure.
- `--band` deep teal night (lightness 26) with `--on-band`: the section where the instrument sits.
- `--accent-soft` (extra) a fader's track or a pressed pill, never type. `--metal-hi` and `--metal-lo`
  (extras) the lit face and the shaded edge of a machined cap.

## Surfaces

- Rules, not boxes, in reading sections: 1px `--line` hairlines.
- Radius: pills on controls (`--radius-1` 999), 6px on parts such as fader caps, 20px on panels.
- **The instrument:** a panel on `--bg-2` with `--shadow`, holding a recessed bed (an inset shadow) of
  vertical faders. Each cap is `--metal-hi` with a solid `--metal-lo` lower edge and three fine grip
  lines; no gradient. A sunk slot fills with the accent up to the level, ticks on either side. Every
  fader is a real input (`role="slider"`, keyboard steps).
- Removed: the always-on generated night behind the hero, its CSS loop and the noise grain. The hero
  is a still photograph of the night, or the instrument on the deep band.
- Photographs: the night held still and close (a window, a lamp, a far train), low light, no person;
  20px corners, no border.
- Two bands a page at most: the deep band and a `--bg-2` band.

## Sections without photographs

- **The instrument as the hero:** the product's real controls as a machined panel on the deep band,
  beside a one-line head.
- **Rows as levels:** each sound's name in Figtree 400 at `--step-2` on hairlines, a line about it, its
  level as a figure; the same panel beside it, kept in sync.
- **The night as a curve:** how the mix changes over the hours, drawn as lines on a real time axis with
  a draggable handle; a chart, never a decorative wave.
- **The price under the night:** the figure at `--step-6` on the deep band, one line, the one pill.

## Variants

- **Two-in-the-morning (the JSON's dark):** a blue-black ground, warm pale ink, the accent turned to a
  lit-window amber (lightness 82) with dark text on it, the metal darkened, the band still deep teal.
- **Moss (not in the JSON):** sage paper `oklch(89% 0.034 140)`, ink `oklch(22% 0.03 150)`, an ochre
  accent `oklch(48% 0.115 70)`. For a daytime rest or breathing product; build it as custom tokens and
  check contrast.

## Motion

Quiet. Levels ease to a new value (a transform on the fill) and never jump; a pressed pill sinks 1px.
Sound plays only after a press of Listen, and Stop or Esc ends it. Nothing loops, and there is no
ambient canvas. With reduced motion, levels set at once.

## Never

- Stars, moons or a navy-to-violet sky.
- Drawn waveforms or equalisers; levels live on faders and lines.
- Italic or heavy heads.
- Looping ambient animation, or sound that starts by itself.
- Gradient metal or glossy plastic controls.
