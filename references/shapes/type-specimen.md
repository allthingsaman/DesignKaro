# Type specimen

The typeface is the design. The page sets it at many sizes, in its weights, its languages and its
features, so a visitor sees what it does before reading a word about it.

## Use it when

- **Kinds of site:** a type foundry, a single typeface's page, a design system whose own face is
  the difference, a lettering artist, a publisher with a custom face.
- **Material it needs:** the typeface itself, with web font files the owner may use on the site,
  and its facts (weights, styles, scripts, features, licences, prices). `dk deal` only gives this
  shape for kinds that list it. An off-the-shelf face is not a reason for this shape.
- **Not for:** anything whose product is not a typeface. This shape also absorbs Hallmark's
  "Specimen" page (large serif, marginal notes, hairlines), which DesignKaro does not deal on its
  own: that mood is a look's job (Monograph, Ivory), not a page structure.

## Structure

1. **Header** · Minimal or Edge: the foundry's name, Typefaces, Licences, and "Buy" as the action.
2. **Hero** · the face's name set in the face at display size, filling the width, with one line of
   facts ("Eight weights, three optical sizes, Latin and Devanagari") and the action.
3. **The specimens** · each a `<figure>` with a caption beneath (size, weight, feature): a display
   line, a paragraph at text size, the italic, the scripts it covers (Hindi in Devanagari with
   `lang="hi"`), figures and OpenType features (old-style numerals, ligatures).
4. **Try it** · a switcher between weights or sizes, or an editable sample line (`contenteditable`
   with a label), so visitors set their own words. Every state real; the first works without
   script.
5. **The family** · a table: style, weight, formats, price per licence.
6. **Notes in the margin** · on wide screens, captions and the designer's notes can sit in a narrow
   column beside the specimens (the useful part of the Specimen layout).
7. **Footer** · Colophon: who designed it, when, the licence.

## Hero, nav and footer

- **Hero:** Statement, where the statement is the typeface itself.
- **Nav:** Minimal, Edge or Masthead.
- **Footer:** Colophon or Statement.

## Rhythm and spacing

- Hairline rules between specimens; captions below each, never labels above.
- Alternate huge and small: a display line at `--step-6`, then a paragraph at body size, then a
  table. The contrast of scale is the page.
- Two families at most still applies: the specimen face plus the site's interface face.

## On phones

- Display specimens drop to fit 360px without breaking a word; one word per line is fine.
- The family table scrolls in its box; the try-it field stays full width.
- Captions stay under each specimen.

## AI tells it risks

- **The specimen set in a different, default face** → every sample in the face being sold.
- **"The quick brown fox" everywhere** → real words from the face's intended use (a menu, a
  headline, a Hindi line).
- **Spaced-capital labels over each sample** → a caption beneath it.
- **Animated letters morphing between weights** → a switcher the visitor controls.

## Skeleton

```html
<main id="main">
  <section class="hero container specimen-hero">
    <h1 class="in-face">Kaveri Display</h1>
    <p>A display typeface for Hindi and English: eight weights, three optical sizes.</p>
    <a class="btn" href="/buy/kaveri">Buy the family</a>
  </section>
  <figure class="specimen container">
    <p class="in-face" style="font-size: var(--step-6)">Monsoon reading list</p>
    <figcaption>Display 96 px · Regular</figcaption>
  </figure>
  <figure class="specimen container">
    <p class="in-face" lang="hi">नदी किसकी है</p>
    <figcaption>Devanagari · Medium</figcaption>
  </figure>
  <section class="section container"><h2>The family</h2><table>…style · weight · formats · price…</table></section>
</main>
```

```css
.in-face { font-family: var(--font-display); line-height: 1.05; }
.specimen { border-top: var(--rule) solid var(--line); padding-block: var(--space-2xl); }
.specimen figcaption { margin-top: var(--space-s); }
```

*Origin: adapted from Hallmark (MIT, Copyright (c) 2026 Hallmark contributors), macrostructures 17 "Type Specimen" and 10 "Specimen".*
