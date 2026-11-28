# Vellum

Origin: adapted from Hallmark's Vellum theme (MIT, see CREDITS.md).

## Feel

An old printing house: a parchment ground, umber ink, Grenze Gotisch for the two largest heads, a
plain Hanken Grotesk for everything read, hairlines and double rules, and ultramarine as the one
pigment. The gothic face carries the age, so nothing else is ornamented: no tavern, no distressed
pastiche, no cream-and-serif editorial page.

## Best for

Coffee roasteries, apothecaries, bookshops, letterpress studios, heritage bakeries, wine merchants,
guilds, distillers, printers, tea merchants.

**Use it when the real material says so:** the trade has a long, real history and its own printed
voice (labels, ledgers, lot numbers, dates), and there are photographs of it at work: the drum, the
sacks, the cooling tray, the counter. A new brand that only wants to look old has no use for it; a
neighbourhood café takes Clay; a reading-first publisher takes Monograph.

## Type

- **Headings:** Grenze Gotisch 600 for h1 and h2 only, line height 0.95, `--tracking-display`
  (-0.01em), sentence case. It closes up below 30px, so never smaller, never at paragraph length, and
  never opening a head on a capital I, which reads as J. h3 and below: Hanken Grotesk 600.
- **A sentence set large:** Hanken Grotesk 500 at `--step-4`, line height 1.1. Hallmark used Grenze's
  roman cut here; it is dropped to keep two families.
- **Text:** Hanken Grotesk 400 and 500, line height 1.55, `--measure` 29.5em; nav links at 600.
- **Labels, captions, table heads:** Hanken Grotesk 500 a step smaller, sentence case, untracked.
- **Figures:** Hanken's figures are tabular by default: weights, lots and dates right-aligned in a
  table. A figure at display size sets in Grenze Gotisch in ultramarine.
- The desktop scale is steep (ratio 1.414), so the gothic heads stand well above the plain text.

## Colour

- `--bg` parchment (hue 82) is most of the page; `--bg-2` a band or a well; `--bg-3` a deeper well.
- `--text` umber for heads, `--text-2` reading, `--text-3` meta.
- `--line` a warm hairline between rows; `--line-2` is the ink: 1px along a section's top, and a double
  rule (`border-top: 4px double var(--line-2)`) where a printer would double one: over a table's head,
  under the masthead, along the top of a band.
- `--accent` ultramarine (hue 268) is the one pigment: the main button (`--on-accent` parchment text),
  a link's hover, the focus ring, the numerals that index a list, display figures.
- `--band` the same ultramarine with `--on-band`: one band.
- `--accent-deep` (extra) the main button's hover; `--accent-soft` (extra) a hovered row's wash.

## Surfaces

- 2px corners everywhere, no pills, no shadows: the page is printed flat.
- Two bands a page at most, never touching: a `--bg-2` band and the ultramarine band.
- Texture only when the business really prints on uncoated stock: a faint low-frequency fibre wash
  (about 0.1 opacity, never animated) on the `--bg-2` band or one well, never across the whole page.
- Photographs: the trade in its own light (the drum, the cooling tray, sacks, the counter, hands at the
  bench), close, no face to the lens, warmed. 2px corners, a 1px `--line` edge; a caption beneath
  carries a fact. A head sits on a photograph only over an umber scrim.

## Sections without photographs

- **The table as a day book:** the week's list as a full-width ruled table under a double rule,
  ultramarine numerals indexing the rows where they are a real sequence (lots, days), the name in
  Hanken 600 at `--step-1`, values in tabular figures; a hovered row takes `--accent-soft`.
- **A sentence with its figure:** one sentence from the business in Hanken 500 at `--step-4` on the
  `--bg-2` band; beneath a hairline, one or two real figures in Grenze Gotisch in ultramarine, each
  with a line saying what it counts and since when.
- **A choice on the pigment band:** a working choice (a grind, a size, a frequency) as square cells
  joined edge to edge, the chosen cell parchment with ultramarine text, the running answer in Grenze
  Gotisch at `--step-4`.
- **Rows as an index:** three to five ruled rows, each title in Grenze Gotisch at `--step-4`, one line
  of Hanken beside it: terms, visits, ways to buy.

## Variants

- **Oxblood, reversed (the JSON's dark):** an oxblood ground, parchment ink, and the pigment turns gold
  (lightness 84) with oxblood text on it; the band turns parchment with oxblood text. Oxblood is a
  ground only; it is never the pigment on parchment.
- **Indigo, the ledger (not in the JSON):** a cool blue-grey paper `oklch(93% 0.012 240)`, ink
  `oklch(24% 0.035 265)`, the same ultramarine, rules `oklch(76% 0.02 250)`. For a bindery, a
  stationer, an account-book voice. Build it as custom tokens and check contrast.

## Motion

Still. A hover underline in ultramarine, a row's soft wash, the main button deepening; no reveal.

## Never

- Gothic below 30px, in paragraphs, or on buttons and labels.
- Deckled edges, coffee rings, burns, vignettes or a distressed filter.
- Clay, terracotta or oxblood as the pigment on parchment.
- The founding year alone as the hero; it sits in a sentence, a row or a figure with its label.
- Pills, shadows or a second texture.
