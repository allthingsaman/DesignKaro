# Bloom

Origin: adapted from Hallmark's Bloom theme (MIT, see CREDITS.md).

## Feel

Daylight on a working sheet: warm off-white paper, umber ink, one round grotesque (Ranade) for
everything, the medium's own grid (a ruler, a timeline, a piano roll) printed behind the product and
fading out, the work as rounded clips on it, and rose rubber on the control you press. It is not a dark
generative canvas with neon glows and not a cream editorial page.

## Best for

Creative tools: music makers, video editors, photo apps, design tools, generative tools, audio tools,
playgrounds, consumer creative apps.

**Use it when the real material says so:** the product has a real canvas to show (a timeline, a piano
roll, a layer stack) and real output to play or download. A sleep-sound app takes Ribbon; a developer
tool takes Graphite; a general product takes Meridian.

## Type

- **Headings:** Ranade 600, `--tracking-display` (-0.024em), line height 1.06, sentence case, one
  colour: the ink.
- **Text:** Ranade 400 at 17px, line height 1.55, `--measure` 34.5em; 500 for labels and controls.
- **Labels:** Ranade 500 a step smaller, sentence case, `--text-3`.
- **Figures in the product:** a ruler's numerals and timecodes in Ranade 500 with `tabular-nums`. Check
  that the Fontshare file has tabular figures; if not, give each timecode a fixed-width box.
- **Swaps:** Hallmark's Gambarino serif moment and Geist Mono are dropped: Ranade alone (Fontshare).

## Colour

- `--bg` warm off-white is most of the page; `--bg-2` and `--bg-3` for wells and the bezel.
- `--text` umber ink, `--text-2` reading, `--text-3` labels; `--line` hairlines, `--line-2` input edges.
- `--accent` rose rubber (hue 348, chosen to leave terracotta behind): the main button's cap, links,
  one lane, the focus ring.
- `--band` umber with pale `--on-band`: one band.
- `--sheet` (extra) the working sheet behind the stage where the grid is printed. `--accent-soft`
  (extra, rose at a tenth) a selected clip or the active lane's fill, never a band or a card.
- Clips in the other lanes are tinted from the ink at low strength
  (`color-mix(in oklab, var(--text) 10%, var(--sheet))`), so rose stays the one colour.

## Surfaces

- **The grid:** the medium's own lines (bars, beats, rows) as hard 1px lines in the ink at very low
  strength on `--sheet` behind the stage. It fades out in steps: a bar or two past the stage at half
  strength, then plain paper. It returns in small crops beside steps and at the close.
- **The work on the grid:** rounded clips (10px, `--radius-2`) with an inset hairline in their tone,
  carrying the real notes or waveform bars; a hairline playhead; a ruler along the top.
- **The main button:** a rubber cap in a recessed bezel: a flat `--accent` disc with a 1px lighter top
  edge, set in a `--bg-3` well with an inset shade, beside its label on a `--sheet` pill. No gradient.
- Radius: pills on controls, 10px on clips, 18px on panels; `--shadow` lifts the stage, no border.
- Removed: the two blurred colour "blooms" (blobs) and the grain.
- Two bands a page at most, never rose. Photographs: daylight at home, hands, an instrument by a
  window; never a studio at night.

## Sections without photographs

- **The input becoming the output on one grid:** what the person gives (a hum, a sketch, a line) as a
  trace on the grid, the result in lanes beneath, and Play really plays it.
- **Choices as cased spines:** options stacked like cases, each with a label and pips for its parts;
  the chosen one slides out and the grid rearranges.
- **The steps along one ruler:** the real canvas in three crops on one shared timeline, a sentence
  under each, never three cards.
- **The result as one clip:** at the close, the finished piece on the grid, ready to download.

## Variants

None in the theme and none in the JSON. A dark canvas is what this look exists to avoid; for a dark
creative product, use Reel or Night.

## Motion

Quiet. Once, in view: the input draws in (clip-path), notes settle into lanes, the playhead glides home
(transform), then all holds. While listening, the cap's ring is lit and steady, never breathing; a press
sinks it 1px. Reduced motion or no JavaScript: the finished arrangement, playhead at the start.

## Not the default

A warm, friendly product page slides easily into the card kit. What keeps Bloom off it: the product's
real canvas is the picture, the grid is the medium's own (bars and beats, not a decorative dot grid),
and the work sits on it as clips; no feature trios, no pill badges, no soft cards in a row.

## Never

- Blurred colour blobs or a dark neon canvas.
- The grid at full strength across a whole section, or a grid with no product on it.
- Italic serif flourishes.
- A rose band or card; rose is the rubber, a link, a lane.
- Glossy or gradient caps.
