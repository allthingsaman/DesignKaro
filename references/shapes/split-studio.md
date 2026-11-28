# Split studio

Every main block is a pair: the words on one side, the proof on the other. The proof keeps its side
all the way down the page, and the rows vary by weight, not by flipping sides.

## Use it when

- **Kinds of site:** a SaaS feature page, a developer tool pairing explanation with code, a studio or
  agency pairing each service with one project, a hotel pairing each room with its photograph, a
  clinic pairing each treatment with the room it happens in.
- **Material it needs:** for each claim a real picture or screen that proves it: four or more
  photographs or captures, all the same kind and grade.
- **Not for:** a story or a reading page, a photographic brand that needs one picture to dominate.
  Split halves the attention.

## Structure

1. **Header** · Edge, Three-part (with four or more pages) or Minimal.
2. **Hero** · the headline, sentence and action on one side (5 columns); the strongest picture or
   screen on the other (7 columns).
3. **The pairs** · three to five rows. Each: a heading, two or three lines and one fact or link on
   the text side; the proof on the same side as in the hero. The first row gives the proof the
   larger share (4 and 8); the rest split evenly (6 and 6).
4. **One full-width break** · a table of details, a short list, or a quote, so the page is not only
   pairs.
5. **The action** · with the details first.
6. **Footer** · Statement, Mast or Facts.

## Hero, nav and footer

- **Hero:** Picture beside (the photograph on 7 columns), Product (the screen on 7 columns) or
  Counter (the booking form or the number to tap set large on the text side).
- **Nav:** Edge, Three-part or Minimal.
- **Footer:** Statement, Mast, or Facts for a place.

## Rhythm and spacing

- One column gap for every pair (`--space-3xl`); text and proof centred on each other within about
  60px; neither side leaves more than a fifth of the row empty.
- Change the ratio between neighbouring pairs (4 and 8, then 6 and 6, then 5 and 7); keep the side.
- Proof pictures 440px tall or more, ratio 4:3 to 4:5, the same grade throughout.

## On phones

- Each pair stacks: text first, then the proof, at full width.
- The hero's proof can come first on a phone when it is the strongest thing (order it with CSS, not
  by duplicating it).
- Pictures keep their ratio and lose their minimum height.

## AI tells it risks

- **The zigzag: picture left, picture right, picture left** → the proof keeps one side; mirror once
  at most.
- **Every row the same height and ratio** → vary the weight; one lead row.
- **Stock photos or illustrations as proof** → real captures and photographs, or slots.
- **Fade-in from the left and right on every row** → the hero's two halves may appear once; the rows
  are simply there.

## Skeleton

```html
<main id="main">
  <section class="pair pair--lead hero container">
    <div class="pair__text">
      <h1>Six-room homestay in a Munnar tea garden</h1>
      <p>From <span data-slot="price per night">₹ …</span> a night, in a 1920s planter's bungalow.</p>
      <form class="dates" action="" data-slot="booking service for the dates form">…check-in · check-out · guests · <button class="btn">Check dates</button></form>
    </div>
    <div class="pair__proof" data-slot="Photo of the verandah at dawn, 4:5" style="aspect-ratio: 4 / 5"></div>
  </section>
  <section class="pair section container">
    <div class="pair__text"><h2>The garden room</h2><p>…</p><p><span data-slot="price per night">₹ …</span> a night</p></div>
    <div class="pair__proof" data-slot="Photo of the garden room, 4:3" style="aspect-ratio: 4 / 3"></div>
  </section>
  …
  <section class="section container"><h2>What every room has</h2><ul role="list">…</ul></section>
</main>
```

```css
.pair { display: grid; grid-template-columns: minmax(0, 6fr) minmax(0, 6fr); gap: var(--space-3xl); align-items: center; }
.pair--lead { grid-template-columns: minmax(0, 4fr) minmax(0, 8fr); padding-block: var(--space-3xl); }
@media (max-width: 60rem) { .pair, .pair--lead { grid-template-columns: 1fr; gap: var(--space-l); } }
```

*Origin: adapted from Hallmark (MIT, Copyright (c) 2026 Hallmark contributors), macrostructure 15 "Split Studio".*
