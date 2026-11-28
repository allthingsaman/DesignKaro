# Redesign: Kaapi Works (DesignKaro example)

A fictional demo of DesignKaro's existing-website mode: Kaapi Works is an invented roastery, and `before/` was written to look like a typical AI-builder page.
The owner's facts (roast days, coffees, prices, shipping, email, the order form) are treated as real; everything else on the old page counts as invented.

- `before/`: the site as the AI builder made it (open `before/index.html`).
- `after/`: the redesign, in the same three files (open `after/index.html`). Design record: `after/.designkaro/system.md`.
- Screenshots: `.designkaro/shots/before/` and `.designkaro/shots/after/` (not committed; make them again with
  `node scripts/dk.mjs shots examples/redesign/before --out examples/redesign/.designkaro/shots/before`, and the same for `after`).

## The request

> This is my coffee roastery's website (examples/redesign/after). It looks too AI-generated. Redesign
> it so it looks like a real, classy small roastery. Keep all my content and make sure the order form
> still works exactly the same. Some of the stuff on there the AI made up, I don't actually have
> 10,000 customers or those reviews.

The owner's facts: Kaapi Works, a small coffee roastery in Chikmagalur, Karnataka, roasting on
Tuesdays and Fridays; Baba Budangiri Estate (washed arabica, 250 g ₹520), Monsoon Malabar (250 g ₹480),
House Blend (250 g ₹420); shipping across India in 3–5 days, free above ₹1,000; orders@kaapiworks.in;
an order form posting to `/api/order`.

## The audit (before), most harmful first

1. **Broken.** With JavaScript off the page showed 17% of its text, and with reduced motion 68 blocks
   stayed invisible: every block was hidden until a fade-up script ran. Focus rings were removed on
   every control, the seven form fields had placeholders but no labels, the phone menu button was
   white bars on a white header once you scrolled, the fake logo names were at 1.7:1 contrast, and a
   blurred blob animated for ever with no reduced-motion setting.
2. **Invented proof.** "10,000+ happy customers", "4.9★ average rating", "50+ cities served", two
   five-star reviews from "Priya S." and "Rahul M.", a "Trusted by coffee lovers at" strip of five
   made-up publications, a "Most Popular" badge, "Join thousands of coffee lovers", and "We partner
   with the finest estates".
3. **AI tells.** Indigo-to-purple gradients (hero, stats, buttons, CTA band), gradient text, glass
   cards, glows, blobs, 14 emoji used as icons, spaced-capital eyebrow labels, Inter, everything
   centred, three icon cards, fade-up on everything, a four-column footer of links to `#`.
4. **Inconsistency.** 47 colours written outside the tokens, 6 shadow recipes, 4 corner radii, 4
   accent colours.
5. **Hierarchy and copy.** "Elevate Your Coffee Experience" says nothing about this roastery; the real
   facts (roast days, delivery, free shipping, prices) were buried in card text; buttons said "Get
   Started" and "Learn More".

## The plan (Redesign)

- **Look:** Clay (bisque paper, a celadon glaze green, Caprasimo + Work Sans), set on the site's own token
  names in `styles.css`. Motion: quiet (hover colours only; nothing fades in).
- **Page:** wordmark and two links · the hero says what Kaapi Works is, with "Order coffee" and the
  roast days, delivery, shipping and email as a facts card · one photo slot · the three coffees set
  as a printed price list (the signature) · one glaze-green band with the shipping promise · the order
  form with visible labels · a footer with the facts.
- **Files:** `index.html`, `styles.css`, `script.js` (phone check kept as it was; the scroll header,
  menu button and fade-up code removed with the parts they drove).
- **Removed:** every invented claim above, the footer links and social icons that pointed to `#`.
- **Kept:** every real fact, the coffee names, tasting notes and prices, the form's fields, names,
  options, `action="/api/order"`, `method="POST"` and the phone check.

## Results

| | `dk check --existing` | `dk check` (strict) | `dk shots` |
|---|---|---|---|
| before | 39 FAIL · 89 WARN | 86 FAIL · 42 WARN | 3 FAIL · 1 WARN (R3, R4, R5 · R7) |
| after | 0 FAIL · 0 WARN | 0 FAIL · 0 WARN | 0 FAIL · 0 WARN |

The order form was checked in a browser against a test server: before and after have the same fields,
types, options, `action`, `method` and encoding; a bad phone number is stopped with the same message in
both; a good one posts the same body to `/api/order` in both.

## Still needed from the owner

- A wide photo of the roaster or fresh beans (the one slot; `dk slots examples/redesign/after`).
- Check the tasting notes: they came from the old page and may be the builder's words.
- Whether quantity means 250 g bags (the label now says so).
- Real addresses for Instagram or other pages, if they exist, to add back to the footer.
