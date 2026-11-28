# Meridian

Takes ideas from Hallmark's Ultraviolet theme (MIT, see CREDITS.md).

## Feel

A bright, modern product: clean white, cool ink, one raspberry signal, Schibsted Grotesk for every
word, and the product itself shown big and flat. It is confident because the real screens fill the
page and the type is firm, not because of colour or effects. It is not a blue-to-purple startup page
and not a kit of soft cards.

## Best for

SaaS, apps, startups, product launches, fintech, marketplaces, productivity tools, education
platforms, health apps.

**Use it when the real material says so:** there is a real product with real screens to crop to the
part that matters, and real plans with real prices. Without the screens it turns into the card kit:
get them first, or mark slots. Billing and invoicing with documents take Coral; records on the land,
Furrow; a creative tool with a canvas, Bloom; a developer tool, Graphite.

## Type

- **Headings:** Schibsted Grotesk 700, `--tracking-display` (-0.03em), line height 1.05, sentence case.
  One display size a page.
- **Text:** Schibsted Grotesk 400 at 17px, line height 1.55, `--measure` 30.5em; 600 for strong words
  and the names of plans.
- **Labels, table heads, callouts:** 400 or 600 a step smaller, sentence case, `--text-3`.
- **Figures:** Schibsted has tabular figures and a slashed zero: prices and counts take
  `tabular-nums`; codes and keys take `slashed-zero`. No mono unless the product shows code.
- One family, so contrast comes from weight (700 over 400) and size.

## Colour

- `--bg` white with a trace of blue is most of the page; `--bg-2` and `--bg-3` for wells and rows.
- `--text` cool ink for heads, `--text-2` reading, `--text-3` meta.
- `--line` hairlines; `--line-2` input edges and the rule under a table head.
- `--accent` raspberry (hue 8) under a tenth of a screen: the main button (`--on-accent` text), a
  link's hover, the current tab, focus, the one callout that matters in a screenshot.
- `--band` the ink with pale `--on-band`: one band for pricing or the close.
- No extras.

## Surfaces

- Radius 8px on controls, 12px on wells, 16px on the frame around a screen. `--shadow` is a whisper,
  only under a raised product frame; one surface per level.
- The product sits flat on `--bg-2` or bleeds off the page edge, never in a tilted device mock-up.
  Callouts: one or two plain labels with a hairline leader.
- Two bands a page at most: the ink band and a `--bg-2` band.
- Photographs are rare; screenshots answer first. Customers' names and logos only with permission.

## Sections without photographs

- **The product's own screen as the hero:** flat and big, cropped to the part that matters, one or two
  callouts.
- **Each feature as a real crop:** one crop a section, the composition changing each time (a wide crop,
  then a tall one beside a list, then one full-bleed), never image-and-text three times.
- **Pricing as a clear table:** plans as columns, the firm rule under the head, prices in tabular
  figures, what each includes as rows, the actions in the last row.
- **What changed lately:** a ruled list of real releases with their dates, the newest first.

## Variants

- **Dark (the JSON's dark):** an ink ground, pale text, the raspberry lifted to lightness 72 with dark
  text on it, the band turned pale with ink text.
- **One pigment, from Ultraviolet (not in the JSON):** for consumer audio and music apps. Paper tinted
  toward the raspberry's hue at very low chroma; the raspberry in two strengths (full for what plays or
  is pressed, a pale tint for what rests); photographs graded toward it in editing, never a duotone;
  pills on every control and tag; tracks or stems in lanes that dim or light as a toggle moves; no
  second colour anywhere. Build it as custom tokens and check contrast. The violet is not adopted.

## Motion

Quiet. State changes on controls; one reveal at most, below the first screen. In the one-pigment
variant, lanes dim or light by opacity as a toggle moves. Nothing floats, spins or loops.

## Not the default

White, a grotesque and a product is the ground the SaaS card kit grows on. What keeps Meridian off it:
real crops of the product instead of icon cards, a pricing table instead of pricing cards, logos only
when they are real and permitted, and a raspberry signal instead of indigo or blue. If the brief has
no real screens yet, the page shows marked slots, not invented screens.

## Never

- Blue-to-purple anything, or violet.
- Floating 3D shapes, or a tilted device mock-up with invented numbers.
- Three icon cards, a strip of borrowed logos, or pricing cards.
- A second accent colour.
- A stat strip of big numbers over one-word labels.
