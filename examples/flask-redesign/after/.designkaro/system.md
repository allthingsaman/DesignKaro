---
look: vellum
motion: still
stack: flask
tokens: static/css/tokens.css
---
# Design system: Kaapi Works (fictional)

## Before (what the site did, the baseline)
- Look: an AI template. Inter in six weights, an indigo-to-purple gradient (`#667eea` to `#764ba2`) on the hero, stats, buttons and closing band, glass cards, glows, blurred blobs, gradient text, emoji as icons, everything centred and fading up on scroll.
- Tokens: 10 CSS variables in `static/css/styles.css`, most of them AI tells (`--gradient`, `--shadow`, `--primary: #667eea`).
- Components: pill buttons (`.btn-primary` gradient, `.btn-secondary` glass, `.btn-white`), `.glass` cards, a fixed transparent navbar that turns white on scroll, a hamburger menu, a four-column footer.

## Changes (this redesign)
Look, tokens, type, nav, footer and every section's design. Content, routes, the form's wiring and the data in `app.py` stay. The plan is in `../PLAN.md`.

## Look
Vellum: parchment, umber ink, one ultramarine, Grenze Gotisch for h1, h2 and the masthead name, Hanken Grotesk for everything read (see `dk looks show vellum`).
Changes from the look: one added token, `--error`, for the form's error text (in `tokens.css`).
Not the default: the default café site is cream paper, a serif and terracotta with three menu cards. Here the first screen is the price list and the order form, and the one colour is ultramarine on parchment.
Light or dark: light, because people order beans in the daytime, often on a phone.

## Type
- Grenze Gotisch only for the masthead name, h1 and h2, never below 30px, never in paragraphs, buttons or labels.
- h1 at `--step-4` on every page (the counter needs the room), `--step-5` nowhere; h2 at `--step-3`, never under 30px.
- h3 and below, coffee names, labels: Hanken Grotesk 600; text Hanken 400 at `--step-0`, measure `--measure`.
- Prices and weights: tabular figures, right-aligned in the price list.

## Colour
- Page `--bg`. The order form sits on a `--bg-2` well. No ultramarine band: blue stays the colour of the one filled button ("Place order"), links' hover and the focus ring.
- Links underlined in `--text`, hover `--accent`. The one filled button is `.btn` (ultramarine).
- Rules: `--line` between rows; `--line-2` (the ink) as a 4px double rule under the masthead and over the price list.

## Layout
- Container `--container` (1200px); gutter `--gutter`; sections `--section` apart.
- Header (Masthead): the name centred in Grenze over a double rule; "Our coffees" beneath, "Order coffee" as a quiet button at the right end. Not sticky.
- Home: Counter hero (h1, the roast days and delivery time, the price list, the shipping and payment terms, the order form beside it on desktop and under it on phones).
- Footer (Colophon): one rule, the name, the place, the email.

## Components
- `.btn` (from `base.css`) for the one main action per screen ("Place order"); `.btn--quiet` otherwise (the masthead's "Order coffee").
- Price list (`partials/coffee_grid.html`): a `<table>` with a caption, coffee name in Hanken 600, the note beneath in `--text-2`, weight and price right-aligned.
- Form fields: visible labels above, 1px `--line-2` edges, 2px corners, 44px tall; a hint line that an error replaces. The form lays itself out by its own width (a container query): one column when narrow, six tracks from 24rem.
- Live total: an `<output>` above the button, filled by `script.js` from each option's `data-price`.
- Slots: `data-slot` describing the missing material.

## Motion
Still: link and button colour on hover, the button's 1px press. Nothing fades in.

## Voice
Plain and specific, the owner's facts in full. Sentence case. No exclamation marks, no claims nobody gave.

## Pages
- `/` (`index.html`): masthead · counter (h1, roast days and delivery `#features`, price list `#coffees`, terms, order form `#order`) · colophon.
- `/menu` (`menu.html`): masthead · our coffees (the list with an "Order …" link per coffee) · whole or ground · a photo slot · colophon.
- 404 (`404.html`): one line and links to the two pages.
