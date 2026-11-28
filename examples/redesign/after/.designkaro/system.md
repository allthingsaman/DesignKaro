---
look: clay
motion: quiet
stack: html
tokens: styles.css (:root)
---
# Design system: Kaapi Works

## Before (the baseline, as found)
One page (`index.html`, `styles.css`, `script.js`), plain HTML and CSS, no build step.
- Tokens in `styles.css` `:root`: `--primary` #667eea, `--secondary` #764ba2, `--accent` #f093fb,
  `--dark`, `--light`, `--gray`, `--white`, `--gradient` (indigo to purple), `--shadow` (indigo glow),
  `--radius` 16px. Most colours were written as literals in the rules (47 of them).
- Type: Inter (six weights) for everything, headings 800 with negative tracking, all centred.
- Components: pill buttons with gradient and glow, glass cards, a fixed header that turns white on
  scroll, a hamburger menu, fade-up on every block (hidden until a script ran).
- Form: `#orderForm`, `action="/api/order"`, `method="POST"`, fields `name`, `email`, `phone`,
  `coffee`, `quantity`, `grind`, `address`; `script.js` checks the phone number on submit.

## Changes (the redesign)
- **Look:** Clay (bisque paper, a celadon glaze green, Caprasimo for headings, Work Sans for text),
  mapped onto the site's own token names in `styles.css` `:root`. Changes from the look: an `--error`
  red, a `--field` colour for inputs and `--on-dark-2` for secondary text in the ink footer.
- **Token mapping (Clay role → this site's name):** bg → `--light`, bg-2 → `--light-2`,
  bg-3 → `--light-3`, field → `--field`, text → `--dark`, text-2 → `--gray`, text-3 → `--gray-2`,
  line → `--line`, line-2 → `--line-2`, accent → `--primary`, on-accent → `--on-primary`,
  band → `--band`, on-band → `--on-band`, focus → `--focus`, radius-1 → `--radius-sm` (6px),
  radius-2 → `--radius` (12px), radius-3 → `--radius-lg` (20px).
  Retired: `--secondary`, `--accent`, `--white`, `--gradient` (they existed only for the gradients,
  the pink hover and the glass).
- **Fonts:** the same Google Fonts `<link>`, now Caprasimo (its one weight, 400) and Work Sans (400,
  500).

## Type
- Headings: Caprasimo 400 (its only weight), sentence case, `font-synthesis: none` so the browser
  never fakes a bold or an italic. One h1 (the hero). Section heads are h2. Caprasimo only at about
  24px and up: the headings, the coffee names (`--step-3`, `--step-2` on small phones), the wordmark
  (`--step-2`) and the line on the glaze band (`--step-3`). Never in paragraphs, labels or buttons.
- Text: Work Sans 400 at `--step-0` (17px), line length `--measure` (about 66 characters). The facts'
  values and the prices in Work Sans 500.
- Prices: tabular, lining figures.
- Caprasimo has no ₹ glyph: the one ₹ in the glaze band's line is a `.rupee` span in Work Sans 500
  (the prices' face), so it never falls back to a thin system serif.

## Colour
- Page `--light` (bisque). The hero's facts card and the order form sit on `--light-2`.
- One celadon glaze band (`--band`) per page: the free-shipping line, which leads into the order form.
- Celadon (`--primary`) otherwise only for the main button, links on hover, the focus ring and text
  selection: under a tenth of a screen. No second accent: warm colour will come from the photograph.
- Footer: ink (`--dark`) with paper-coloured text.
- Links: underlined, ink; hover celadon.
- Corners: 6px on buttons and fields, 12px on the photo and the facts card, 20px on the order form
  (the one large surface).

## Layout
- Container 1180px, fluid gutter, sections `--section` apart. Left-aligned throughout.
- Header: wordmark left, two links right (The coffees, Order). Not sticky. No menu button.
- Footer: the practical facts (where, roast days, shipping, email). No link farm.

## Components
- `.btn` (celadon) is the one main action per screen: "Order coffee". `.link-arrow` otherwise.
- Price list (`.price-list`): name and price on one line joined by a dotted leader, the tasting
  line below, set like the printed card on a roastery counter. This is the signature.
- Facts card (`.facts`): roast days, delivery, shipping, email as a definition list.
- Form: visible labels, one hint under the phone field, the error under it in `--error`.
- Slots: `data-slot` with what belongs there (one photo slot now).

## Motion
Quiet: colour changes on hover, a 1px press on the button. Nothing moves on scroll; no reveals.

## Voice
Plain and local. Says what the roastery does, when it roasts and what things cost. No exclamation
marks, no claims the owner has not given.

## Pages
- index.html: header · hero (name, line, Order coffee, facts card) · photo slot · the coffees ·
  shipping band · order form · footer

## Launch layer
index.html has a description, og:title, og:description, og:image (with og:image:alt), og:type and
twitter:card. The share image is `share.png` (1200 × 630, from `dk shots --share`); its address is
`https://[domain]/share.png` until the site has a domain. `favicon.svg` is a K drawn as lines on the
celadon (no web font needed). theme-color is the bisque page, #f6e4d8.
