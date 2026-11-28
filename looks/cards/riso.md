# Riso

Origin: adapted from Hallmark's Riso theme (MIT, see CREDITS.md).

## Feel

A small-press run from two drums and nothing else: bright uncoated stock, a blue drum that prints
every word and rule, a fluorescent pink drum for the fills, and a purple nobody mixed where the two
cross. Cabinet Grotesk 800 heads over a Literata body, grain where the ink skips. It reads handmade
because the imperfection is in the ink, not in tape and scribbles. It is not clean vector flatness,
not a neon zine, and never black.

## Best for

Risograph and print studios, small and indie presses, art books and zines, poster shops, open
studios, illustrators selling prints.

**Use it when the real material says so:** the studio really prints in spot colours and has real work
to show (prints, separations, the machine) with real prices or edition sizes; liking the colours is no
reason. For a printer with other inks, pick Overprint; for flyers on kraft, Pasteup.

## Type

- **Headings:** Cabinet Grotesk 800, tracking -0.025em, sentence case, in the blue; line height 0.92
  on the hero, 0.98 on section heads. A head is one weight and one colour.
- **Text:** Literata 400 at 17px, its optical size following the size, line height 1.55, in
  `--text-2`; 500 for strong words.
- **Labels, captions, table heads, nav:** Literata 500 at `--step--1`, sentence case, `--text-3`.
- **Figures:** the offer (a price, an edition size, a date) in Cabinet Grotesk 800, tabular; figures
  in a table take Literata's tabular numerals. No mono.
- **Swaps:** Cabinet Grotesk comes from Fontshare. Hallmark's misregistered word (a pink copy of one
  head word nudged out of register) is dropped: heads stay one colour and no type is echoed.

## Colour

- No black, no grey. Every word, rule and outline prints in the blue drum; every fill in the pink.
- `--bg` the bright stock. `--bg-2` a light screen of the pink, under any text; `--bg-3` the pink at
  half strength, under display type only.
- `--text`, `--text-2`, `--text-3`: the blue at three strengths. `--line` a pale blue hairline,
  `--line-2` a firmer blue rule.
- `--accent` the strong blue drum: the secondary button's outline, the focus ring, and a solid blue
  band with type knocked out to the stock (`--on-accent`).
- `--band` and `--pink` (extra): the pink drum, for fills and link underlines, never type on the
  stock. The main button takes it with deep blue type:
  `.btn { background: var(--band); color: var(--on-band); }`
- Where pink overprints blue (`mix-blend-mode: multiply`), the purple shows. Nobody paints it.

## Surfaces

- 1px `--line` hairlines, 1.5px blue where a rule frames a figure, 2px corners, no shadow. Depth is
  overprint.
- Controls: the pink button beside one outlined 1.5px in the blue, both 48px tall at 2px corners in
  Cabinet Grotesk 800 at 15px. Inputs share the outline, and the value sets in Cabinet.
- Two bands a page at most: the pink screen, the solid pink with deep blue type, or the solid blue
  with type knocked out to the stock and the pink button on it.
- Photographs: the work and the room in even light, cropped close. Each is a duotone made as a file
  first (shadows in the blue, lights in the pink screen), never plain black and white, which brings
  black in. 2px corners, captions beneath in Literata.
- Grain: light specks where the ink skips, on fills, bands and photographs at `--texture-opacity`
  0.08 or less, never under running text. It is this look's one texture.

## Sections without photographs

- **Overprinted figures:** a number in blue Cabinet 800 at display size, a solid pink shape
  multiplied across part of it, so the purple prints only where the drums cross.
- **Separations:** the studio's real artwork as the blue plate alone, the pink plate alone, then
  both, three plates on the stock in hairline frames; the process is the picture.
- **Rows and forms** on the light pink screen: a price list or an order as blue hairline rows with
  tabular figures, a live total in Cabinet, the chosen row on the half screen.
- **One drum at full strength:** a statement at display size knocked out of the solid blue with the
  pink button on it, or deep blue type on the solid pink.

## Variants

None in the theme, and the JSON ships light only. For a printer with other inks, pick Overprint.

## Motion

Quiet. One reveal: the pink shape of an overprinted figure slides 3px into register once as it comes
into view (a transform over `--dur-4`, ease-out), never in the first screen. A pressed control drops
1px down and right, the way a sheet lands. Nothing loops.

## Never

- Black ink or a grey; the only third colour is the purple the drums make.
- A smooth gradient between blue and pink; that is vector, not riso.
- Pink as type on the stock; the pink drum fills, the blue one writes.
- An out-of-register or echoed head.
- Duotone photographs back to back; the drums need a section of their own between pulls.
