# Manifesto

Large plain claims, one per screen. The page tells the reader what the business or cause believes
before it asks for anything, and the one action is to join, sign, give or show up.

## Use it when

- **Kinds of site:** a campaign or cause, a nonprofit with a clear stand, a studio's beliefs page, a
  movement or community, an event with a point of view, a repositioning announcement.
- **Material it needs:** four to seven real claims the owner stands behind, in their words, each
  short enough to read across a room. Photographs only if the cause is physical (a river, housing,
  repair), and then at most one per screen.
- **Not for:** checkout, pricing, a product tour, a restaurant. A manifesto sells agreement.

## Structure

1. **Header** · Minimal or Slab: the name and the one action.
2. **Hero** · the first claim, set huge; under it the h1 saying who speaks and where (`layout.md`
   § 3) and the action.
3. **The claims** · each its own section: one sentence at `--step-4` or larger, then one or two
   short lines that ground it (a fact with a source, a place, a date). The paper changes between
   claims (`.surface`, `.band`), so the change of colour is the divider.
4. **Proof in the cause's own form** · what has been done: a ruled list of real actions with dates,
   or one full-bleed photograph of the real place.
5. **Who stands behind it** · names, or the organisation and its registration, briefly.
6. **The action, last** · join, sign, give, attend, as the page's final word.

Five to seven sections. Every section is a claim or the proof of one.

## Hero, nav and footer

- **Hero:** Statement (the first claim set huge), Picture full-bleed for a physical cause, or Date
  when the manifesto calls people to an event.
- **Nav:** Minimal, Slab for a poster look, or Edge.
- **Footer:** Statement (the call once more, with the action), Colophon or Mast.

## Rhythm and spacing

- One claim per screen at 1440 × 900: each claim section about 70 to 90% of the screen tall, the
  sentence on 8 to 10 columns.
- One weight and one colour for every claim; emphasis comes from a line break, never from a
  coloured or italic word.
- Changes of paper between sections instead of rules or cards; the band colour once, for the action.

## On phones

- Claims drop to the phone's largest step, left-aligned; check the longest word at 360px.
- Claim sections lose their tall minimum height; spacing stays generous (`--section`).
- The action button runs full width in the last section.

## AI tells it risks

- **Hedged, generic claims** ("We believe in a better future") → claims that commit and could be
  argued with ("Every river in this district will be swimmable by 2030").
- **One accented word in every headline** → one colour throughout; stress by line break.
- **Tilted text, glitch effects, marquees** → the claim set straight and still.
- **A claim with nothing behind it** → each claim grounded by a fact, a place or a date.

## Skeleton

```html
<header class="site-header">
  <a class="wordmark" href="/">Clean Mula</a>
  <a class="btn" href="/join">Join a clean-up</a>
</header>
<main id="main">
  <section class="claim">
    <div class="container">
      <p class="claim__text">The Mula was a river. It will be one again.</p>
      <h1>Clean Mula: river clean-ups in Pune</h1>
      <a class="btn" href="/join">Join a clean-up</a>
    </div>
  </section>
  <section class="claim surface">
    <div class="container">
      <p class="claim__text">Nobody is coming to clean it for us.</p>
      <p>We have met every Sunday since <span data-slot="the year the clean-ups started">…</span>.</p>
    </div>
  </section>
  <section class="claim band">…the next claim…</section>
  <section class="section container"><h2>What we have done</h2><ol role="list">…date · action…</ol></section>
</main>
```

```css
.claim { min-height: 80svh; display: grid; align-items: center; padding-block: var(--section); }
.claim__text { font-family: var(--font-display); font-size: var(--step-5); max-width: 20ch; line-height: var(--leading-display); }
.claim h1 { font-size: var(--step-1); margin-block: var(--space-l); }
.claim__text + p { margin-top: var(--space-l); }
@media (max-width: 40rem) { .claim { min-height: auto; } }
```

*Origin: adapted from Hallmark (MIT, Copyright (c) 2026 Hallmark contributors), macrostructure 07 "Manifesto".*
