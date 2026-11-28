# Redesign on Flask: Kaapi Works (DesignKaro example)

**Kaapi Works is fictional.** It is an invented coffee roastery in Chikmagalur, Karnataka, made up to show DesignKaro on a site that is not plain HTML.
Its facts (three coffees and their prices, roast days, delivery time, free shipping above ₹1,000, the email and the order form) are treated as the owner's; everything else on the old page counts as invented.

This is the same page as [`../redesign/`](../redesign/), ported to a small Python app with Flask and Jinja templates, then redesigned with DesignKaro the way a user would get it.

- `before/`: the app as an AI builder made it. It looks exactly like `../redesign/before/`, only served by Flask.
- `after/`: the redesign. Design records: `after/.designkaro/brief.md` and `after/.designkaro/system.md`.
- `PLAN.md`: the inventory, the audit, the plan the owner said yes to, and what the review changed.

Each folder is a complete app with its own `app.py`, `templates/`, `static/` and `requirements.txt`.

## Run it

You need Python 3.9 or newer. Inside `before/` or `after/`:

```sh
python3 -m venv .venv
. .venv/bin/activate          # on Windows: .venv\Scripts\activate
pip install flask             # or: pip install -r requirements.txt
flask --app app run           # then open http://127.0.0.1:5000
```

To run both at once, give one of them another port: `flask --app app run --port 5001`.
The pages are `/` (home) and `/menu` (the coffees).
The order form posts to `/api/order`, and the app shows the home page again with a thank-you line (it does not save or send the order).

## How the app is built

- `app.py`: the routes (`/`, `/menu`, `POST /api/order`) and the data as Python lists and dicts: `COFFEES`, `GRINDS`, `HOURS` (Kaapi Works sells online, so it has roast days and delivery times instead of opening hours). The after app adds one `@app.errorhandler(404)` for a "not found" page.
- `templates/base.html`: the layout, with `{% block head %}`, `{% block header %}`, `{% block content %}` and `{% block footer %}`.
- `templates/partials/nav.html`: the navigation, pulled in with `{% include %}`.
- `templates/partials/coffee_grid.html`: the coffee list, a `{% for %}` loop used by both pages.
- `templates/index.html` and `templates/menu.html`: the pages, each `{% extends "base.html" %}`.
- `static/css/`, `static/js/`: the styles and the script, linked with `url_for('static', …)`. The after app adds `tokens.css` and `base.css` (from `dk init --look vellum`), icons and a share picture.

## The request

> Audit this Flask site's design, then redesign it: keep the content, routes and the order form.

## Results

| | `dk check --existing` | `dk check` (strict) | `dk shots` (browser checks) |
|---|---|---|---|
| before | 42 FAIL · 110 WARN | 89 FAIL · 63 WARN | 7 FAIL · 3 WARN |
| after | 0 FAIL · 0 WARN | 0 FAIL · 0 WARN | 0 FAIL · 0 WARN |

These are the counts with DesignKaro 1.1.0, after the fixes this test led to (below): an app folder with
`templates/` beside `static/` is now read as one site, and A10 now judges the base template's `<head>`.

**The order form was tested in a browser** against both running apps:

- Same `action="/api/order"`, `method="POST"`, encoding, form id, and the same seven fields with the same names, ids, types, rules and options.
- A bad phone number is stopped with the same message, "Please enter a valid 10-digit Indian mobile number."
- A good order posts the same fields and values and shows the thank-you line.
- With JavaScript off, both apps post the order and show the thank-you page (the server itself never checked the phone number, before or after).

What changed is listed in `PLAN.md`; in short: Vellum look (parchment, umber ink, one ultramarine, Grenze Gotisch and Hanken Grotesk), the price list and the order form together on the first screen, labels on every field, a live order total, every invented claim removed, and nothing hidden waiting for a script.

## Screenshots

Screenshots are not kept in the repository. Make them again with both apps running (before on port 5001, after on 5002, for example):

```sh
node scripts/dk.mjs shots http://127.0.0.1:5001 --pages /,/menu --out <somewhere>/before
node scripts/dk.mjs shots http://127.0.0.1:5002 --pages /,/menu --out <somewhere>/after
```

## Still needed from the owner

`node scripts/dk.mjs slots examples/flask-redesign/after` lists the marked slots:

- the shipping charge for orders under ₹1,000;
- how customers pay (UPI, card, bank transfer, cash on delivery);
- a photo of the roaster at work, or beans on the cooling tray, for `/menu`.

Also:

- the domain (the canonical links and the share picture use whatever address the app is served from);
- the tasting notes came from the old page and may be the builder's words: check they are yours;
- whether one order should hold several coffees (that would need new form fields, so it was left alone);
- real addresses for Instagram or other pages, if they exist, to add back to the footer.

## Notes for DesignKaro (what did not fit Flask)

This test's findings, kept as they were written. The first three, the share-image advice and the screenshot
folder names are fixed in DesignKaro 1.1.0; the rest went into its guides.

- `dk check` treats `templates/` as its own site, because `templates/index.html` looks like a site root, while the CSS in `static/` sits in another group. The template group then has no stylesheet, so checks that need both stay silent: on the before app, A1 (no focus ring anywhere), F3, F8 (five eyebrow labels) and F9 went missing. Creating `.designkaro/` at the app root joins them into one site.
- A10 (description, share picture, favicon) cannot fire on a site built from a layout: the `<head>` is in `base.html`, which has no `<h1>`, and the `<h1>` is in the page template, which has no `<head>`.
- `dk init --out static/css` prints `<link href="css/tokens.css">` lines for "every page in `static/`"; Flask needs `{{ url_for('static', filename='css/tokens.css') }}` in `templates/base.html`.
