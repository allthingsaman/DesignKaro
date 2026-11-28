# Gallery

## Feel

The work comes first: near-white space, black type in one grotesque, no colour of its own, captions
under everything. Familjen Grotesk at 500 for heads and 400 for text, a strict grid, wide margins.
The look is the frame, so it stays neutral: the photographs, drawings and films carry every colour
on the page.

## Best for

Architects, photographers, design studios, artists, film makers, portfolios, agencies with real
work, furniture designers, exhibitions.

**Use it when the real material says so:** there is a body of real work, photographed well, with the
facts to caption it (project, place, year, client, medium). A studio with five stock pictures has
nothing to hang: pick Studio for graphic design shown being measured, Atelier for objects with
labels, Grid for an identity or an institution.

## Type

- **Headings:** Familjen Grotesk 500, `--tracking-display` (-0.025em), line height 1.02, sentence
  case. Heads stay modest: the work is the display. The one hero line, the name or a short
  statement, at `--step-5` at most.
- **Text:** Familjen Grotesk 400 at 16px, line height 1.55, measure 27.5em, `--text-2`; 600 for
  strong.
- **Captions:** Familjen 400 at `--step--1` in `--text-3`, beneath every image: project, place,
  year, in that order, never in capitals.
- **Index columns:** years and counts in `tabular-nums`.
- **Swaps:** none; one family for everything.

## Colour

- `--bg` near-white (lightness 98.5) with no hue; `--bg-2` a quiet step behind one set of drawings;
  `--bg-3` pressed.
- `--text` black (lightness 16) for heads; `--text-2` reading; `--text-3` captions. The greys have
  no tint on purpose: any tint would fight the colour in the work.
- `--accent` is the ink. The main button is a small ink block (`--accent` with `--on-accent`), one a
  screen; most actions are underlined text links ("Enquire about this work").
- `--band` ink: best left unused; at most once a site, for the contact at the foot, never behind
  work.
- No colour of its own: the work carries the colour.

## Surfaces

- Square corners everywhere, no shadows, no frames or mats on photographs.
- Space divides; hairlines (1px `--line`) only between index rows.
- The container is wide (1360px). Pictures run in a grid of varied sizes on a strict column system;
  a lead image may bleed.
- Photographs: the work, big, cropped only as its maker intends, never in a device mock-up; every
  image captioned.
- No colour bands; at most one `--bg-2` step. No texture.

## Sections without photographs

- **The project index:** every project a row with year, title, type and place in columns. Hovering a
  row may show its picture in a fixed spot beside the list, never one that follows the pointer.
- **A statement:** a few sentences on the practice at `--step-3`, left-aligned across eight columns,
  nothing else.
- **The record:** exhibitions, awards or publications as rows by year; real ones only.
- **Contact as type:** address, email and phone set at `--step-2`, the studio's hours beneath.

## Variants

- **Dark (in the JSON):** near-black paper, near-white type, the accent and the band turned white
  with black type. For film, night photography or work that sits better on black; pick one, not a
  toggle.

## Motion

Quiet. One reveal: images below the first screen fade in once (opacity, `--dur-4`). Hovering an
index row shows its picture. No slider that runs by itself, no zoom on every image.

## Not the default

Flat ink, black boxes and heavy black type are a 2026 default. Gallery has no ink panels and no
heavy display: captions, space and the work do it, and the ink stays in the type and one small
button.

## Never

- Colour fills behind sections.
- Icons.
- Rounded corners.
- An accent colour competing with the work.
- An image without its caption, or the work in a device mock-up.
- Ink-filled panels or cards.
