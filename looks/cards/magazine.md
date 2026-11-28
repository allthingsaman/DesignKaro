# Magazine

Origin: adapted from Hallmark's Editorial theme (MIT, see CREDITS.md).

## Feel

A contemporary magazine: warm white uncoated stock, a printed black with a faint cool tilt,
Bricolage Grotesque at 800 squeezed to width 75 for every head, Source Serif 4 for reading and the
standfirst, square corners, a heavy ink rule opening each section, one printer's green kept tiny.
The condensed head, the serif standfirst and the rule carry it; it is not a serif journal.

## Best for

Magazines and journals, culture and city guides, interviews and longform features, design annuals,
issues and lookbooks, a brand's own publication.

**Use it when the real material says so:** the business publishes features with pictures taken for
them (hands at work, rooms, printed pages) and real issues and dates. Without them it is a template:
pick Monograph for writing, Newsprint for reporting, Gallery when the pictures are the work.

## Type

- **Headings:** Bricolage Grotesque 800 at width 75 (`font-stretch: 75%`) and optical size 96,
  `--tracking-display` (-0.012em), line height 0.95, sentence case.
- **Text:** Source Serif 4 400 at 18px, line height 1.55, measure 30em, `--text-2`, optical size
  automatic, `oldstyle-nums` in running text; 600 for strong; italic for quotations only.
- **The standfirst:** under every head, Source Serif 4 at `--step-1` to `--step-3` in `--text`, line
  height 1.2 at the large end; the argument in one breath.
- **Labels, captions, controls, bylines, table heads:** Bricolage 500 at full width and "opsz" 12, a
  step smaller, sentence case; captions `--text-3`; lining tabular figures. No mono.
- **Swaps:** none; the theme's two faces are kept.

## Colour

- `--bg` warm white stock (lightness 97, hue 86); `--bg-2` the well; `--bg-3` pressed.
- `--text` cool black (hue 280) for heads and standfirsts; `--text-2` reading; `--text-3` captions.
- `--line` hairlines between rows, columns and figures; `--line-2` under a table head and on inputs.
- `--accent` the printer's green (hue 152): a link's hover underline, one tag, the focus ring. Under
  a twentieth of a screen; never a rule, never a band.
- The main button is an ink block: `.btn { background: var(--text); color: var(--bg); }`; a second
  action is a 1px ink outline. Both square, 48px tall, in the label face.
- `--band` the ink band with paper type, once a page.

## Surfaces

- Two rule weights: a heavy 4px ink rule opens a section or a table, the head flush under it; 1px
  hairlines inside. Nothing is boxed, nothing casts a shadow.
- Square corners on everything: controls, tags, inputs, wells, photographs. Depth is a paper step: a
  well is `--bg-2` under a `--line-2` hairline.
- Two bands a page at most: a `--bg-2` well and one ink band. Never a green band.
- Photographs: seen close (hands at work, an object on a bench, a room in daylight), soft window
  light, people from behind; square, full-bleed or cut to a column edge.
- One cover line: once a page a head may cross a photograph, over a dark scrim on the picture.
- No texture.

## Sections without photographs

- **Contents as rows:** under the heavy rule, three to six hairline rows: a title in the condensed
  head at `--step-3`, its standfirst in the serif beside it, the page or date at the far edge.
- **The standfirst as a statement:** one or two sentences in Source Serif at `--step-4`, alone.
- **A quotation set large:** one real line from an interview in the serif italic at `--step-3`, the
  speaker's full name beneath in the label face.
- **The order as a spec sheet:** a subscription or issue order on the `--bg-2` well, its facts in a
  ruled table beside the fields, the total in the condensed head, updated as the quantity changes.

## Variants

None in the theme, and no dark version. The theme's row of big figures on the ink band is left out
(a stat strip): each number goes inside its sentence.

## Motion

Still. Only state: a green underline grows under a link (`--dur-2`, ease-out), a button darkens one
step, a total changes in place. No reveal, nothing on scroll.

## Not the default

Heavy rules with square corners sit near the broadsheet default. What carries Magazine is the serif
standfirst under every condensed head, the warm stock against the cool black, real photographs seen
close, and green kept to a hover. A brand with no issues or features should not wear it.

## Never

- A serif head: Source Serif sets text, standfirsts and quotations, never `h1` to `h3`.
- Bricolage at its default width.
- Rounded corners, pills, shadows, or a rule in green.
- Two picture sections in a row; follow each with rows, a standfirst or a table.
- An all-capitals head or label.
