# Feature stack

A heading held on one side of the screen while real screens or photographs scroll past on the
other, section by section. The page sets the pace, like a film cut into chapters.

## Use it when

- **Kinds of site:** a product with three or four rich features, each worth several screens; a
  premium physical product (a bicycle, a watch, a kitchen) shown in detail; a hotel or retreat walked
  room by room; a case study told in stages.
- **Material it needs:** three to six real pictures or captures per section, for two to four
  sections. Fewer pictures than that: use Split studio.
- **Not for:** a still look (Ledger, Monograph, Linen: nothing on the page responds to scroll, and
  `dk deal` skips this shape for them); a phone-first audience with short visits; a brief with few
  pictures.

## Structure

1. **Header** · Edge or Minimal; sticky only if the page is long and the action matters on every
   screen.
2. **Hero** · the product or the place big, the headline and the action.
3. **The stacks** · two to four sections. Each: on the left, a sticky pane with the heading, two or
   three lines and (once the last picture is reached) a link; on the right, three to six captioned
   pictures scrolling past. With JavaScript off the link is simply there.
4. **The details** · a table of specs, sizes or prices, at full width.
5. **The action** · beside one last picture.
6. **Footer** · Statement, Mast or Sitemap.

## Hero, nav and footer

- **Hero:** Product, Picture beside, or Statement when the first stack begins on the first screen.
- **Nav:** Edge or Minimal.
- **Footer:** Statement, Mast, or Sitemap for a large site.

## Rhythm and spacing

- The sticky pane on 5 columns, the pictures on 7; the pane sticks at
  `top: calc(var(--header, 0px) + var(--space-2xl))` so it clears a sticky header.
- Pictures `--space-3xl` apart, each at least 360px tall, captions under them.
- A change of paper (`.surface`) between stacks, so the pane re-anchors visibly.
- This is the site's one scroll story (`motion.md`): no other scroll effects on the page.

## On phones

- Under 60rem the pane stops sticking and becomes the heading above its pictures, in normal flow.
- Pictures go full width with phone crops; keep three per section at most on phones.
- The action stays after each stack's last picture and in the header.

## AI tells it risks

- **A pinned section where only the camera moves** → the pictures change, the heading holds; real
  content in both.
- **Scroll hijacking libraries** → native scroll and `position: sticky`; no smooth-scroll takeover.
- **Floating device mock-ups in the right pane** → the real screens or photos, flat.
- **Five stacks** → two to four; the page should end before the visitor tires.

## Skeleton

```html
<main id="main">
  <section class="hero container">…h1 (what and where) · one hard fact · the working action · product picture…</section>
  <section class="stack section surface">
    <div class="container stack__grid">
      <div class="stack__pane">
        <h2>Built for the monsoon</h2>
        <p>Sealed bearings, mudguards that clear 50 mm tyres.</p>
        <a href="/specs#weather">See the weather specs</a>
      </div>
      <div class="stack__pictures">
        <figure><div data-slot="Photo of the sealed hub, close, 4:3" style="aspect-ratio: 4 / 3"></div>
          <figcaption>The sealed rear hub</figcaption></figure>
        …two to five more figures…
      </div>
    </div>
  </section>
  <section class="section container"><h2>Sizes and specs</h2><table>…</table></section>
</main>
```

```css
.stack__grid { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: var(--space-3xl); align-items: start; }
.stack__pane { position: sticky; top: calc(var(--header, 0px) + var(--space-2xl)); }
.stack__pictures { display: grid; gap: var(--space-3xl); }
@media (max-width: 60rem) { .stack__grid { grid-template-columns: 1fr; } .stack__pane { position: static; } }
```

*Origin: adapted from Hallmark (MIT, Copyright (c) 2026 Hallmark contributors), macrostructure 16 "Feature Stack".*
