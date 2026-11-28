# Marquee hero

The first screen is one huge statement or one picture, and nothing else. Below it the page turns
into something different: a list of work, a programme, a grid, the text.

## Use it when

- **Kinds of site:** a director's or designer's portfolio, an event whose name and date are the
  message, an indie product with one clear voice, a creator, a launch, a "this is who we are" page.
- **Material it needs:** one line strong enough to fill a screen (the owner's own words), or one
  photograph or video strong enough to stand alone; then real content for below the fold.
- **Not for:** a product whose value needs explaining in seconds, a restaurant where people want
  the menu and the hours fast.

## Structure

1. **Header** · minimal: the wordmark and one action or the email.
2. **Hero** · the statement set at the largest size, filling the width of the container, or one
   full-bleed photograph or video. At its foot, small: the h1 saying who this is and where
   (`layout.md` § 3), the one fact, and the action.
3. **A clear break** · a change of paper or a thick rule; the hero does not continue.
4. **The real content, at once** · the work as an index or a grid, the programme as a table, the
   product shown, or the text. This is the page's second idea and its body.
5. **One supporting section** · who it is (a short paragraph and a photo slot), or the practical
   facts.
6. **Footer** · the name again, large, or one closing line.

Four to six sections in all. The page is the hero plus one strong body.

## Hero, nav and footer

- **Hero:** Statement (display type at `--step-6` or larger, 2 or 3 lines), Picture full-bleed,
  Video, or Date (for an event: the date and the place as the statement).
- **Nav:** Minimal, Edge, or Slab for a poster look (Signal, Reel).
- **Footer:** Mast (the name set very large), Statement or Colophon.

## Rhythm and spacing

- The hero is the full screen under the header (`min-height: 100svh` minus the header), the
  statement's lowest line within 160px of the fold so the sentence and the action stay visible.
- After the break, the page runs at normal size: `--section` gaps, the container, the measure.
  The contrast between the two scales is the design.
- Uppercase display wraps with `line-height` 1 or more; lowercase may go tighter.

## On phones

- The statement drops to the phone's largest step; check that the longest word fits at 360px.
  Break lines by hand with a `<br>` only where the sentence naturally pauses.
- A full-bleed photograph gets a portrait crop; the words move under it.
- The fold is the whole first screen on a phone too: the action must still be visible.

## AI tells it risks

- **An empty gradient behind a big slogan** → plain paper, or a real photograph.
- **A vague slogan** ("Design for what comes next") → a line only this business could say.
- **A "scroll" arrow bouncing at the bottom** → the cut-off first row of the next section says it.
- **Typewriter or scrambling headline** → the statement simply sits there.

## Skeleton

```html
<header class="site-header">
  <a class="wordmark" href="/">Mira Shah</a>
  <a href="mailto:studio@example.com" data-slot="the studio email">Email the studio</a>
</header>
<main id="main">
  <section class="marquee">
    <div class="container">
      <p class="marquee__line">Films about people who make things.</p>
      <h1>Mira Shah, film director in Mumbai</h1>
      <p><a href="#work">See the work</a></p>
    </div>
  </section>
  <section id="work" class="section surface">
    <div class="container"><h2>Work</h2><ol role="list" class="index">…title · client · year…</ol></div>
  </section>
  <section class="section container">…a short line about the studio · photo slot…</section>
</main>
<footer class="site-footer"><p class="mast container">Mira Shah</p>…links · legal…</footer>
```

```css
.marquee { min-height: calc(100svh - var(--header, 4.5rem)); display: grid; align-items: end; padding-block: var(--space-3xl); }
.marquee__line { font-family: var(--font-display); font-size: var(--step-6); line-height: 1; max-width: 18ch; }
.marquee h1 { font-size: var(--step-2); margin-top: var(--space-l); }
.mast { font-family: var(--font-display); font-size: var(--step-6); line-height: 1; }
```

*Origin: adapted from Hallmark (MIT, Copyright (c) 2026 Hallmark contributors), macrostructure 03 "Marquee Hero".*
