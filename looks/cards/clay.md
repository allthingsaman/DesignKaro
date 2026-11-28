# Clay

## Feel

Hand-made and warm without the usual cream: bisque paper the colour of clay after its first firing,
brown ink, one celadon glaze for the signal and the band, Caprasimo (a soft, fat serif) for heads
over Work Sans, and the menu set like the printed card on the counter. The warmth comes from the
paper and the photographs; the cool glaze keeps it away from the cream-and-terracotta default.

## Best for

Cafés, bakeries, restaurants, ceramics studios, crafts, food brands, small shops, florists, farm
shops, wellness studios, bookshops.

**Use it when the real material says so:** the business has a counter people visit and things made
by hand that photograph close (the bread, the pots, the bunches, the room), a menu or a price list,
opening hours and an address. A grower whose story is the land takes Field; Indian food takes
Saffron; fine dining takes Ivory; an evening room such as a wine bar takes Night.

## Type

- **Headings:** Caprasimo 400, the only weight it has, `--tracking-display` (-0.015em), line height
  1.1, sentence case. Set `font-synthesis: none` so the browser never fakes a bold or an italic. It
  is fat and soft, so contrast comes from size: one display size a page, section heads at `--step-3`
  or `--step-4`, never under about 24px, where its counters fill in.
- **Text:** Work Sans 400 at 17px, line height 1.6, `--measure` 32.5em, in `--text-2`; 500 for a dish
  name or a strong word. Buttons in Work Sans 500.
- **Labels and captions:** Work Sans 400 a step smaller (`--step--1`), sentence case, `--text-3`.
- **Figures:** Work Sans has tabular and old-style figures. Menu prices take `tabular-nums
  lining-nums`, right-aligned; running text may take `oldstyle-nums` for a softer line.
- **Swap:** Caprasimo replaces Fraunces, now an AI-default face; it is rounder and far less seen.

## Colour

- `--bg` bisque (hue 55, chroma 0.026) is most of the page: pinker and earthier than cream. `--bg-2`
  for the menu card and wells, `--bg-3` for hover and pressed states.
- `--text` brown ink for heads, `--text-2` for reading, `--text-3` for captions and meta.
- `--line` hairlines between menu rows; `--line-2` input edges and the rule under a menu section.
- `--accent` celadon (lightness 42, hue 180), the colour of a glaze, under a tenth of a screen: the
  main button (`--on-accent` text), links, the current item, today's row in the hours, the focus ring.
- `--band` is the same celadon with `--on-band` text: one glaze band for the main action (book a
  table, order a cake, visit the open studio).
- No extras. Warm colour comes from the photographs, never from a second accent.

## Surfaces

- Soft corners: 6px on controls (`--radius-1`), 12px on photographs and wells, 20px on the one large
  surface, usually the menu card. No shadows: depth is a paper step. 1px rules only.
- Two bands a page at most: the glaze band and a `--bg-2` band.
- Photographs: close, in natural light, warm grade: food on the counter, hands at the wheel or the
  bench, the room with its own light. 12px corners, a caption beneath when it carries a fact (the
  bake, the clay body, the maker's name). Never stock people smiling at laptops.
- No texture by default. If the shop really prints its menu on uncoated card, a faint grain on the
  menu card only.

## Sections without photographs

- **The menu as the card on the counter:** section names in Caprasimo, dishes in Work Sans 500 with a
  line beneath in `--text-3`, prices tabular at the right edge, hairlines between rows, all on a
  `--bg-2` card at 20px corners. It can carry a hero on its own.
- **Hours and address as a proper block:** the week in two columns, today's row marked in celadon, the
  address written out with a link to a real map, the phone number as a link.
- **A sentence on the glaze band:** one line in Caprasimo at `--step-4` in `--on-band`, the action
  beneath in an inverted button (`background: var(--on-band); color: var(--band);`).
- **What is made today:** a short ruled list of the day's bakes or the kiln's next firing, each with
  the time the business gave; a missing time stays a marked slot.

## Variants

None ship in the JSON (no dark version). Two dials: the menu card on `--bg-2` or on the glaze band;
old-style or lining figures in running text. Never swap the celadon for a warm glaze (rust,
terracotta, iron brown): with bisque paper and a serif, that is the default page.

## Motion

Quiet. One reveal on one kind of element below the first screen (photographs fade in once); menu tabs
swap their panel; a button darkens one step on hover. No parallax, nothing that loops.

## Not the default

Warm paper with a serif sits beside the cream, serif and terracotta default. What keeps Clay off it:
the bisque is clay, not cream; the glaze is cool; Caprasimo is round, not high-contrast; the menu and
the hours are real. With no menu, no counter and no photographs of the work, choose another look.

## Never

- Cream paper with a terracotta accent.
- Doodles, clip-art, hand-drawn arrows or script fonts.
- Cool greys anywhere; every neutral leans to the clay.
- Caprasimo in paragraphs, labels or buttons, or with a faked bold or italic.
