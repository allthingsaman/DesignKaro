# Manifesto

Origin: adapted from Hallmark's Manifesto theme (MIT, see CREDITS.md).

## Feel

A declaration on a dark wall: a warm near-black ground, warm off-white ink, Anton capitals set as big
as the width allows and leaded tight, a small plain Public Sans body, one off-white bill pasted on the
wall where the demands are printed, and one fighting red spent sparingly. The force is the contrast
between poster-size capitals and quiet body text. It is not a protest-poster pastiche of stickers and
torn paper, and not a dark product page with a red button.

## Best for

Manifestos and declarations of principle, campaigns, petitions, activism and advocacy, movements,
causes, unions.

**Use it when the real material says so:** there is a real cause with real demands, real signatories,
a real date or a real ask. A brand that wants attitude has nothing to declare: pick Signal. A printed
notice for one event belongs in Broadside.

## Type

- **Display:** Anton 400, one weight, capitals only, 0.004em. A head whose lines each sit in their own
  element and never wrap (`white-space: nowrap`, sized in container query units) leads at 0.95; a head
  that can wrap leads at 1.02. A statement runs as big as its longest line allows; other heads sit one
  step over the usual size. If Anton sits under 64px on a wide screen it has stopped shouting.
- **Text:** Public Sans 400 at 17px, line height 1.55, `--text-2`; 600 to stress; a lead 21px at most.
- **Labels, captions, table heads, dates:** Public Sans 500 a step smaller, sentence case, untracked,
  `--text-3`. No mono. Every head is one colour: Hallmark's red word in the hero head is dropped.

## Colour

- `--bg` warm near-black is most of the page; `--bg-2` wells; `--bg-3` hover. `--line` hairlines
  between rows and under heads; `--line-2` the secondary button's outline and input borders.
- `--accent` red has three jobs: the main button (red fill, `--on-accent` near-black type), one red
  rule a page, and the focus ring and link hover.
- `--band` is the off-white bill with `--on-band` ink type: one section printed like a bill on the
  wall, holding the demands, principles or clauses. Black and red alone is the 2026 default; the bill
  is the second surface that keeps it off.
- `--field` with `--on-field` (extras) is the one red field a page, for the pledge or the sign-up. On it
  the main button turns to the ground with off-white type. Every neutral is warm (hue 60 to 90).

## Surfaces

- Hairlines divide; one 4px off-white bar under the nav or over the record. Radius 0, no shadow, no
  boxed cards. A well is a `--bg-2` field under a hairline.
- Bands: the bill and the red field are the two a page allows.
- Photographs: close and hard-lit, the thing the page argues for (a board, a tool, hands at a repair),
  no faces, printed in the off-white ink (a duotone, ground to off-white), square, in a 1px `--line`
  ring, full-bleed or not at all. A head crosses one only over its darkest third, on a solid ground
  plate. Red never touches a picture. No texture, no ornament.

## Sections without photographs

- **The record on the bill:** demands or clauses as full-width rows under hairlines, each numeral in
  Anton at section size in a lighter ink, the clause in Anton at title size, one plain line beside it.
- **The poster line:** one real date, figure or slogan in Anton across the full width, as big as the
  line allows, with a short line beneath. The size is the argument.
- **A stacked creed:** three short lines of Anton, each its own line that never wraps, flush left with
  nothing beside them.
- **The pledge on the red field:** a sentence in Anton with the name blank set inside it, the email
  field and its button beneath.

## Variants

None. The sheet stays dark. For a light printed notice use Broadside; for a loud light poster, Signal.

## Motion

Quiet. The one reveal: a poster line below the first screen wipes upward once (`clip-path: inset()`,
never a soft fade) over `--dur-4` on `--ease-out`. The hero head is shown at once. No bounce, no red
pulsing.

## Not the default

Black with one red is cluster 2, and heavy condensed capitals for any brand is cluster 5. Manifesto
stays off both with the off-white bill as a second surface, red held to three jobs and one field, the
warm tint, and real demands in the record. Without real demands it is a costume.

## Never

- Red as a background beyond the one field.
- Black and red alone: give it the off-white bill.
- A coloured word inside a head.
- Stickers, torn paper, tape, hard-offset shadows or other protest-poster props.
- A light ground, a serif, or lowercase display.
- A photograph in colour or toned red.
