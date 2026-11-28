# Looks

A look is a material: paper, ink, a signal colour, two typefaces, a shape language, a way with
pictures and a default amount of motion. It is **not** a layout and not a page plan: the same look
makes a bakery and a bookshop that look nothing alike, because their pages are built from their own
content (`pages.md`, `layout.md`).

DesignKaro has 55 looks in eleven families. Each has a short entry in `looks/looks.json` and a long
card in `looks/cards/<slug>.md`: its type, how much of each colour, surfaces, sections it can make
without photographs, variants, motion, what it must never do, and what in a business justifies it.
Looks marked † are adapted from Hallmark's themes (MIT, see `CREDITS.md`).

## Choosing

1. `node <skill-dir>/scripts/dk.mjs looks suggest "<the brief in a few words>"` ranks the looks
   against the brief and steps away from the ones used for the last few sites on this computer.
2. `dk.mjs looks show <slug>` prints the card. Read its **Use it when the real material says so**
   line: a look is earned by the business's real material (its photographs, products, data, place,
   menu), never picked by category alone.
3. Pick the look whose material can carry this business's real material: warm photographs want warm
   paper; a code product wants a look that sets code well; Hindi copy wants Saffron or a custom look
   with a Devanagari face; a page of figures wants Almanac, Sport or Wayfind.
4. The user's own words beat the suggestion: "dark", "minimal", "colourful", "playful" narrow the
   choice to a family. If two fit equally, pick the one less used lately.
5. Say which look and why in one line of the plan.

### Not the defaults

Every model now reaches for the same few looks. DesignKaro's looks are built to stay off them, and
`tests/looks.test.mjs` checks it. When you adapt a look or build a custom one, keep off them too:

- **Cream paper + high-contrast serif + terracotta accent.** Change at least the paper or the signal.
- **Near-black + one acid-green or vermilion accent and nothing else.** Give it a second surface
  colour with a job (a paper band, a second signal) or a different signal.
- **Broadsheet hairlines with zero radius as the whole identity**, the **SaaS card kit** (icon cards,
  pricing cards, logo strip), and **flat ink with black boxes and heavy condensed type everywhere.**
- **The 2026 default faces** as a main face: Fraunces, Playfair, Cormorant, Lora, Crimson,
  Newsreader, Syne, Space Grotesk and Space Mono, IBM Plex, Inter, DM Sans and DM Serif, Outfit,
  Plus Jakarta Sans, Instrument Sans and Instrument Serif, Geist (and the older list in `type.md`).
- **Everything red-orange.** The looks spread their signal hues round the wheel; no 30° slice of hue
  holds more than about one look in seven.

## The looks

### Quiet and editorial

| Look | Material | Best for |
|---|---|---|
| **ivory** | Ivory paper, deep ink, one claret signal, Bodoni Moda light + Jost | fashion, jewellery, boutique hotels, weddings, type foundries |
| **monograph** | Book paper, petrol-ink links, margin notes, Literata + Libre Franklin | writers, journalists, newsletters, research, publishers |
| **almanac** † | Slate stock, a pale printed sheet, mono figures, one chart magenta | handbooks, field guides, datasets, directories, tide tables |
| **atelier** † | Limewash paper, umber ink, cotton card stock, Sentient light + Hanken Grotesk | ceramics and furniture makers, homeware, fragrance, lookbooks |
| **magazine** † | Warm white stock, condensed Bricolage heads, Source Serif standfirst, printer's green | magazines, culture, interviews, longform, city guides |
| **newsprint** † | Newsprint, Zilla Slab over Spectral, column rules, double rules, brick links | newspapers, local news, reportage, op-eds |

### Warm and hand-made

| Look | Material | Best for |
|---|---|---|
| **clay** | Bisque paper like unglazed clay, a celadon glaze, Caprasimo + Work Sans | cafés, bakeries, restaurants, ceramics, small shops |
| **field** | Linen-green paper, forest ink, moss, Zilla Slab + Libre Franklin | nonprofits, farms, growers, orchards, outdoor gear, travel |
| **loom** † | Ecru paper, Libre Caslon Display + Hanken Grotesk, one deep indigo | weaving, textiles, cloth by the metre, interiors |
| **solstice** † | Cream paper, brown ink, gold hairlines, Yeseva One + Archivo, vermilion | cider, wineries, orchards, farm shops, harvest |
| **vellum** † | Parchment, umber ink, Grenze Gotisch + Hanken Grotesk, ultramarine | roasteries, apothecaries, bookshops, letterpress |

