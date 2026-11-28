# Long document

The page reads like a well-set essay: continuous text, headings that grow out of it, pictures and
tables inside the reading column. No marketing structure at all.

## Use it when

- **Kinds of site:** writers and researchers, founders explaining why the business exists, a
  bakery or a farm telling how the work is done, consultants whose thinking is the product,
  developer tools whose README is the pitch, a case study, a mission page.
- **Material it needs:** real text from the owner, 600 words or more, with something to say. A
  few photographs or one table help but are optional.
- **Not for:** a shop, a ticket sale, anything where the visitor came to act fast. Here the action
  hides inside a sentence.

## Structure

1. **Header** · the name and two or three links; nothing loud.
2. **Hero** · the h1 (what the business is and where, `layout.md` § 3) and the first lines of the
   text in one column, slightly larger than body.
   The one action is a link inside the first paragraph.
3. **The text** · paragraphs at the reading measure. Section heads are short, sit close to the text
   below them and can run into the paragraph as a bold lead-in.
4. **Inside the column, where the text needs them** · one table (prices, a timeline, a comparison),
   one ruled list, one or two photographs at the column width with captions, one pull quote if the
   owner wrote one.
5. **The end** · the last paragraph carries the action again as a link, then a short note on who
   wrote it and when.

A short contents list (an index of the headings) after the hero helps when the text is longer
than 1,500 words.

## Hero, nav and footer

- **Hero:** Column (one narrow column of the opening lines) or Statement (a large title across 8
  columns, the first paragraph under it).
- **Nav:** Masthead for a publication or a strong name, Minimal for one page, Edge otherwise.
- **Footer:** Colophon (one line under a rule), Sign-off (name, place, date) or Statement.

## Rhythm and spacing

- One column at `--measure`, `--leading-body` or a touch more, never centred text.
- Section heads `--step-2` or `--step-3`, with `--space-2xl` above and `--space-s` below, so each
  belongs to what follows.
- The gap is the divider: no rules between sections, at most one centred ornament.
- Figures and tables may widen to 8 of 12 columns; text never does.

## On phones

- The column is already phone-shaped: keep body at 16px or more and the side gutter at
  `--gutter`.
- Tables scroll inside their own box or stack into rows.
- A long text gets a "back to contents" link after each major section, not a floating button.

## AI tells it risks

- **Headline about the reader's dreams** ("Your journey starts here") → the title says the subject.
- **A wall of grey text** → real headings every 3 to 5 paragraphs, one table or figure, lead-ins.
- **Inventing the story** → the owner's words only; a missing passage is a slot, not filler.
- **Fade-up on every paragraph** → nothing moves. The page is simply there.

## Skeleton

```html
<header class="site-header">…wordmark · About · Writing</header>
<main id="main" class="container">
  <article class="doc">
    <h1>A family bakery in Kothrud, Pune, and how we bake</h1>
    <p class="lede">Saturday, 6:14 a.m. The dough went in at midnight. <a href="/visit">Come by before nine</a> for the first loaves.</p>
    <nav aria-label="On this page"><ol>…the headings…</ol></nav>
    <h2>The starter</h2>
    <p>…</p>
    <figure><div data-slot="Photo of the starter jar, 3:2" style="aspect-ratio: 3 / 2"></div>
      <figcaption>The starter, fed twice a day</figcaption></figure>
    <table><caption>What we bake, by day</caption>…</table>
    <p>… <a href="/visit">Find us on Lane 4</a>.</p>
  </article>
</main>
<footer class="site-footer container"><p>Written by … · Pune · March 2026</p></footer>
```

```css
.doc { max-width: var(--measure); margin-inline: auto; padding-block: var(--section); }
.doc .lede { font-size: var(--step-1); }
.doc h2 { font-size: var(--step-2); margin-block: var(--space-2xl) var(--space-s); }
.doc p + p { margin-top: var(--space-m); }
.doc figure, .doc table { margin-block: var(--space-xl); }
```

*Origin: adapted from Hallmark (MIT, Copyright (c) 2026 Hallmark contributors), macrostructure 02 "Long Document".*
