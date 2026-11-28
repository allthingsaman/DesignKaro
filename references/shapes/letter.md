# Letter

A short first-person note from the owner. It opens with a greeting, reads like something typed for
one person, and closes with a signature.

## Use it when

- **Kinds of site:** a personal site, a founder's announcement, a small homestay or a home baker, a
  freelancer, a donation appeal, a sabbatical or "we are closing / moving" page, a newsletter's
  welcome page.
- **Material it needs:** 200 to 600 words in the owner's own voice. Optionally one photograph (the
  owner, the place) and a signature scan.
- **Not for:** commerce, a menu, a programme, a team. A letter is intimate; a shop is functional.

## Structure

1. **Header** · Minimal: the name, maybe one link.
2. **Hero** · the greeting with what the writer does and where, as the h1 ("Hello, I'm Anya. I make
   wedding cakes in Baner, Pune."), in the display face at about twice body size, and the first
   paragraph right under it. The action is a link inside that
   paragraph.
3. **The letter** · four to eight short paragraphs at a narrow measure. No headings; a `* * *` or a
   larger gap where the subject changes.
4. **One structured block, if the letter needs it** · a short list (what I do, what we bake), a facts
   block (where to find us) or a short index (recent work). Set quietly inside the column.
5. **One photograph, if there is one** · at the column width, captioned.
6. **The sign-off** · "With thanks," the name, the place and the date; the action once more as a
   link.

## Hero, nav and footer

- **Hero:** Column (`layout.md` § 3): one narrow column; no picture in the first screen.
- **Nav:** Minimal, or Masthead when the name is the brand.
- **Footer:** Sign-off (it is the close) or a Colophon line under it.

## Rhythm and spacing

- The measure narrower than usual: about 50 characters (`max-width: 28em` to `32em`), centred as a
  column with the text left-aligned.
- Paragraph spacing only (`--space-m` to `--space-l`); no rules, no cards, no bands.
- The whole page fits in two to four screens. Brevity is the design.

## On phones

- The column fills the width between gutters; body stays at 17px or more.
- The greeting drops to about 1.5 times body size.
- The sign-off keeps its line breaks; the date stays.

## AI tells it risks

- **A letter that is really an ad** ("I'm passionate about delivering value") → write as the owner
  speaks; specifics, not adjectives.
- **A big button in the middle of the letter** → links inside sentences only.
- **Handwriting fonts for the whole text** → the look's body face; a signature scan at most.
- **Inventing the owner's story** → only what the owner said; gaps are slots, not filler.

## Skeleton

```html
<header class="site-header container"><a class="wordmark" href="/">Anya Rao</a></header>
<main id="main">
  <article class="letter container">
    <h1 class="greeting">Hello, I'm Anya. I make wedding cakes in Baner, Pune.</h1>
    <p>About six a month, from my own kitchen. <a href="mailto:anya@example.com" data-slot="Anya's email">Write to me</a> with your date.</p>
    <p>…</p>
    <p class="break" aria-hidden="true">* * *</p>
    <p>…</p>
    <ul class="quiet-list">…what I bake · what I don't…</ul>
    <footer class="sign-off">
      <p>With thanks,<br>Anya</p>
      <p><small>Baner, Pune · <time datetime="2026-03">March 2026</time></small></p>
    </footer>
  </article>
</main>
```

```css
.letter { max-width: 30em; padding-block: var(--section); }
.greeting { font-size: var(--step-3); margin-bottom: var(--space-l); }
.letter p + p { margin-top: var(--space-l); }
.break { text-align: center; color: var(--text-3); }
.sign-off { margin-top: var(--space-2xl); }
```

*Origin: adapted from Hallmark (MIT, Copyright (c) 2026 Hallmark contributors), macrostructure 12 "Letter".*
