# Dose

Origin: adapted from Hallmark's Dose theme (MIT, see CREDITS.md).

## Feel

Calm daily care: warm morning paper, green-black ink, Atkinson Hyperlegible Next (made for readers with
low vision) for everything, its mono sibling for the time and the dose set like a pharmacy label, flat
tinted trays like a pill organiser, and one pharmacy green. It lives in a kitchen, not a clinic; it is
not a clinical blue portal, not a wellness pastel and not an alarm.

## Best for

Medication and reminders, pharmacies, carers and family care, elderly care, home care, patient apps,
prescriptions, health tracking.

**Use it when the real material says so:** the product handles real doses at real times for real
people: a schedule, who gave what and when, a refill date; the people using it include older readers
and carers. A therapist's booking site takes Linen; a clinic that must read as formal takes Ledger.

## Type

- **Headings:** Atkinson Hyperlegible Next 700, `--tracking-display` (-0.02em), line height 1.05,
  sentence case. The desktop ratio is a gentle 1.25, so text stays large and heads never shout.
- **Text:** Atkinson Hyperlegible Next 400 and 500 at 18px, line height 1.55, `--measure` 29em.
- **Labels and captions:** 500 a step smaller, sentence case, and never under 16px:
  `font-size: max(1rem, var(--step--1))`.
- **Times and doses:** Atkinson Hyperlegible Mono 400 and 500 (`08:00`, `500 mg`) at text size inside a
  sentence, at `--step-2` where a timetable's first column is the time, and as the whole voice of a
  pharmacy label. Never a tab, a table head or a display figure.
- **Figures** in the text face take `tabular-nums` in lists. Three weights a page: 400, 500, 700.
- **Swap:** Schibsted Grotesk, Instrument Sans (an AI default) and DM Mono are replaced by one
  superfamily made for legibility, in which I, l and 1 never blur together.

## Colour

- `--bg` warm morning paper (hue 88) is the page; `--bg-2` and `--bg-3` are pale green: the trays.
- `--text` green-black for heads, `--text-2` reading, `--text-3` captions and missed states.
- `--line` hairlines; `--line-2` input borders and the grey outline of a missed dose.
- `--accent` pharmacy green: the main button (`--on-accent` text), the focus ring, the "given" mark,
  one figure. `--accent-deep` (extra) for its hover and press.
- `--mint` (extra) marks what is checked: a dose taken, a chosen key, a finished day. It is a fill; on
  the ink band it may set one line of text.
- `--band` the green-black ink with paper text: one statement.
- Missed or late is grey (`--text-3`, `--line-2`), never red or amber.

## Surfaces

- Radius reads as an app: 10px on controls (`--radius-1`), 14px on trays and cards.
- **Trays:** flat tints in `--bg-2`, today's tray in `--bg-3`. No translucency, no blur, no glass, no
  glint: Hallmark's see-through plastic becomes a plain tinted surface. The week is seven trays in the
  same green, never a colour for each day.
- **The pharmacy label:** paper (`--bg`) on a tray, 10px corners, mono throughout, a dashed rule above
  a tear-off stub. A dose given carries a double-ringed green mark naming the time and who, turned
  2 degrees; a missed one carries the same mark in grey.
- `--shadow` (soft, green-tinted) only under what lifts off a tray: a label, a phone screen. Never with
  a border on the same element.
- Photographs: the home where a dose is given, hands and rooms in soft daylight; never a face to the
  camera, a clinic, spilled pills or white coats. 14px corners, a caption beneath.
- One ink band a page, a `--bg-2` band the second. No texture: the theme's fibre grain is removed.

## Sections without photographs

- **The week as trays:** seven trays in a row (two rows on a phone), each with its times in mono, a
  mint mark for each dose taken, grey for one missed.
- **A record as labels:** two pharmacy labels side by side, one given in green, one missed in grey,
  each with the dose, the time and the person.
- **A sentence on the ink band:** one plain line in 700 at `--step-4`, one line in mint beneath.
- **A first step in a tray:** the form on a `--bg-3` tray, choices as large keys (52px) that fill mint
  when chosen, the product's real screen beside it.

## Variants

- **Night (the JSON's dark):** a green-black ground under pale text; the accent lifts to lightness 74
  with dark text on it; the band turns mint; mint itself drops to a deep tint to mark what is checked.
- **Green ground (not in the JSON):** the page in green (`oklch(46% 0.12 160)`) under white ink, white
  surfaces inside, mint on the ground, for one onboarding screen. Custom tokens, contrast checked.

## Motion

Quiet. Once in view, a label rises and its "given" mark lands (transform and opacity); keys sink 2px
when pressed. Reduced motion or no JavaScript: the end state. The theme's drifting window light is gone.

## Never

- Red or amber for a missed or late dose.
- Clinical stock: spilled pills, blister packs in close-up, white coats.
- Glossy or see-through plastic, blur, glass or gradients.
- Countdowns, alarms or pressure.
- Text under 16px.
