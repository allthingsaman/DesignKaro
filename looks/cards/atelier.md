# Atelier

Origin: adapted from Hallmark's Atelier theme (MIT, see CREDITS.md).

## Feel

A maker's catalogue in still air: limewash paper, deep umber ink, Sentient light for heads, Hanken
Grotesk for reading, hairlines, one slate underline nearly as dark as the ink. The things a house
hands you (a sample, a price card, a numbered print) sit on cotton card stock; every object has a
wall label. Not a cream page with a thin luxury serif.

## Best for

Ceramics studios, furniture makers, homeware, fragrance, small-batch craft, museum shops,
collections and objects, couture, exhibitions, lookbooks.

**Use it when the real material says so:** the business makes or shows real objects with a name, a
material and a number (pieces in a collection, an edition of prints, samples to request) and has its
own still-life and room photographs. A service or an app has nothing to label: pick Ivory for
fashion led by photographs, Terrazzo for a materials catalogue, Gallery when the work stands alone.

## Type

- **Headings and statements:** Sentient 300 (from Fontshare), `--tracking-display` (-0.018em), line
  height 1.06, sentence case, for every head and any sentence or figure at `--step-4` and up.
- **The small serif:** Sentient 400 for an `h3`, a name on a card, a day, an entry number; never
  under 16px, never a paragraph.
- **Text:** Hanken Grotesk 400 at 17px, line height 1.6, measure 29.5em, `--text-2`; 500 for strong.
- **Wall labels:** Hanken 400 a step smaller, untracked; the object in `--text`, material and number
  in `--text-3`; a real edition pencilled as a blank rule, then the run.
- **Swaps:** none. Sentient comes from Fontshare, Hanken Grotesk from Google Fonts.

## Colour

- `--bg` limewash (lightness 94.5, hue 76) is the page; `--bg-2` a quiet band; `--bg-3` pressed.
- `--text` deep umber (hue 52) for heads; `--text-2` reading; `--text-3` the quiet half of a label.
- `--accent` is the ink. The main control is a 1px ink outline that fills ink on hover
  (`.btn:hover { background: var(--text); color: var(--bg); }`). No colour-filled control.
- `--slate` (extra, hue 248): link underlines, one drop cap, the focus ring
  (`--focus: var(--slate)`). Under a twenty-fifth of a screen.
- `--card` (extra) the cotton stock; `--card-edge` (extra) its inner hairline frame.
- `--band` the umber band with limewash type, once a page at most.

## Surfaces

- Card stock: flat `--card`, 2px corners (`--radius-2`), the look's `--shadow` lit from the top
  left, a 1px `--card-edge` frame inset about 14px, a faint fibre (0.12 or less). It
  holds a sample, a price, an edition, the booking; never a paragraph or a feature grid.
- Hairlines between rows; a table or list opens on a 1px ink rule.
- Controls at 3px (`--radius-1`); photographs and large surfaces square.
- Photographs: still life and rooms in warm daylight, hung square with a wall label beneath. The
  lead picture may be a print on a thin `--card` mat, its edition pencilled beneath.
- Two bands a page at most: a `--bg-2` band or the umber band.

## Sections without photographs

- **A statement:** one sentence in Sentient 300 across nine or ten columns, a pencilled edition
  line, then a paragraph opening on a slate drop cap.
- **The collection as tabs:** the pieces as slim card-stock tabs on a rail, each a real control; the
  chosen one drops a little, its photograph and wall label beside it.
- **Opening days:** days and hours as a ruled table under the ink rule, names in Sentient 400; a
  closed day muted, never struck through.
- **The booking as a card:** the form on card stock, the house name at the top, the chosen day
  ringed in ink, each field a label over a ruled line.

## Variants

None in the theme, and no dark version. Removed: the drifting luminous "air" behind the page and its
grain, the gradient across card stock, and painted stains on sample strips.

## Motion

Quiet. One reveal, below the first screen: the tabs slide down into place once (transform), or
photographs fade in once; not both. A control fills with ink on hover (`--dur-2`, ease-out). With
reduced motion or no script, everything is in place and the first item chosen.

## Not the default

Pale warm paper with a light serif is near the cream-and-serif default. What saves Atelier: never a
warm accent, the umber ink, card stock and wall labels on real objects.

## Never

- A colour-filled button; controls are hairline outlines.
- A warm accent (terracotta, rust, gold).
- Bold or high-contrast heads, or serif running text.
- Blurred glass panels, drifting washes, or a gradient across card stock.
- Two still lifes side by side at one size.