### Calm and caring

| Look | Material | Best for |
|---|---|---|
| **linen** | Blush linen, warm ink, sage, Spectral + Karla | therapy, clinics, wellness, beauty, yoga |
| **dose** † | Morning paper, green-black ink, Atkinson Hyperlegible, pharmacy green | medication, carers, elderly care, patient apps |
| **refract** † | White plaster in sun, pool-blue ink, Funnel Display + Funnel Sans | pools, lidos, spa hotels, skincare, eyewear |
| **ribbon** † | Warm off-white or blue-black night, Figtree, machined controls, teal | sleep apps, soundscapes, meditation, ambient audio |

### Trust and public service

| Look | Material | Best for |
|---|---|---|
| **ledger** | Cool paper, navy ink, bottle green, Source Serif + Public Sans | law, finance, consulting, insurance, B2B services |
| **ink** † | White paper, hueless black, Epilogue, one teal that means in | libraries, community centres, civic sites, tool libraries |

### The work first

| Look | Material | Best for |
|---|---|---|
| **gallery** | Near-white, black, Familjen Grotesk, no colour of its own | architects, photographers, studios, artists, portfolios |
| **grid** † | White sheet, Radio Canada Big, ultramarine fields, one red mark | brand identity, wayfinding, museums, institutions |
| **studio** † | Proof paper, Hedvig Letters Serif + Rethink Sans, crop marks, cyan guides | design studios, branding agencies, art direction |
| **terrazzo** † | Off-white, wide Archivo + Onest, ruled white cards on hard offsets, rust codes | materials libraries, tiles, stone, showrooms |

### Products and apps

| Look | Material | Best for |
|---|---|---|
| **meridian** | Clean white, ink, raspberry, Schibsted Grotesk, the product shown big | SaaS, apps, startups, fintech, tools |
| **bloom** † | Warm off-white, Ranade, the medium's grid, rose rubber controls | creative tools, music and video apps, design tools |
| **coral** † | Warm grey paper, cotton stationery, General Sans, coral pressed in | invoicing, billing, payments, bookkeeping |
| **furrow** † | Manila paper, Red Hat, ruled records, tangerine and in-date green | farm software, field service, inspections, fleets |

### Technical and exact

| Look | Material | Best for |
|---|---|---|
| **graphite** | True graphite, Host Grotesk + JetBrains Mono, amber for people, blue for instruments | developer tools, APIs, infrastructure, observability, CLIs |
| **blueprint** † | Prussian-blue sheet, white line, Chakra Petch + Overpass, cyanotypes | engineering, construction, surveyors, fabrication |
| **rim** † | Warm black, Switzer + JetBrains Mono, amber and sky blue | space, satellites, ground stations, telemetry |
| **vantage** † | Blue-black, the real scan as the hero, Geologica, survey yellow | lidar, surveying, 3D scanning, digital twins |
| **wayfind** † | Cool grey, Chivo Mono throughout, 2px borders, ink plates, cobalt | transit, timetables, logistics, travel booking |

### Bold and loud

| Look | Material | Best for |
|---|---|---|
| **signal** | Off-white, black, red signal, yellow band, Archivo heavy, boxed cells | agencies, events, conferences, music, streetwear |
| **broadside** † | Buff stock, Six Caps wood type, Archivo Narrow, rules at 1pt or 5pt | auctions, markets, fairs, one-night notices |
| **formwork** † | Concrete paper, Oswald + Archivo, hard shadows, one safety orange | contractors, concrete, skateparks, foundries |
| **manifesto** † | Warm near-black, Anton + Public Sans, an off-white bill, one red | campaigns, petitions, activism, movements |
| **overprint** † | Grey newsprint, wide Anybody, teal and orange passes printing moss | venues, gigs, live music, listings |
| **piste** † | Snow-white, Barlow Condensed + Barlow, one cobalt | ski resorts, mountains, winter sports, outdoor clubs |
| **sport** † | Cool concrete paper, Saira Condensed + Albert Sans, mono times, volt | running clubs, races, gyms, leagues, results |

### Playful and printed

