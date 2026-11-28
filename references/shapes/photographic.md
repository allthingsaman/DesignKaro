# Photographic

Big photographs lead every other screen; the words are short notes beside them. The page says
"look" before it says "read".

## Use it when

- **Kinds of site:** restaurants, cafés and bars; hotels and homestays; shops whose product is a
  feeling (fashion, ceramics, textiles); venues; photographers; events with real photos of past
  editions; clubs and studios with a room worth seeing.
- **Material it needs:** six or more strong photographs of the real place, food, product or work, in
  one light and one grade. One or two missing frames can be slots; a brief without photographs gets
  another shape.
- **Not for:** software, services with nothing to photograph, anything sold on facts and figures.

## Structure

1. **Header** · quiet, so the first photograph owns the screen.
2. **Hero** · one photograph; small on a calm part of it or on a plain plate at its foot: the h1
   (what and where, `layout.md` § 3), today's hours or the one fact people come for, and the action
   in its working form (the booking, the number to tap).
3. **The offer** · the menu, the rooms, the range or the programme set in type: a list with detail
   or a table. Never two photo sections in a row.
4. **Full-bleed picture** · the second photograph, captioned with a fact (what, where, when).
5. **What only this place has** · a short statement or a small gallery of 2 to 4 captioned frames.
6. **The practical part** · hours, address, booking or delivery as a facts block or a table.
7. **One last photograph** with the action beside it, or straight into the footer.

Photographs cover about a third to a half of the page below the hero. The sections between them
are type, lists and tables in the look's material.

## Hero, nav and footer

- **Hero:** Picture, in one of three forms (`layout.md` § 3): full-bleed with the words on a plate,
  ledge (a tall photo with the headline resting under its edge) or beside (photo on 7 or 8 columns).
  Video when the real footage is better than any still.
- **Nav:** Edge, Masthead, Three-part (only with four or more pages), Info strip (today's hours above
  the header) or Minimal.
- **Footer:** Facts for a place, Mast or Statement otherwise.

## Rhythm and spacing

- Photo sections run full width or 10 of 12 columns, at least 60% of the screen tall; text sections
  sit on the container with `--section` above and below.
- After each photograph a quieter, denser block: a list, a table, a short statement. Heavy, light,
  heavy, light; never photo, photo.
- Captions in `--step--1` and `--text-2`, set under the picture, never on it.

## On phones

- Each photograph gets its own portrait crop through `<picture>`; a landscape hero squeezed to 360px
  loses its subject.
- The hero plate moves under the photograph; the headline never sits on a busy part of the frame.
- Lists and tables keep full width; the facts block becomes one column with the phone number as a
  tap-to-call link.

## AI tells it risks

- **Stock photos standing in for the real ones** → the user's photographs or marked slots only.
- **White headline on a dark gradient scrim** → a plate, or text beside the photo, with contrast
  measured on the real pixels.
- **Every section a photo with a paragraph** → alternate with type-only sections.
- **Slow fade-ins on every picture** → none, or one reveal on the lead photograph (`motion.md`).

## Skeleton

```html
<header class="site-header">…wordmark · links · <a class="btn" href="/book">Book a table</a></header>
<main id="main">
  <section class="hero hero--plate">
    <picture>
      <source media="(max-width: 40rem)" srcset="counter-portrait.avif">
      <img src="counter.avif" alt="The counter at 8 am, loaves cooling" width="2400" height="1500" fetchpriority="high">
    </picture>
    <div class="plate container">
      <h1>Family bakery and café in Kothrud, Pune</h1>
      <p>Open today <span data-slot="today's opening hours">…</span> · <a href="#today">See today's bakes</a></p>
      <a class="btn" href="tel:" data-slot="the counter's phone number">Call the counter</a>
    </div>
  </section>
  <section class="section container"><h2>Today</h2><ul role="list" class="menu-list">…name · one line · price…</ul></section>
  <figure class="bleed"><div data-slot="Photo of the back room, 21:9" style="aspect-ratio: 21 / 9"></div>
    <figcaption class="container">The back room, seats 20</figcaption></figure>
  <section class="section container facts">…hours table · address · phone…</section>
</main>
<footer class="site-footer">…hours · address · phone · map link · legal…</footer>
```

```css
.hero--plate { display: grid; }
.hero--plate .plate { background: var(--bg); padding-block: var(--space-xl); margin-top: calc(var(--space-4xl) * -1); position: relative; }
.bleed > :first-child { width: 100%; }
```

*Origin: adapted from Hallmark (MIT, Copyright (c) 2026 Hallmark contributors), macrostructure 08 "Photographic".*
