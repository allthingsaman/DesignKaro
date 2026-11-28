# Pasteup

Origin: adapted from Hallmark's Paste-up theme (MIT, see CREDITS.md).

## Feel

A hand-made flyer: kraft board, near-black toner, tall League Gothic capitals at poster size over a
Petrona galley, white copy paper lifted off the board on real paper shadows, controls on a hard ink
offset, one fluorescent sheet, photographs off the copier. The paste-up lives in the paper, the
tilt and the lift, never in props; not a grunge pack, a scrapbook or a clean modern poster.

## Best for

Zine, book and print fairs, night and flea markets, DIY collectives, small presses, gig flyers.

**Use it when the real material says so:** the event or group really prints flyers and has the facts
a flyer carries (the date, the door, the price, the table count, the deadline), with black and white
photographs of real tables, zines and hands. For a one-night notice or an auction, pick Broadside;
for a print studio with spot colours, Riso; for a venue's weekly listings, Overprint.

## Type

- **Display:** League Gothic 400 in capitals, tracking 0.01em, never under 28px. A flyer head or a
  figure may run to `--step-6` at line height 0.92; a section head sits at `--step-4`, line height 1.
- **Item titles (h3):** Petrona 500 at `--step-2`, because League Gothic breaks down small.
- **Text:** Petrona 400 at 18px, line height 1.5; 500 for strong words; italic only for emphasis in
  running text. On the board, text under 18px takes `--text`, never `--text-3`.
- **Labels, captions, table heads, controls:** Petrona 500 at `--step--1`, sentence case, untracked.
- **Swaps:** Petrona replaces Hallmark's Newsreader, now an AI-default face. No mono.

## Colour

- `--bg` kraft board (lightness 73, hue 70) for most of the page; `--bg-2` a deeper kraft band.
- `--copy` (extra, the same as `--bg-3`): white copy paper, the sheets that carry text, tables, forms
  and photographs.
- `--text` toner on board and sheet alike; `--text-2` and `--text-3` stay dark, as the kraft is
  mid-toned. `--line` hairlines between rows; `--line-2` the toner rule under a table head.
- `--accent` is the toner too: links (1px underline, thicker on hover), rules, the focus ring, a
  toner band. Hallmark's main button was never an ink block; it was the fluorescent sheet.
- `--band` and `--fluorescent` (extra): the fluorescent yellow, a paper and never an ink. It fills the
  main button and one sheet a screen, always with toner type:
  `.btn { background: var(--band); color: var(--on-band); box-shadow: 4px 4px 0 var(--text); }`

## Surfaces

- Paper lifts, not boxes: a sheet of `--copy` with a short, soft paper shadow, as if a few
  millimetres off the board (toner at low alpha, `0 2px 4px` under `0 14px 30px`), and no border.
- Square corners everywhere. A sheet or a photograph may sit 0.5 to 2 degrees off square, three
  tilted surfaces a screen at most; inputs, tables and long reading stay square.
- Controls sit on the hard `4px 4px 0` toner offset (`--shadow`): the fluorescent button beside a
  `--copy` secondary on the same offset. Inputs are copy paper with a 1px toner border.
- Two bands a page at most: `--bg-2`, or a toner band with kraft-coloured type. The fluorescent is a
  sheet, never a full-width band.
- Photographs: zines, hands, copiers and fair tables, close and flat-lit, a crowd from behind at
  most. Hard black and white (`grayscale(1) contrast(1.3)`), printed multiply on a copy sheet with a
  10 to 16px margin and a caption at its foot. Never colour, never full-bleed.
- Texture: a low fibre wash on a kraft band only, never on a sheet or under running text.

## Sections without photographs

- **A wall of flyers:** the real date, count, price and deadline each on its own sheet in League
  Gothic at poster size, mixed sizes, overlapping a little, two or three tilted, one fluorescent.
- **A typed sheet:** a timetable, a price list or the where-and-when as a ruled table on one square
  copy sheet, the first column in League Gothic, the rest in Petrona.
- **The toner band:** one line in League Gothic at `--step-5` or larger, kraft-coloured on toner.
- **The form as a sheet:** square fields on copy paper on the hard offset, beside its head and the
  deadline set big on the board.

## Variants

The JSON ships the kraft board, light only. Hallmark's other two boards:
- **Black wall:** ground oklch(21% 0.012 60), toner oklch(94% 0.012 90), muted oklch(70% 0.015 80);
  the copy sheets stay white, so it is never black plus one fluorescent alone.
- **Sugar paper:** board oklch(84% 0.035 150), toner oklch(22% 0.02 160), muted oklch(42% 0.03 160).

## Motion

Still. Paper physics only: a button drops 1px into its offset on hover and 4px on press, over
`--dur-1` with an ease-out (a transform, the offset shrinking in the same frame). Nothing floats.

## Not the default

Capitals on hard offsets alone are the black-box default; the kraft, the copy sheets and the copier make it.

## Never

- Tape, stickers, stamps or scrawled notes.
- Grunge overlays, torn edges or colour photographs.
- A coloured, cut-out or italic word in a head; no ransom-note letters.
- Fluorescent type, or the fluorescent as a full-width band.
