# Monograph

## Feel

Reading first: off-white book paper, a warm ink, Literata for heads and text (a serif drawn for long
reading on screens), petrol-ink links, notes in the margin beside a true reading column, and a small
clean Libre Franklin for the interface. Soft corners and a pale blotting-paper band for the key
passage keep it from being a page of hairlines. A well-set book, not a newspaper or a blog template.

## Best for

Writers and journalists, newsletters and essays, research groups, universities, nonprofits that
publish reports, publishers, personal sites, podcasts with transcripts.

**Use it when the real material says so:** there is real writing people read to the end: essays,
reports, papers, transcripts, a back catalogue with dates. Three paragraphs of copy give the measure
nothing to hold: pick Ledger for a firm, Magazine for a publication led by pictures, Newsprint for
reporting.

## Type

- **Headings:** Literata 500, `--tracking-display` (-0.01em), line height 1.12, sentence case; 600
  only for a small head. `font-optical-sizing: auto`, so large heads take the finer display cut. The
  desktop ratio is a gentle 1.25: heads sit a few steps above the text.
- **Text:** Literata 400 at 19px, line height 1.65, measure 31em (60 to 70 characters), in
  `--text-2`; 600 for strong; italic for emphasis, titles and quotations. `oldstyle-nums` in running
  text, lining tabular figures in tables.
- **Interface:** Libre Franklin 500 (600 for the current item) for navigation, buttons, form labels,
  index dates and note numbers; a step smaller, sentence case, untracked. Never a paragraph.
- **Notes:** margin notes in Literata 400 at `--step--1`, `--text-3`, level with their line; on a
  phone each drops under its paragraph. Footnotes numbered and linked both ways.
- **Swaps:** Newsreader, now an AI default, is replaced by Literata.

## Colour

- `--bg` book paper (lightness 97.5, hue 95) is the page; `--bg-2` a well or code block; `--bg-3`
  pressed.
- `--text` warm ink for heads, `--text-2` reading, `--text-3` notes and dates; `--line` hairlines,
  `--line-2` input borders and under a table head.
- `--accent` petrol ink (hue 215, lightness 42): links (always underlined), the current index item,
  the main button (`--accent` with `--on-accent`). Under a twentieth of a screen.
- `--band` the blotting-paper band, a pale petrol grey (lightness 93.5) with ink type, for the one
  key passage or the newsletter sign-up. Once a page.

## Surfaces

- Soft corners: 4px on controls (`--radius-1`), 6px on wells and on the blotting band when it sits
  inside the container (`--radius-2`), 8px on photographs (`--radius-3`). No shadows.
- Hairlines only where a book has them: under index rows, above footnotes, under a table head. Space
  does the rest.
- Two bands a page at most: the blotting band or a `--bg-2` well.
- Photographs: few and chosen; an author portrait in black and white or natural light, a figure from
  the research with its caption. Never a hero picture on every article.
- No texture.

## Sections without photographs

- **The index as a contents page:** each piece a row, the date in Libre Franklin at the left, the
  title in Literata at `--step-2`, one line on what it argues; years as quiet heads.
- **The key passage on the blotting band:** one paragraph or quotation from the real text at
  `--step-2`, its source beneath.
- **The article with its margin:** the column with notes beside it and footnotes at its foot; this
  is the page's mass.
- **A real table:** figures from the research, tabular and right-aligned, a source line beneath.

## Variants

- **Dark (in the JSON):** warm near-black paper, warm off-white text, the petrol lifted to lightness
  78; the blotting band becomes a raised paper step (lightness 24). For reading at night, when
  readers expect it.

## Motion

Still. Only state: a link's underline thickens, a margin note darkens when its number is hovered or
focused. No reveal, no progress bar.

## Not the default

Serif text between hairlines and square boxes is the broadsheet default. What carries Monograph is
the true measure with notes in its margin, the blotting band, the soft corners and the petrol links.

## Never

- A hero picture on every article.
- Cards for posts; the index is a list.
- Sans-serif body text.
- A page made only of hairlines and square boxes.
- Lines wider than the measure, or margin notes turned into a sidebar of widgets.
- Petrol on a large fill; it is a link colour.