| Look | Material | Best for |
|---|---|---|
| **arcade** † | Aubergine ground, Bungee + Chivo, sodium signal, hard blue offsets | indie games, hackathons, demo nights, retro |
| **carnival** † | Tinted paper, Big Shoulders + Golos, hard ink shadow, cherry and navy | hot sauce, record labels, comedy, merch, diners |
| **halftone** † | Butter-cream stock, Ultra slab + Chivo, one turquoise spot in dots | soda, drinks, food brands, packaging |
| **hum** † | Pear-tinted cut paper, Chillax, torn edges, pear, blue, coral | habit and learning apps, kids, families, schools |
| **pasteup** † | Kraft board, League Gothic + Petrona, copy sheets, fluorescent yellow | zine fairs, flea markets, DIY collectives, flyers |
| **riso** † | Bright stock, Cabinet Grotesk + Literata, blue drum, pink drum, no black | risograph, small presses, print studios, zines |
| **squeeze** † | Forest-green ground, Gabarito + Manrope, peach controls, bright fruit | fruit and veg boxes, grocers, juice bars |
| **sticker** † | Warm off-white, Bowlby One SC + Sofia Sans, pink and lime, die-cuts | sticker and merch shops, makers, labels |
| **werkstatt** † | Putty ground, Jost capitals + Karla, ruled cells, three primaries | design schools, workshops, courses, academies |

### Dark and moody

| Look | Material | Best for |
|---|---|---|
| **night** | Warm black, brass hairlines, Gloock + Hanken Grotesk | cinema, bars, music, premium products |
| **reel** | Warm near-black, a paper band, Big Shoulders + Barlow, the videos carry the colour | streamers, YouTubers, gamers, video editors |
| **darkroom** † | Print-black, Sofia Sans Extra Condensed + Barlow, amber safelight | black-and-white photographers, prints, editions |
| **dusk** † | Slate, a real dusk photograph, bone wells, Wix Madefor, sage and apricot | treasury, banking, accounting software, payouts |
| **hedgerow** † | Leaf-green ground, cream ink, Prata + Manrope, chartreuse | distilleries, gin, botanicals, nature reserves |
| **kiln** † | Near-black, cream ink, Boska + Onest, a heat ramp on real data | pottery studios, kilns, glassblowing, foundries |
| **midnight** † | Midnight blue, expanded Mona Sans, square steps, one azure | 3D, animation, VFX, render studios |
| **spore** † | Coffee-ground black, Young Serif + Libre Franklin, oyster pink | natural wine, wine bars, mushroom farms, cellars |

### Indian

| Look | Material | Best for |
|---|---|---|
| **saffron** | Haldi-washed paper, sindoor red, a banana-leaf band, Rozha One + Mukta (Hindi too) | Indian restaurants, sweets, weddings, festivals, brands |

## What the look decides, and what it does not

- **Decides:** the palette and how much of each colour, the fonts, the type scale and weights, corner
  radius, shadows and rules, the image treatment, the default motion level, its signature moves, its
  never list.
- **Does not decide:** the pages, the sections, their order, the hero's layout, the navigation. Those
  come from the brief and `pages.md`.
- **Its signature moves and its sections without photographs are offers, not orders.** Use the one
  or two that fit the material.
- **Extra colours** (`--name` in `tokens.css`, listed in the card) each have one job. Where a look's
  signal is a fill that cannot be text (a volt, a fluorescent, a safety orange), `--accent` stays
  readable as text and the fill lives in `--band`; the card says when the main button takes it.

## Custom looks

Build a custom look when the business has a brand (logo colours, brand fonts, a style guide) or when
the user asks for "something of its own". Start from the nearest look (`dk init --look <nearest>`) and
change only `tokens.css`:

1. **Paper** (`--bg`, `--bg-2`, `--bg-3`): almost never pure white. Tint it toward the brand's hue at
   very low chroma (0.005 to 0.03 in OKLCH). Each step 2.5 to 3.5 points of lightness apart.
2. **Ink** (`--text`, `--text-2`, `--text-3`): a near-black tinted the same way; text-3 still 4.5:1.
3. **Signal** (`--accent`): the brand colour, adjusted in lightness until text on it (`--on-accent`)
   and it on the paper both pass. Keep its chroma; move its lightness.
4. **Band** (`--band`, `--on-band`): one strong surface for the main call to action; often the ink or
   the brand colour.
5. **Fonts:** the brand's fonts if it has licensed web versions; otherwise a free pair in the same
   spirit (`type.md` § Pairing), from Google Fonts or Fontshare, never one of the default faces above.
6. Run `node <skill-dir>/scripts/dk.mjs looks contrast <path>/tokens.css` until every pair passes,
   check it against "Not the defaults" above, and write "custom (from clay)" and the reasons in
   `system.md`.

A logo colour that is purple or electric blue is still allowed when it is the brand: use it as the
signal, never as a gradient, and keep the rest of the palette quiet around it.
