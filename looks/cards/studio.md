# Studio

Origin: adapted from Hallmark's Studio theme (MIT, see CREDITS.md).

## Feel

A design studio's proof sheet caught mid-build: cool studio-white paper, blue-black ink, Hedvig
Letters Serif for heads (a contemporary serif with a calligraphic hand in its joins), a clean
Rethink Sans for text, crop marks at the corners of every printed piece, and process-cyan
construction lines at the real metrics of the type. It reads as considered because the type is shown
being measured. Not a warm portfolio with a terracotta accent, not a grey minimal template.

## Best for

Design studios, branding agencies, brand identity, art and creative direction, graphic and editorial
design, type design, case studies and selected work.

**Use it when the real material says so:** the studio has real work photographed where it is used (a
sign on its building, a pack on a shelf) and real type to measure (a client's wordmark). Without
them the guides measure nothing: pick Gallery for photographs, Grid for a whole identity system.

## Type

- **Headings:** Hedvig Letters Serif 400, its one weight, `--tracking-display` (-0.022em), line
  height 1.0, sentence case, `font-optical-sizing: auto` (axis 12 to 24); it holds down to a 25px
  item title at -0.005em. Heads, figures and the wordmark only.
- **Text:** Rethink Sans 400 at 17px, line height 1.55, measure 30.5em, `--text-2`; 500 for strong.
- **Labels, captions, guide readouts:** Rethink Sans 500 a step smaller, sentence case, `--text-3`;
  `tabular-nums` for every measurement. No mono.
- **Swaps:** Rethink Sans replaces Geist (an AI default); the theme's extra-condensed specimen face
  is dropped (two families).

## Colour

- `--bg` cool studio white (lightness 97.2, hue 215); `--bg-2` a band or well; `--bg-3` pressed.
- `--paper-hi` (extra): the brighter proof sheet laid on the paper, for printed pieces and cards.
- `--text` blue-black (hue 250) for heads; `--text-2` reading; `--text-3` labels and readouts.
- `--guide` (extra, process cyan): 1px construction lines only (metric guides, clear-space boxes,
  redlines with dimensions). Many but thin; never type, never a fill.
- `--accent` a deeper cyan, safe on the paper: a link's hover underline, the focus ring, the marker
  on the current row. Type stays ink.
- `--band` the cyan fill (lightness 74) with ink text, on the one action only:
  `.btn { background: var(--band); color: var(--on-band); }`.
- Crop marks in the ink at about 70% (`color-mix(in oklab, var(--text) 72%, transparent)`).

## Surfaces

- Crop marks: eight 1px ticks at the corners of every printed piece (a sheet, a photograph, a card,
  a focused field), set off by a small gap, drawn on a `::before`.
- Two rules: 1px `--line` between rows, 1px ink opening a set. Radius 3px everywhere.
- One shadow (`--shadow`, lit top left) for paper objects only, a sheet or a card; the rest lies
  flat.
- The proof surface: a dot grid (24px, ink at about 20%) behind the hero only, faded out before the
  next section; never the page, never under running text, no grain.
- Two bands a page at most: `--bg-2`, or ink (`--text` ground, `--bg` type). `--band` fills the
  button, never a section.
- Photographs: the work where it is used, level, daylight, verticals straight, true colour,
  crop-marked, a ratio redline beside it. Never a mock-up.

## Sections without photographs

- **A wordmark under construction:** the studio's name huge in Hedvig with its metric guides,
  clear-space box and readouts on the proof surface; the pointer can measure a letter's advance.
- **Systems as specimen cards:** two or three real alternatives as crop-marked cards on `--paper-hi`
  (face, glyphs, real swatch values); a choice switches one board, never a timer.
- **An index that opens:** rows under an ink rule, Hedvig at item size, each opening into the case
  with its photograph at a stated ratio.
- **A size test:** one line at falling sizes (banner, poster, ticket), each on its own guides with
  its real size beside it.

## Variants

None in the theme, and no dark version. The theme's cadmium orange is replaced by process cyan: too
many looks already sit on red-orange.

## Motion

Quiet. One reveal: below the first screen, guides draw in once along their length
(`transform: scaleX` or `clip-path`, `--dur-4`); the hero's construction is there from the start.
Crop marks on a control open a little on hover. Reduced motion: the full construction, still.

## Never

- Cyan type or a cyan flood.
- Warm paper; the ground is cool (hue 215).
- A guide that is not true to the font's metrics, or a dimension that is not the real one.
- A dot grid behind a whole page or running text.
- Hedvig in running text.
- The work shown in a device mock-up.
