# Saffron

## Feel

Warm Indian hospitality: haldi-washed paper with a real turmeric tint, deep red-brown ink, one sindoor
red, a banana-leaf green band, Rozha One for heads in Hindi and English with equal care, and Mukta for
reading in both scripts. It feels like a festive table through real food, real hands and real places
in warm light, never through clip-art ornament. It is not a cream page with a red accent.

## Best for

Indian restaurants, sweet shops, caterers, weddings, festivals and cultural events, temples, Indian
brands, travel in India, textiles, sites in Hindi.

**Use it when the real material says so:** the audience is Indian and the material is too: real thalis
and sweets, dish names in Hindi, real festival or wedding photographs, copy in Hindi and English. An
Indian software product takes a product look with a Devanagari text face (Meridian with Mukta), not
Saffron; a café with no Indian menu takes Clay.

## Type

- **Headings:** Rozha One 400 (its only weight), line height 1.15, tracking 0, sentence case in
  English. Never letter-space Devanagari: it breaks the headline bar (shirorekha).
- **Bilingual heads:** the Hindi line and the English line at related sizes (the same, or English one
  step smaller), each on its own line, never squeezed into one.
- **Text:** Mukta 400 at 18px, line height 1.65 (Devanagari needs the room), `--measure` 27.5em; 600
  for a dish name or a strong word. Mark Hindi passages `lang="hi"`. Hinglish is set like English.
- **Labels and captions:** Mukta 400 a step smaller, sentence case, `--text-3`.
- **Figures:** Mukta has tabular figures: prices take `tabular-nums`, right-aligned. Use the numerals
  the business itself prints (Latin or Devanagari), one kind a page.

## Colour

- `--bg` haldi-washed paper (hue 88, chroma 0.05) is most of the page: yellower and warmer than cream.
  `--bg-2` and `--bg-3` are deeper turmeric, for the menu card and wells.
- `--text` red-brown ink for heads, `--text-2` reading, `--text-3` captions.
- `--line` hairlines; `--line-2` ochre input edges and the rule under a menu section.
- `--accent` sindoor (hue 28, lightness 46) under a tenth of a screen: the main button (`--on-accent`
  text), links, the current item, today's hours, focus.
- `--band` banana-leaf green with pale haldi `--on-band`: one band for the main action (book a table,
  order sweets). Food is served on banana leaves, so the green is a real material, and it stops the
  red carrying the page. On the band the button turns `--on-band` with `--band` text.
- No extras. Gold comes only from photographs, never from a gradient.

## Surfaces

- Small soft corners: 4px on controls, 8px on photographs and wells, 12px on the menu card. No shadows;
  1px rules.
- One decorative border a page at most, such as a double rule around the menu card; every other line
  is a hairline.
- Two bands a page at most: the banana-leaf band and a `--bg-2` band.
- Photographs: food, people and places in warm real light: real festivals, real hands, real thalis. 8px
  corners, a caption beneath with the dish or the place. Never clip-art mandalas or diyas, never gold
  gradients or glitter. No texture.

## Sections without photographs

- **The menu as a card:** Hindi dish names in Mukta 600, an English line beneath in `--text-3`, prices
  tabular at the right, hairlines between, the one double rule around the card.
- **The day's timetable:** a wedding's events or a festival's day as ruled rows, the times the
  business gave in tabular figures, the place beside each.
- **A bilingual sentence on the banana-leaf band:** the Hindi line in Rozha One at `--step-4`, the
  English line beneath, the action under both.
- **Visiting:** the address, the hours (today's in sindoor) and the phone number, in both scripts when
  the audience reads both.

## Variants

None ship in the JSON (no dark version). For a night wedding with dark photographs, build a custom dark
from this look (a deep red-brown ground, haldi ink, the sindoor lifted) and check contrast.

## Motion

Quiet. One reveal on one kind of element below the first screen (photographs fade in once); menu tabs
swap. No falling petals, no sparkle, nothing that loops.

## Not the default

Warm paper, a serif display and a red accent sit next to the cream, serif and terracotta default. What
keeps Saffron off it: the paper is turmeric-washed, not plain cream; the red is a deep sindoor, not
clay; the banana-leaf band brings a green with a reason; and Rozha One sets real Hindi beside the
English. Without an Indian audience and Indian material, choose another look.

## Never

- Clip-art mandalas, diyas or rangoli graphics.
- Gold gradients or glitter.
- More than one decorative border.
- Plain cream paper with the red.
- Letter-spaced Devanagari, or Hindi and English squeezed onto one line.
