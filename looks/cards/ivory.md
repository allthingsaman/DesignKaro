# Ivory

Takes ideas from Hallmark's Specimen theme (MIT, see CREDITS.md).

## Feel

Quiet luxury held inside the letters: warm ivory paper, a deep warm ink, Bodoni Moda set large and
light at its top optical size so the hairlines thin to a razor, a plain geometric Jost beneath it,
hairline rules and one claret kept small. The contrast lives in the type, not in colour or depth. It
is not the cream page with a terracotta button, and not a fashion masthead in bold Didone.

## Best for

Fashion and bridal, jewellery, boutique hotels, fine dining, perfume, salons, interior design, art,
type foundries and typography studios.

**Use it when the real material says so:** the business has its own photographs of the work at its
best (the ring on a hand, the room at dusk, the plate as served) or, for a foundry, its own typeface
to show. Wanting to look expensive is not enough: pick Atelier for objects with labels, Night for a
dark venue, Monograph for words.

## Type

- **Headings:** Bodoni Moda 400 only, `--tracking-display` (-0.01em), line height 1.05, sentence
  case. `h1` and `h2` pin the optical size at the top (`font-variation-settings: "opsz" 96`) so the
  hairlines go to a razor; an `h3` follows its size (`font-optical-sizing: auto`), since a razor
  breaks up small. Never bold: weight makes it a masthead.
- **Text:** Jost 400 at 17px, line height 1.65, measure 28em, `--text-2`; 500 for strong.
- **Labels, captions, prices:** Jost 400 a step smaller, `--text-3`; figures `tabular-nums`; no
  mono.
- **The metric guides:** once a site, one word at poster size over 1px hairlines at its true cap
  height, x-height and baseline (Bodoni Moda's real metrics), each named.
- **Swaps:** none. Specimen's Geist body (an AI default) is not taken; Jost stays.

## Colour

- `--bg` ivory (lightness 96.5, hue 85) is the page; `--bg-2` a band or well; `--bg-3` pressed.
- `--text` deep warm ink for heads, `--text-2` reading, `--text-3` captions; `--line` hairlines,
  `--line-2` under an input or a table head.
- `--accent` claret (hue 355, lightness 40) under a twentieth of a screen: the main button
  (`--accent` with `--on-accent`), link underlines, the current item, the guides at half strength
  (`color-mix(in oklab, var(--accent) 50%, transparent)`).
- `--band` the deep ink band with ivory type, once a page, where the Didone reads sharpest.
- The photographs carry the warmth; the paper stays quiet beside them.

## Surfaces

- Hairlines part sections and rows, not boxes. Square corners, no shadows: depth is space.
- Two bands a page at most: a `--bg-2` band or the ink band. Never a claret field.
- Photographs: large, wide margins, a warm natural grade, one per screen; never a tight crop on a
  face, never a collage. A small caption beneath in Jost; type never on a photograph.
- No texture: the ivory is a colour, not a paper scan.

## Sections without photographs

- **A word with its guides:** the house name, or a word in the foundry's face, at poster size with
  the three metric hairlines named. For a foundry it can carry the hero.
- **A statement set light:** one sentence in Bodoni at `--step-5`, nothing else.
- **The list as a printed card:** a menu, collection or price list as hairline rows, the name in
  Bodoni at `--step-2`, a line in Jost, the price right-aligned in tabular figures.
- **One line falling through sizes:** for a foundry, one real line at five sizes, each size named in
  Jost at the left, hairlines between.

## Variants

- **Dark (in the JSON):** warm near-black paper, ivory type, the claret lifted to a pale rose
  (lightness 76), an ivory band. For an evening venue or dark pictures.
- **Ink blue:** for a foundry or literary brand, an ink-blue signal (hue about 262, lightness about
  45) draws links and guides. Not in the JSON: run `dk looks contrast`.

## Motion

Quiet. One reveal: photographs below the first screen fade in once (opacity only). Underlines
thicken and rows tint on hover. Nothing in the first screen moves.

## Not the default

Warm paper with a high-contrast serif is the most generated "classy" page of 2026. What saves Ivory
is the claret (never terracotta), the Didone kept light, the geometric sans, and the business's own
photographs framed by space. Without them, choose another look.

## Never

- Terracotta or orange as the signal.
- A bold display weight, or an `h1` or `h2` below optical size 72 (fat hairlines).
- Rounded pills or chips; icons in feature lists.
- Bright or saturated colour anywhere but in the photographs.
- Guides that are not the font's real metrics.
- A collage, or two photographs competing on one screen.
