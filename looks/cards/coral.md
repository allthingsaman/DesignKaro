# Coral

Origin: adapted from Hallmark's Coral theme (MIT, see CREDITS.md).

## Feel

A warm, plain product voice made physical: warm grey paper, the product's records built as cotton
stationery lit from the left, General Sans for every word, controls like letterpress cards, the ink
board for the main action, and coral pressed into the paper where something is settled (paid, signed,
booked). It is not a cream editorial page, not a skeuomorphic toy and not a blue SaaS template.

## Best for

Invoicing, billing, payments, bookkeeping, payroll, contracts, onboarding, B2B SaaS and small-business
software, fintech.

**Use it when the real material says so:** the product makes real documents (invoices, statements,
contracts, letters) to build from data the owner gives, and a settled state matters to the customer.
A product without documents takes Meridian; records tied to land take Furrow.

## Type

- **Headings:** General Sans 600 (Fontshare), `--tracking-display` (-0.03em), line height 1.05,
  sentence case. A lone price at `--step-6`, tracked -0.05em, line height 0.85, its unit beside it at
  `--step-2` in 500.
- **Text:** General Sans 400 and 500 at 17px, line height 1.55, `--measure` 29.5em.
- **Labels:** General Sans 500 a step smaller, sentence case, `--text-3`.
- **Figures in a column:** JetBrains Mono 400 with `tabular-nums` (General Sans has no tabular figures):
  the amounts on an invoice, a statement's lines. A price in a sentence or a head stays General Sans.
- **Swap:** JetBrains Mono replaces Geist Mono, an AI-default face.

## Colour

- `--bg` warm grey paper is the page; `--bg-2` and `--bg-3` for wells and pressed grooves.
- `--text` warm ink, `--text-2` reading, `--text-3` labels; `--line` hairlines, `--line-2` input edges.
- `--accent` is the ink board, the same near-black as the text: the theme's main control was an ink card
  with a pressed label, so the main button is `--accent` with `--on-accent` paper text.
- `--band` the same board: one band, where the price or the close sits.
- `--coral-deep` (extra, text-safe) presses the settled word (paid, signed), turns a link's underline
  on hover and draws the focus ring. `--coral` (extra, lighter) is a link's underline at rest. Coral
  never fills a band, sits behind text or colours a head.
- `--cotton` (extra) the stationery stock; `--desk` (extra) the ground the stationery lies on.

## Surfaces

- **One light, from the left:** every paper object takes a lit edge top and left, a shade bottom and
  right, and `--shadow` cast to the right. No shadow falls any other way.
- **Records as stationery:** invoices, statements, a window envelope, replies as index cards, built in
  CSS on `--cotton` from real data, sized from one unit, laid on a flat `--desk` in the hero.
- **Texture:** optional and faint, a fine cotton grain on stationery only (0.05 or less under text).
- **Settled:** the word in General Sans 600, `--coral-deep`, tilted a few degrees, pressed in.
- **Controls:** letterpress cards, 48px tall, 8px corners, cotton with `--shadow` and the label pressed
  in; the main button is the board. A choice of two to four is a groove with a card riding in it.
- Radius 8px on controls and cards, 12px on the groove and large sheets. One ink band a page.
- Photographs are rare: work at arm's length in daylight, muted. Built stationery answers first.

## Sections without photographs

- **The job told as paperwork:** the product's task in its own documents on the desk: a sheet slides
  into an envelope, a reply card tucks under, the settled word is pressed in. Built once, reused below.
- **Records as an index:** clients or replies as cotton index cards stacked with offset tabs, beside
  the full record on a sheet.
- **The price on the board:** the lone figure large in the paper colour on the ink band, a ruled list
  of what it pays for, the action on a cotton card laid on the band.
- **The other side:** what the recipient sees, built on cotton, with a groove control that rewrites it
  live.

## Variants

None in the theme and none in the JSON (no dark version). The theme's daylight radial over the desk
is left out (a gradient); the desk is flat.

## Motion

Quiet. Once, in view: the job plays on the desk in about six seconds (transform and opacity), then
holds. Cards lift 1px on hover, press 1px down. Reduced motion or no JavaScript: the finished state.

## Not the default

This field is the card kit's home: soft shadow cards, pill badges, a pricing grid. What keeps Coral off
it: real documents built from real data carry the page; one light makes every shadow read as paper;
status is an ink outline; the price is one figure on the board, not three cards.

## Never

- Cool paper or a blue signal.
- Pill buttons or pill badges.
- Coral as a band, a fill behind text or a head.
- A photograph of paper; stationery is built.
- Invented amounts or client names on the stationery.
