# Looks

A look is a material: paper, ink, a signal colour, two typefaces, a shape language, a way with
pictures and a default amount of motion. It is **not** a layout and not a page plan: the same look
makes a bakery and a bookshop that look nothing alike, because their pages are built from their own
content (`pages.md`, `layout.md`).

## The thirteen looks

| Look | Feel | Best for |
|---|---|---|
| **ivory** | Quiet luxury: ivory, ink, oxblood, Bodoni Moda + Jost | fashion, jewellery, boutique hotels, weddings, fine dining |
| **ledger** | Trustworthy and exact: cool paper, navy, bottle green, Source Serif + Public Sans | law, finance, consulting, insurance, B2B services |
| **gallery** | The work first: near-white, black, a red signal, Familjen Grotesk | architects, photographers, studios, artists, portfolios |
| **clay** | Warm and hand-made: sand, terracotta, Fraunces + Work Sans | cafés, bakeries, crafts, food brands, small shops |
| **monograph** | Reading first: book paper, ink blue, Newsreader + Libre Franklin | writers, magazines, newsletters, research, nonprofits |
| **graphite** | Dark and technical: graphite, amber, IBM Plex | developer tools, APIs, infrastructure, B2B SaaS |
| **meridian** | Bright modern product: white, ink, vermilion, Schibsted Grotesk | SaaS, apps, startups, fintech, tools |
| **saffron** | Warm Indian hospitality: cream, sindoor, haldi, Rozha One + Mukta (Hindi too) | Indian restaurants, sweets, weddings, festivals, brands |
| **field** | Grounded outdoors: linen green, forest, moss, Zilla Slab + Libre Franklin | nonprofits, sustainability, farms, travel, outdoor gear |
| **linen** | Soft calm care: blush linen, sage, Spectral + Karla | therapy, clinics, wellness, beauty, yoga |
| **signal** | Bold Swiss poster: off-white, black, red, yellow, Archivo | agencies, events, conferences, music, campaigns |
| **reel** | For creators: warm near-black, signal orange, Big Shoulders + Barlow | streamers, YouTubers, gamers, video editors, podcasts |
| **night** | Dark luxury and culture: warm black, brass, Gloock + Hanken Grotesk | cinema, bars, music, premium products, photographers |

`node <skill-dir>/scripts/dk.mjs looks show <slug>` prints a look's full card: colours, type, shape,
pictures, its signature moves and what it never does. Read the card before building.

## Choosing

1. `dk looks suggest "<the brief in a few words>"` ranks the looks against the brief and skips the
   ones used for the last few sites on this computer, so your sites do not converge.
2. Read the cards. Pick the look whose **material can carry this business's real material**: warm
   photographs want warm paper; a code product wants a look that sets code well; Hindi copy wants
   Saffron or a custom look with a Devanagari face.
3. Say which and why in one line of the plan. If two fit equally, pick the one less used lately.
4. The user's own words beat the suggestion: "dark", "minimal", "colourful" narrow the choice.

## What the look decides, and what it does not

- **Decides:** the palette and how much of each colour, the fonts, the type scale and weights, corner
  radius, shadows and rules, the image treatment, the default motion level, its signature moves, its
  never list.
- **Does not decide:** the pages, the sections, their order, the hero's layout, the navigation. Those
  come from the brief and `pages.md`.
- **Its signature moves are offers, not orders.** Use the one or two that fit the material.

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
   spirit (`type.md` § Pairing).
6. Run `node <skill-dir>/scripts/dk.mjs looks contrast <path>/tokens.css` until every pair passes, and
   write "custom (from clay)" and the reasons in `system.md`.

A logo colour that is purple or electric blue is still allowed when it is the brand: use it as the
signal, never as a gradient, and keep the rest of the palette quiet around it.
