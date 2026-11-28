# Overprint

Origin: adapted from Hallmark's Overprint theme (MIT, see CREDITS.md).

## Feel

A two-colour screenprint on cheap stock: grey newsprint, near-black ink, wide heavy Anybody capitals
over a plain Archivo body, and two flat inks, teal and orange, that print a deep moss where they
cross. Photographs print hard through one pass, as a gig bill prints them. Everything is in register,
flat and square: the noise is scale and two inks, never effects. It is not a retro poster pastiche, a
misregistered print or a neon flyer.

## Best for

Venues and clubs, gigs and live music, bars and nightlife, listings and tickets, print studios, punk
and DIY scenes.

**Use it when the real material says so:** there is a real calendar of nights, real acts, doors,
prices and sold-out states, and real photographs from the room. A one-off sale or fair belongs in
Broadside; a festival or conference with a programme and a point of view, in Signal.

## Type

- **Display:** Anybody 900 at width 140% (`font-stretch`, 130 to 150%), capitals, -0.01em, line
  height 1.0 to 1.02. Figures, times and prices take it at 150% with `tabular-nums`.
- **Text:** Archivo 400 at 17px, line height 1.5, in ink; 600 for a strong word.
- **Small print:** Archivo at width 75 (`font-stretch: 75%`) 600, a step smaller, sentence case,
  untracked, for days, hours, table heads and button labels. It replaces Hallmark's Archivo Narrow, so
  the page keeps two families. Captions in plain Archivo. No mono.

## Colour

- `--bg` grey newsprint is most of the page; `--bg-2` a band; `--bg-3` a pressed state.
- `--text` near-black ink, `--text-2` reading, `--text-3` meta. `--line` rows; `--line-2` ink rules.
- `--pass-1` (teal) and `--pass-2` (orange), extras, are the two flat inks: fills under ink type,
  printed with `mix-blend-mode: multiply`, never type. Pass 1 is the primary and an open state (on
  sale); pass 2 the closed state (sold out). The main button takes pass 1:
  `.btn { background: var(--pass-1); color: var(--text); }`.
- `--overlap` (extra) is the moss the multiply prints where the passes cross. It is written down so
  contrast can be checked; it is never painted by hand, and no type sits on it.
- `--accent` is a deep teal that passes as text: link underlines, a selected tab, the focus ring.
- `--band` is the orange pass as a field with `--on-band` ink type, one a page.

## Surfaces

- Rules: a 4px ink bar across the top of every list, table, figure row and the nav; 1px `--line`
  between rows.
- Radius 0, no shadow, no gradient except a photograph's scrim: depth by overprint, never a lift.
- Bands: `--bg-2`, an ink band with stock-coloured type, or one pass field with ink type; two a page.
- Photographs: the night, close or from behind, in the light it was played under (a crowd under one
  wash, hands on a fretboard, the bar at doors); never posed, nobody facing the lens. Grey and hard,
  multiplied onto one pass field so the lights print teal or orange and the shadows ink. Square,
  full-bleed or to a column edge, no frame. Type sits beside a picture, or over its darkest part on an
  ink scrim.
- Grain: faint (about 0.06) on a band, a pass field or a photograph, never under running text.

## Sections without photographs

- **Figures as a bill:** the real times, capacity or price at poster scale in wide Anybody, each on its
  own pass field; two fields cross by a column so the overlap prints moss, and no letter stands in it.
- **The listing as a ruled table:** under the 4px bar, heads in the narrow cut, the act in wide
  capitals at title size, nights and prices in tabular figures; an on-sale cell takes pass 1, a
  sold-out cell pass 2.
- **Steps as numbered bills:** a real process (how to get in, how to book) as three or four cells under
  the bar, each numeral wide and heavy, each cell flooded in one pass, alternating.
- **A band of ink:** the black field with stock type and grain, holding one statement in wide capitals
  or a form with a pass-1 button.

## Variants

- **Newsprint** (the JSON's palette): as above.
- **Black stock:** ground `oklch(20% 0.01 280)` under ink `oklch(95% 0.01 90)`, the blend flipped to
  `screen` so the overlap prints pale, passes in yellow `oklch(88% 0.17 95)` and the orange, focus in
  the yellow. Hallmark's aqua pass is dropped: aqua on black is the cyan-on-near-black tell.

## Motion

Still. The press does not tween: hover pulls the main button through the other pass (teal to orange)
at once, a press darkens it an ink step, and nothing reveals, floats or loops.

## Never

- A third ink mixed by hand: the moss appears only where the two passes cross.
- Out-of-register, echoed or offset type, or a recoloured word.
- Colour photographs, or one printed through both passes.
- Shapes drawn only to show the overprint off; the passes print surfaces the page already has.
- Lowercase or narrow display.
- Teal or orange pass colours as type, or type on the moss.
