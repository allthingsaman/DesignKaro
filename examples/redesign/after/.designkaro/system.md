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
- **Look:** Clay (warm sand paper, terracotta, Fraunces for headings, Work Sans for text), mapped
  onto the site's own token names in `styles.css` `:root`. Changes from the look: an `--error` red
  and a `--field` colour for inputs.
- **Token mapping (Clay role → this site's name):** bg → `--light`, bg-2 → `--light-2`,
  bg-3 → `--light-3`, field → `--field`, text → `--dark`, text-2 → `--gray`, text-3 → `--gray-2`,
  line → `--line`, line-2 → `--line-2`, accent → `--primary`, on-accent → `--on-primary`,
  band → `--band`, focus → `--focus`, radius → `--radius` (and `--radius-sm`).
  Retired: `--secondary`, `--accent`, `--white`, `--gradient` (they existed only for the gradients,
  the pink hover and the glass).
- **Fonts:** the same Google Fonts `<link>`, now Fraunces (500 to 700) and Work Sans (400, 500).

## Type
- Headings: Fraunces 600, sentence case. One h1 (the hero). Section heads are h2.
- Text: Work Sans 400 at `--step-0` (17px), line length `--measure` (about 66 characters).
- Prices: tabular figures.

## Colour
- Page `--light`. The hero's facts card and the order form sit on `--light-2`.
- One terracotta band (`--band`) per page: the free-shipping line before the order form.
- Footer: ink (`--dark`) with paper-coloured text.
- Links: underlined, ink; hover terracotta.

## Layout
- Container 1180px, fluid gutter, sections `--section` apart. Left-aligned throughout.
- Header: wordmark left, two links right (The coffees, Order). Not sticky. No menu button.
- Footer: the practical facts (where, roast days, shipping, email). No link farm.

## Components
- `.btn` (terracotta) is the one main action per screen: "Order coffee". `.link-arrow` otherwise.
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
