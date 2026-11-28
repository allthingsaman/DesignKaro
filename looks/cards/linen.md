# Linen

## Feel

Soft, calm care: blush-linen paper, warm ink, one sage signal, Spectral at a light weight for heads
over Karla for reading, generous space and one clear booking action. It feels like a quiet room with
daylight in it; the calm comes from the light serif, the soft corners and fewer, larger sections. It
is not a pastel spa template and not a clinical portal.

## Best for

Therapists and counselling, wellness, clinics, physiotherapy, dentists, doulas, nutrition, beauty,
skincare, yoga, spas.

**Use it when the real material says so:** a named practitioner sees people in a real room, and the
visitor's one job is to book: the practitioner's real name, training and photograph, the room, the
session types with their lengths and prices. An app that manages medicines takes Dose; a spa hotel in
bright sun takes Refract; a large practice that must read as formal and exact takes Ledger.

## Type

- **Headings:** Spectral 300 for h1 and h2, `--tracking-display` (-0.01em), line height 1.12, sentence
  case: a light display beside a regular text face. Spectral 500 for h3 and small heads under about
  24px, where 300 grows too thin. A head is one weight.
- **Text:** Karla 400 at 17px, line height 1.65, `--measure` 30em, in `--text-2`; 600 for a strong word
  or the practitioner's name in a list.
- **Labels and captions:** Karla 400 a step smaller, sentence case, `--text-3`.
- **Figures:** Karla has tabular figures: prices and session lengths take `tabular-nums`.
- No italic is loaded; never fake one.

## Colour

- `--bg` blush linen (hue 50, chroma 0.01) is most of the page; `--bg-2` wells and the booking block;
  `--bg-3` pressed states.
- `--text` warm ink for heads, `--text-2` reading, `--text-3` captions.
- `--line` hairlines; `--line-2` input borders.
- `--accent` sage (lightness 46, hue 160) under a tenth of a screen: the booking button (`--on-accent`
  text), links, the focus ring.
- `--band` a pale sage (lightness 89) with warm-ink `--on-band`: a calm surface for the booking section
  or one key sentence. It is a quiet band, not a loud field.
- No extras.

## Surfaces

- Soft corners: 10px on controls (`--radius-1`), 16px on photographs and wells, 24px on the one large
  surface. No shadows; 1px rules.
- Fewer, larger sections, with more space between them than feels necessary.
- Two bands a page at most: the pale sage band and a `--bg-2` band.
- Photographs: natural light, the real rooms, textures, hands and products; practitioners photographed
  as themselves. 16px corners. Never headset models, stock spa stones or a stranger's smile.
- No texture.

## Sections without photographs

- **The booking block:** session types as hairline rows (name, length, price), one sage button, the
  same block repeated at the end of the page.
- **Training and approach as a short list:** each qualification with its awarding body and year, real
  only; a missing year stays a marked slot.
- **What a first session is like:** three to five plain sentences in order, set as text, not cards.
- **One sentence on the pale sage band:** a line in Spectral 300 at `--step-4`, the booking action
  beneath.

## Variants

None ship in the JSON (no dark version), and a care site rarely needs one. One dial: the booking
section on the pale sage band or on `--bg-2`. For the same calm around a daily routine of doses, use
Dose.

## Motion

Still. Only state: the button darkens one step, a link's underline thickens. No reveal, no countdown,
nothing that moves on its own.

## Never

- Pastel gradients.
- Lotus, leaf or hand-and-heart icons.
- Countdowns, scarcity lines or any pressure.
- Spectral 300 at small sizes, or two booking buttons side by side.
- Stock spa stones, headset models or invented testimonials.
