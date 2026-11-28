# Catalogue

A grid of the things themselves, all the same size, each with its name, one fact, its price and a
link. The page is a visual index of what there is.

## Use it when

- **Kinds of site:** a shop or maker with a range (candles, sarees, ceramics, tea), a bakery's
  daily bakes, a font shop, a template store, a florist, a venue's rooms for hire, a menu where
  every dish is a choice.
- **Material it needs:** the real range: at least six items with names and one fact each, prices if
  they are sold. Photographs of each item make it shine (`material: photo`); without them each card
  is set in type (name, origin, one fact, price, a swatch where colour is the variant), never a row
  of empty frames.
- **Not for:** a brand with one hero product, a story-led business, a portfolio (use Portfolio grid).

## Structure

1. **Header** · wordmark, the shop's sections, the basket or the one action.
2. **Hero** · short: the h1 naming the business and the range ("Kothrud bakery: today's loaves"),
   one fact (today's hours, the delivery terms if given) and the grid starting on the first screen,
   or the lead item as an offer with its options and Add to cart.
3. **The grid** · three to five per row on desktop, equal cards: picture (or the name set large),
   name, one fact, price, the whole card one link (a quiet Add to cart on each card only for a shop
   that sells online). A filter row above it only past about 20 items.
4. **One item close** · an offer: the photo big, the options, the price, the button, delivery in one
   line. Shows what a detail page will feel like.
5. **How it is made or sourced** · a short list or two photographs, so the range has a maker.
6. **Delivery and returns** · plain facts in a ruled list.
7. **Footer** · Facts for a shop people visit, Statement or Sitemap otherwise.

## Hero, nav and footer

- **Hero:** Index (a short line, then the grid starts), Counter (the lead item as the offer), or
  Picture beside for a range with one defining photograph.
- **Nav:** Edge; Three-part or Masthead for a shop with a strong name; Search-led past about 30
  items.
- **Footer:** Facts, Statement, Sitemap or Mast.

## Rhythm and spacing

- Grid gap `var(--space-xl)` across, `var(--space-2xl)` down; image tracks `minmax(0, 1fr)`; every
  picture the same ratio (4:5 or 1:1).
- Hairline rules between rows of a type-only catalogue; no shadows, no borders on photo cards.
- One quiet section between dense grids: the offer, the making, the delivery facts.

## On phones

- Two cards across from 360px when they hold pictures, one across for type-only cards with long
  names.
- The filter row scrolls sideways in its own strip or folds into a "Filter" disclosure.
- The price stays on the card, under the name, never hidden for space.

## AI tells it risks

- **Cards with shadows, badges and "Sale!" ribbons** → flat cards, the price as a number, a badge
  only for a real state (sold out).
- **Placeholder products with invented prices** → the real range, or prices as slots.
- **A hover zoom on every card** → one quiet change: the name underlines.
- **A carousel instead of a grid** → the grid; a rail only for a short run of new arrivals.

## Skeleton

```html
<main id="main">
  <section class="container catalogue-head">
    <h1>Kothrud bakery: today's loaves</h1>
    <p>Counter open today <span data-slot="today's opening hours">…</span>.</p>
  </section>
  <section class="container" aria-label="The range">
    <ul role="list" class="catalogue">
      <li><a href="/loaves/sourdough" class="card">
        <div data-slot="Photo of the sourdough loaf, 4:5" style="aspect-ratio: 4 / 5"></div>
        <h2>Country sourdough</h2><p>48-hour rise</p><p class="price"><span data-slot="price of the loaf">₹ …</span></p>
      </a></li>
      …
    </ul>
  </section>
  <section class="section container offer">…photo · options · price · Add to order · delivery line…</section>
</main>
```

```css
.catalogue-head { padding-block: var(--space-3xl) var(--space-xl); }
.catalogue { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 15rem), 1fr)); gap: var(--space-2xl) var(--space-xl); }
.card { display: grid; gap: var(--space-2xs); text-decoration: none; }
.card h2 { font-size: var(--step-1); margin-top: var(--space-s); }
.price { font-variant-numeric: tabular-nums; }
```

*Origin: adapted from Hallmark (MIT, Copyright (c) 2026 Hallmark contributors), macrostructure 11 "Catalogue".*
