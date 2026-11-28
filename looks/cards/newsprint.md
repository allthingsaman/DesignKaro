# Newsprint

Origin: adapted from Hallmark's Newsprint theme (MIT, see CREDITS.md).

## Feel

A broadsheet in a browser: pale newsprint, warm black ink, a blunt Zilla Slab head over a calm
Spectral book serif, hairlines and column rules for ordinary breaks, a double rule for the major
ones, and a dried brick kept to links and small marks. Photographs run in black and white with a
caption, as a paper prints them. It reads reported and edited, not decorated.

## Best for

Newspapers and local news, journalism and reportage, gazettes and dispatches, op-ed and opinion
columns, press offices, news sites.

**Use it when the real material says so:** the site carries real reporting: bylines, dates and
places, sources, corrections, an archive. Columns for a product or a café are a costume: pick
Monograph for essays, Magazine for features in colour, Almanac for tables.

## Type

- **Headings:** Zilla Slab 700, its one weight, `--tracking-display` (-0.02em), line height 1.05,
  sentence case, roman, for heads, decks and the masthead; the scale makes the hierarchy.
- **Text:** Spectral 400 at 17px, line height 1.55, measure 29em; 500 strong; italic for emphasis.
- **Bylines, datelines, captions, table heads:** Spectral 500 a step smaller, untracked, `--text-3`.
- **Listed figures:** times, prices and results in Spectral `tabular-nums`, right-aligned.
- **Columns:** on wide screens a long text may set in two or three justified columns about 18rem
  wide (`hyphens: auto`, `lang` set) under a column rule; one column on a phone.
- **Drop cap:** a Zilla Slab initial about three lines tall may open one long piece, once a page.
- **Swaps:** the theme's Libre Franklin "agate" is dropped (two families); Spectral's figures do it.

## Colour

- `--bg` pale newsprint (lightness 94, hue 92), most of the page; `--bg-2` a well; `--bg-3` pressed.
- `--text` warm black for heads; `--text-2` reading; `--text-3` bylines and captions.
- `--line` the hairline and column rule (lightness 68, firm as printed); `--line-2` the darker line
  that makes the double rule and sits under a table head.
- `--accent` is the ink itself: the main button is an ink block (`--accent` with `--on-accent`).
- `--brick` (extra, hue 32): links and their 1px underline, a short tick on a rule, the focus ring
  (`--focus: var(--brick)`). Never a fill or a band; under a twentieth of a screen.
- `--band` the ink band with paper type, once a page.

## Surfaces

- Rules, never boxes: hairlines for ordinary breaks, a column rule between columns, the double rule
  (two 1px `--line-2` lines 2px apart) for the major breaks. Radius 0, no shadow anywhere.
- A well is a `--bg-2` field ruled top and bottom, never a bordered card.
- Two bands a page at most: a `--bg-2` band or the ink band. Never a brick field.
- Photographs: black-and-white documentary, the place and its people at a working distance or from
  behind, available light, tones from paper white to ink; the lead picture wide, a 1px `--line`
  border. Each takes a one-line caption beneath that states a fact. Type never on a photograph.
- Texture: at most the faintest fibre on one band, off by default, never under running text.

## Sections without photographs

- **Front page in columns:** one head across the full measure over three justified columns, a drop
  cap and a dateline; column rules between, the double rule above.
- **Listings in ruled rows:** a week, a programme or results; the day or item in Zilla Slab, the
  line in Spectral, the figure right-aligned in tabular figures.
- **The archive by date:** issues or pieces as rows under the double rule, the date at the left, the
  head in Zilla Slab at `--step-1`, the byline beside it.
- **The ink band notice:** a notice reversed out in paper on ink (subscribe, a tip line) with its
  form; brick becomes a hairline on it, never a fill.

## Variants

None in the theme, and no dark version. The theme's "box score" of big figures between double rules
is left out (a stat strip); a figure goes in its sentence or its listing.

## Motion

Still. A link's underline thickens on hover. No reveal, no counter, nothing that types itself.

## Not the default

Zero-radius hairlines, and pale warm paper under a serif, sit between two 2026 defaults. What makes
Newsprint honest is real reporting (bylines, datelines, sources), justified columns, double rules
and captioned black-and-white photographs. Without reporting, choose another look.

## Never

- A sans-serif body or a sans label.
- Brick as a fill, a band or a button; a cool or bright accent.
- Boxed cards, shadows or rounded corners.
- Zilla Slab under 700 or in italic.
- A colour or toned photograph, or any photograph without its caption.
