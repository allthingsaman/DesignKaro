# Dusk

Origin: adapted from Hallmark's Dusk theme (MIT, see CREDITS.md).

## Feel

Money software at the calm end of the day: one real photograph of land at the turn of the light behind
the hero, the head set dark on its palest part, the product beside it on a bone well. Below, the page
turns to slate and every light surface is a bone well holding one white card. Two signals with two
jobs: sage for what is done and matched, apricot for what is still open. It reads as unhurried and
expensive, never a neon trading screen or a dashboard of tiles.

## Best for

Treasury and cash management, banking, accounting and reconciliation software, payouts, month-end
close and audit tools, wealth managers, finance teams.

**Use it when the real material says so:** the product has real screens worth showing (accounts,
matched lines, what is still owed) and the brand can use a real photograph of land at dusk or first
light. Without the product's own screens it is a mood with nothing in it. Billing and invoicing on a
light page wants Coral; a firm that sells advice, not software, wants Ledger.

## Type

- **Display:** Wix Madefor Display 500, tracking -0.022em, line height 1.06, sentence case. Heads
  stay modest; the photograph and the product are the loud parts.
- **Text:** Wix Madefor Text 400 and 500 at 17px, line height 1.55; leads in `--text-2`.
- **Figures:** the same faces with `tabular-nums`; cents in `--text-3` at the same size, never
  raised. A figure set as a statement goes to Display 500 at `--step-4` with its cents at 0.6em.
- **Labels, column heads, status:** Text 500 one step smaller, sentence case, `--text-3`. Never mono.

## Colour

- `--bg` slate (hue 268, lightness 17.5) for every section below the hero; `--bg-2`, `--bg-3` for
  rows, hover and pressed states. `--text` bone white, `--text-2` reading, `--text-3` meta and cents.
- `--accent` sage: done, matched, on, the focus ring and the main button, a pill
  (`.btn { background: var(--accent); color: var(--on-accent); }`). Hover mixes it a little toward
  `--text`; no ring of colour round it. The second button is a pill with a 1px `--line-2` edge.
- `--apricot` (extra): open, waiting, owed. A dot, a strip, a status. On slate it may colour a word;
  on bone only as a fill with slate text.
- `--well` and `--well-2` (extras): bone surfaces for the product; `--card` the white card inside a
  well. `--band` is the same bone with `--on-band` slate text. Text inside a well is `--on-band`; a
  muted line there needs its own darker token, checked at 4.5:1 on bone.

## Surfaces

- **The hour:** a real photograph fills the hero, the head in `--on-band` on its palest part. If that
  part is not pale enough for 4.5:1, pick another photograph, or lay a straight scrim of bone over
  that side only; never a radial spotlight. The photograph's foot fades straight into `--bg`. A
  second photograph of the same hour may close the page; two at most.
- **Wells:** a bone well at 18px (`--radius-3`) holding one white `--card` at 10px (`--radius-2`),
  roughly 5:4, the caption under it (a title and one line). The hero product sits on a well too.
- `--shadow` only under a well that overlaps the hero photograph; on slate the bone is depth enough.
- Rules: 1px `--line` between rows on slate. Controls are pills (`--radius-1`). Bands: one bone band
  and one `--bg-2` band at most. No texture.

## Sections without photographs

- **An account list:** a round initial per account, line counts, a status word, balances right-
  aligned with their cents in `--text-3`; the open item closes the list as an apricot strip with its
  action.
- **A tour beside one well:** four jobs in a ruled list, the chosen one marked by a sage dot and opened
  to one line, one bone well beside it that changes with it.
- **A month as a strip of days:** one slim bar a day in sage, its height the work done; a flagged day
  with an apricot dot above its bar, days still to come as `--line` outlines. Real data only.
- **A hand-off in a well:** the real note or email the product sends, set as the white card on bone.

## Variants

- **Hour** (the hero photograph): fog in a valley under a pale sky (default), water at dusk with a
  quay, or ridges in haze at first light. Always a real photograph.
- **Signals:** sage and apricot only. Hallmark's periwinkle is dropped: it sits on the violet edge.
- **Product surface:** bone wells only. Hallmark's smoked glass is dropped: blurred panels break the
  floor. No light version ships; for money software on a light page, use Coral.

## Motion

Quiet. The photograph stays still. One reveal: the month's bars grow from their feet once when they
come into view (a scale transform), never in the first screen. Choosing an item in the tour swaps the
well's contents with a short opacity change. The open dot never pulses.

## Never

- Frosted, smoked or blurred panels; a well is always opaque bone.
- A drawn or generated sky, a slow drift on the photograph, or text on its busy part.
- A grid of stat tiles; figures live in rows, lists and sentences.
- A gradient button, a third signal colour or a red debit.
- A violet or periwinkle signal.
