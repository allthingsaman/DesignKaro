# Night

## Feel

Dark luxury and culture after the lights go down: a warm black ground, warm white type, a high-contrast
serif cut sharp, fine brass hairlines, and photographs where the light comes from something real (a
lamp over a bar, a projector beam in a hall, a glass on a counter). The type stays small and precise
so the pictures can be large. One deep wine band gives the page a second surface. It is not gold on
black, not a nightclub flyer, and nothing in it glows.

## Best for

Cinemas, theatres, music venues and labels, bars and hotel bars, whisky and coffee, watches and other
premium products, photographers and film studios with dark, lit work.

**Use it when the real material says so:** the business has its own dark photographs or footage with
real light in them (the room at night, the product under a lamp), and a programme, menu or collection
worth reading. Without those pictures the page is only black with brass. A venue whose nights are
listings and gigs wants Overprint; a photographer printing in black and white wants Darkroom.

## Type

- **Headings:** Gloock 400, its only weight, `font-synthesis: none` so it is never bolded. Tracking
  -0.01em, line height 1.05, sentence case. One display line per page; most heads at `--step-3` or
  `--step-4`, smaller than you expect, so the photographs stay the large thing.
- **Text:** Hanken Grotesk 400 at 17px, line height 1.6, in `--text-2`; 500 for strong words.
- **Labels, captions, times:** Hanken Grotesk 500 one step smaller, sentence case, `--text-3`.
- **Figures:** a price or a vintage set as a statement in Gloock, lining; times and prices in lists
  in Hanken Grotesk with `tabular-nums`. No mono.

## Colour

- `--bg` warm black (lightness 16) is the page; `--bg-2` for a well or a menu block; `--bg-3` for
  hover and pressed states.
- `--text` warm white for heads, `--text-2` for reading, `--text-3` for captions and meta.
- `--line` dark hairlines between rows; `--line-2` is the brass hairline: under a head, round a
  frame, above the footer.
- `--accent` brass at low chroma (0.09), under a twentieth of a screen: the main button
  (`.btn { background: var(--accent); color: var(--on-accent); }`), a link's underline, the current
  item in a programme. Never a field or a large figure.
- `--band` deep wine (hue 25) with `--on-band` warm white: one statement, the booking block or the
  programme. One a page.

## Surfaces

- Controls square (`--radius-1` is 0); surfaces 2px at most (`--radius-2`, `--radius-3`). No
  shadows: depth is a step of the ground or a brass hairline.
- Bands: the wine band, or a `--bg-2` band; two a page at most.
- Photographs: full-bleed or large, dark and moody, lit by something in the frame; small precise
  type beside or below them. Type sits on a photograph only over its dark part, with a straight
  scrim of `--bg` at 40 to 60%. Footage of the room or the pour suits it.
- No texture.

## Sections without photographs

- **The programme as ruled rows:** dates and times in Hanken Grotesk tabular, titles in Gloock at
  `--step-2`, a brass hairline under the head, the night that is on now marked in brass.
- **One sentence on the wine band:** a statement in Gloock at `--step-5`, warm white, with one plain
  action beneath it.
- **The menu or the collection:** names in Gloock, a line of notes in `--text-2`, prices flush right
  in tabular figures, hairlines between.
- **Hours and the door:** opening hours, the address and how to book as a short ruled block, with the
  booking form in its working shape.

## Variants

None. Night is dark by nature. For the same culture on light paper, use Ivory.

## Motion

Cinematic. One cinematic moment a page, not two: the hero headline revealed line by line behind a
mask (GSAP, `gsap.md`), or footage scrubbed by scroll. A few section reveals after it, and page
changes as a cross-fade with one shared element. On phones the scrubbed or pinned chapter becomes
plain stacked sections. With reduced motion or no JavaScript, the finished page.

## Not the default

Warm black with one gold accent sits next to the 2026 near-black default. What lifts Night out of it:
the brass is pale and low in chroma and lives mostly as hairlines, the wine band gives a second
surface, and real photographs with real light carry the page. Without those pictures, choose another
look.

## Never

- Neon, glows, halos or light drawn behind a head; a gradient anywhere but a photograph's scrim.
- Bright, saturated colour or a daylight photograph.
- Gold foil, metallic textures, gold text or a brass fill bigger than a button.
- Gloock in bold or faux bold, or a head set in capitals.
- Stock "luxury" pictures (a champagne splash, a model in a dark room).
