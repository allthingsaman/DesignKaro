# Kaapi Works on Flask: inventory, audit and plan

Kaapi Works is a fictional coffee roastery made up for this example.
The request was: "Audit this Flask site's design, then redesign it: keep the content, routes and the order form".
The owner said "go ahead" to the plan below, so it was built without waiting.

## 1. Inventory

- **Stack:** Python with Flask 3 (`requirements.txt` names `flask`), Jinja2 templates in `templates/`, files in `static/`.
  Run it with `flask --app app run` (http://127.0.0.1:5000).
- **Routes** (in `app.py`):
  - `GET /`: the home page (`templates/index.html`).
  - `GET /menu`: the coffees page (`templates/menu.html`).
  - `POST /api/order`: the order form posts here, and the home page is shown again with a thank-you line.
- **Templates:**
  - `base.html` holds the `<head>`, the header and the footer as `{% block head %}`, `{% block header %}`, `{% block footer %}`, and `{% block content %}` for the page.
  - `partials/nav.html` is the navigation, pulled in with `{% include %}`.
  - `partials/coffee_grid.html` is the coffee list, a `{% for %}` loop over `coffees`, used by both pages.
  - `index.html` and `menu.html` `{% extends "base.html" %}`.
- **Data** (Python, in `app.py`): `COFFEES` (slug, name, emoji, description, weight, price, featured), `GRINDS`, and `HOURS` (roast days, shipping days, free-shipping limit, email).
  Kaapi Works sells online, so it has roast days and delivery times instead of opening hours.
- **Styling:** one plain CSS file, `static/css/styles.css` (733 lines), linked with `url_for('static', …)`.
  It has 10 CSS variables, and most of them are AI tells (`--gradient`, a purple `--primary`, a glow `--shadow`).
  There is no Sass, no Tailwind and no component library.
- **Fonts:** Inter in six weights, from a Google Fonts `<link>` in `base.html`.
- **Script:** `static/js/script.js`: the header changes colour on scroll, the phone menu opens, every block fades up on scroll, and the phone number is checked before the form is sent.
- **Pictures:** none.

### Protected contracts (they must survive)

- **The order form:** `action="/api/order"`, `method="POST"`, `id="orderForm"`, and the seven fields with these names, types and rules:
  `name` (text, required), `email` (email, required), `phone` (tel, required, checked as an Indian mobile number by the script, with the message "Please enter a valid 10-digit Indian mobile number."), `coffee` (select of the three coffee slugs, required, empty first option), `quantity` (number, 1 to 20, starts at 1, required), `grind` (select of `whole-bean`, `filter`, `espresso`, required, empty first option), `address` (textarea, required).
  The field ids (`name`, `email`, `phone`, `phoneError`, `coffee`, `quantity`, `grind`, `address`) stay, because the script and the labels use them.
- **Routes:** `/`, `/menu`, `/api/order`, and the thank-you line after an order.
- **Anchors** that may be linked from elsewhere: `#coffees`, `#order`, `#features`, `#testimonials`.
- **Nav labels people know:** "Our Coffees" and "Order".
- **Jinja logic:** the blocks, the includes, the `{% for %}` loops over `coffees` and `grinds`, the `{% if thanks %}` line, and the data in `app.py`.
- **SEO:** the page title and the meta description (to be made specific per page, not removed).
- No analytics, no tests, no legal copy, no integrations.

## 2. See it

- Screenshots: `dk shots http://127.0.0.1:5101 --pages /,/menu --out <scratchpad>/flask-shots/before`.
- `dk check before --existing`: **42 FAIL · 109 WARN** when the app is read as one site (with a `.designkaro/` folder at the app root, as `after/` has).
  Read exactly as it is, with no `.designkaro/` folder, the same app gives 41 FAIL · 101 WARN, because `dk check` then treats `templates/` as a separate site (see "Notes for DesignKaro" in the README).
- `dk shots` (browser checks): **7 FAIL · 3 WARN**.

## 3. Audit (most harmful first)

1. **Broken basics.**
   - With JavaScript off, the home page shows 17% of its text, and `/menu` shows 37% (R4): every block starts at `opacity: 0` until the fade-up script runs (`static/css/styles.css:661`, M4).
   - With reduced motion on, 68 blocks on the home page and 19 on `/menu` stay invisible (R5), and the blurred blobs float for ever with no reduced-motion rule (`styles.css:208` and `:228`, M3, M9).
   - Focus rings are removed on every button and field (`styles.css:100`, A1, A2), so a keyboard user cannot see where they are.
   - The seven form fields have placeholders but no labels (`templates/index.html:139` to `:172`, A6).
   - `/menu` throws a script error, because the script expects the order form on every page (`static/js/script.js:40`, R6).
   - The fake logo names are at 1.7:1 contrast, and the "Order Now" button is at 3.7:1 (R3).
   - The phone menu button is 25 × 19 px, and the footer's emoji links are 40 × 40 px (R7).
   - There is no `<main>`, and the body uses `overflow-x: hidden` (A8, L1).
2. **Invented proof.**
   "10,000+ Happy Customers", "4.9★ Average Rating", "50+ Cities Served", two five-star reviews from "Priya S." and "Rahul M.", the "Trusted by coffee lovers at" strip of five made-up names, the "Most Popular" badge on Monsoon Malabar (`featured: True` in the data), "Join thousands of coffee lovers", "We're on a mission to revolutionize…" and "We partner with the finest estates" (C2, C4).
3. **AI tells.**
   Indigo-to-purple gradients on the hero, stats, buttons and closing band (T2), gradient text in the logo, the headline, the eyebrows and the prices (T3, F9), glass cards (T5), glows (T4), blurred blobs (T6), 12 emoji used as icons (C3), five spaced-capital eyebrow labels (F8), Inter (F2), everything centred (L3), three icon cards (L4), the fade-up on everything, and a four-column footer of links to `#` (A9).
4. **Inconsistency.**
   47 colours written outside the variables (T1), six shadow recipes (L7), four accent colours (T7), and two labels for the same action ("Get Started →" and "Order Now", S3).
5. **Hierarchy and copy.**
   "Elevate Your Coffee Experience" says nothing about this roastery (C1).
   The real facts (roast days, delivery in 3–5 days, free shipping above ₹1,000, the prices) are buried in card text.
   Buttons say "Get Started" and "Learn More" (C5), and there are seven exclamation marks (C7).
   The copyright year is 2025 (C10), and both pages share one description.

**The three changes that would help most:** show everything without waiting for a script, with visible focus and labelled fields; take out every invented claim; and put the coffees, prices, roast days and the order form on the first screen.

## 4. The plan (Redesign)

**DesignKaro · design plan**
- **Look** · Vellum (parchment, umber ink, one ultramarine, Grenze Gotisch heads over Hanken Grotesk), because the roastery's real material is a trade's printed voice (estate name, weight, price, roast days, grind) and Vellum sets that without photographs: the price list as a ruled day book, the grinds as a printed choice. It was the first of three suggestions (Vellum, Night, Clay); Night needs dark photographs and Clay needs a counter people visit, and Kaapi Works has neither.
- **Motion** · still (the look's level): hover colours and the button's 1px press; nothing fades in, nothing moves on scroll.
- **Shape** · Catalogue (dealt), in its type-only form: it asks for six items and there are three coffees, so they are rows of one ruled price list, not a grid of cards. Counter hero (dealt). Masthead nav (dealt). Footer: Colophon, swapped from Sitemap, because Sitemap needs fifteen or more real pages and this site has two. First section after the hero: the roast-and-delivery facts, swapped from Rail, because a rail needs five or more items.
- **Pages** · Home (`/`) · Our coffees (`/menu`). The order still posts to `/api/order`.
- **Home** · masthead (the name over a double rule, "Our coffees" and "Roast days and delivery" beneath, "Order" at the right end) · hero: h1 "Coffee roasted in Chikmagalur, Karnataka", one line with the roast days, the three coffees as a price list, and the order form itself beside them (the action in its working form) · the facts as ruled rows: roast days, delivery, free shipping, email · footer colophon.
- **Our coffees** · the three coffees as a day-book table (name, tasting note, weight, price) with the grinds, one marked photo slot for the roaster at work, and a link back to the order form.
- **Signature** · the price list set like a roaster's printed ledger: ruled rows under a double rule, tabular prices, standing right next to the form that orders them.
- **Material** · real: three coffees with prices and weights, roast days, delivery time, the free-shipping limit, the email, the order form · missing: photographs of the roaster at work, the domain, whether the tasting notes are the owner's.
- **Not the default** · the default café site is cream paper, a serif and terracotta with three menu cards, or (as here) a purple gradient hero with icon cards. Here nothing is decoration: the first screen is the price list and the order form, the colour is one ultramarine on parchment, and the roast days are the one hard fact.
- **Light or dark** · light: people order beans in the daytime, often on a phone.

### Files that change (all in `after/`)

- `templates/base.html`: new `<head>` (the look's fonts, `tokens.css`, `base.css`, then `styles.css`, a description and title per page, share image, icons, canonical link), a skip link, `<main>`, and a short colophon footer instead of the four link columns. The blocks stay.
- `templates/partials/nav.html`: the masthead nav. Still pulled in with `{% include %}`.
- `templates/partials/coffee_grid.html`: the coffees as ruled rows instead of glass cards. Still the same `{% for %}` loop, used by both pages.
- `templates/index.html`: the counter hero with the order form (labels added, every field kept), the facts rows, and the thank-you line moved to the top of the page.
- `templates/menu.html`: the coffees page.
- `templates/404.html` and one `@app.errorhandler(404)` in `app.py`: a "not found" page in the site's look (launch layer). Nothing else in `app.py` changes.
- `static/css/tokens.css` and `static/css/base.css`: new, from `dk init --look vellum`.
- `static/css/styles.css`: rewritten on the look's token names (the old variables were 10 and mostly AI tells, so the look's names replace them).
- `static/js/script.js`: only the phone check is kept, unchanged in what it accepts and says; the scroll header, the phone menu and the fade-up code go with the parts they drove, and the script no longer breaks on a page without the form.
- `static/favicon.svg`, `static/apple-touch-icon.png`, `static/share.png`: new.

### Removed

Every invented claim listed in the audit (the stats band, the two reviews and the Testimonials section, the logo strip, the "Most Popular" badge, "Join thousands…", "mission to revolutionize…", "finest estates"), the gradient hero, blobs and closing band, every emoji, and the footer links and social icons that pointed to `#`.
The `featured` and `emoji` fields stay in `app.py` (the data is kept as it is); the templates simply stop showing them.

### Kept

Every real fact, the coffee names, tasting notes, weights and prices, the three routes, the form's action, method, ids, field names, types, options and rules, the phone check and its message, the thank-you line, the `#coffees`, `#order` and `#features` anchors (`#features` now marks the roast-and-delivery facts), and the "Our coffees" and "Order" nav labels.
`#testimonials` goes with the invented reviews; an old link to it opens the top of the home page.

### How it is checked

`dk check after --existing` and the strict `dk check after`, `dk shots` on both routes against the running app, the order form posted from a browser test before and after, and a fresh-eyes review of the after screenshots.

- **Riskiest change:** the order form moves into the hero and gets labels; a slip would break orders. Way back: `before/` is the complete old app, and the form is compared field by field before and after.
- **Way back for everything:** run `before/` again (`flask --app app run` inside it), or copy its `templates/` and `static/` over `after/`.

## 5. What the build and the review changed

The plan above is what was agreed. Building it and the fresh-eyes review (`references/review.md`, verdict **fix**) changed these parts:

- **The ultramarine band of delivery facts is gone.**
  The reviewer called a full-width band of big numbers a template move, and blue on something you cannot click weakens blue as the "do this" colour.
  At band size the gothic "F" of "Free" read as "IFree", and Grenze Gotisch has no ₹ sign, so "₹1,000" fell back to another face.
  The delivery time now sits in the hero line ("…send the beans across India in 3–5 days"), and the free-shipping limit sits under the price list, each said once.
  The "Delivery" nav link went with the band; the `#features` anchor now marks the hero line.
- **Under the price list:** "Shipping is free above ₹1,000; below that it costs ₹ —. Payment: —", where both dashes are marked slots (`data-slot`), because the owner has not said what shipping costs below ₹1,000 or how people pay.
- **The form shows a live total** (for example "3 × Monsoon Malabar: ₹1,440, shipping free.") from the prices already on the page; each coffee option carries its price as `data-price`. With JavaScript off the line stays empty.
- **The coffee choice comes first in the form** (coffee, quantity, grind, then name, email, phone, address), so it reads in the same order as the price list beside it, and the coffee select gets a full row so "Baba Budangiri Estate, ₹520" is not cut off. Every field name, type, id, option and rule is unchanged; only the order on screen changed.
- **On the coffees page each coffee has an "Order …" link** to `/?coffee=<slug>#order`, and the home page's coffee select starts on that coffee (`{% if request.args.get('coffee') == coffee.slug %} selected{% endif %}`). It works without JavaScript.
- **One filled button per screen:** "Order coffee" in the masthead is the quiet style on every page; "Place order" is the one filled button.
- **The phone field** lost its grey example ("98765 43210" looked filled in); the hint "10-digit mobile number" sits in the line under it, and the error replaces the hint in the same line.
- **Smaller fixes:** the table caption is kept for screen readers but hidden on screen; on phones the form's fields line up with the page edge; a standalone link got a 44 px tap target.

Not changed, on purpose:

- **One quantity box per coffee** (the reviewer's P1, so one order can mix coffees): it would change the form's field names, which the request protects. It is listed for the owner to decide.
- **The photo slot on `/menu`:** DesignKaro's floor says a missing picture is a marked slot, listed at hand-over. It stays until the owner sends a photo.
- **The tasting notes:** they came from the old page and may be the owner's own words ("legendary", "elegant", "perfect for any brewing method"). They are kept and flagged, not rewritten.
- **The blackletter look:** the reviewer found it more European craft-brewery than Karnataka estate. It was the tool's first suggestion and its photo-free sections fit this material; if the owner agrees with the reviewer, Clay is the next look to try.
