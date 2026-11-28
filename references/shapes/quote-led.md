# Quote-led

The hero is a real quote with the person's full name and role. The headline is someone else's
voice, and the page is built on what the people who use the business say.

## Use it when

- **Kinds of site:** a services firm with strong client voices, an agency's case-study page, a
  musician or film with press quotes, a school or clinic with a parent's or patient's words, a
  product with named customers.
- **Material it needs:** a real quote, word for word, with the person's full name and role (and
  company), and permission to use it. Two or three more for the body help. `dk deal` only gives this
  shape for kinds that list it, and prints what it needs.
- **Not for:** a brief without real quotes. Never write one, never paraphrase one, never shorten one
  so its meaning changes.

## Structure

1. **Header** · Edge or Minimal.
2. **Hero** · the quote set large in the display face, the name and role under it in body type; then,
   smaller, the h1 naming the business and the city (`layout.md` § 3) and the one action as a link
   ("Read how we worked together").
3. **What the business is** · one plain sentence and a ruled list of what it does.
4. **The story behind the quote** · the case: what was asked, what was done, what changed, with one
   picture or screen. A split, the picture keeping one side.
5. **More voices** · two or three further quotes as rows (quote, name, role), never a carousel.
6. **The action** · with the details first.
7. **Footer** · Statement or Colophon.

## Hero, nav and footer

- **Hero:** Statement, with the quote as the statement. The person's photograph beside the
  attribution only if it is real and they agreed.
- **Nav:** Edge or Minimal.
- **Footer:** Statement or Colophon.

## Rhythm and spacing

- The hero quote at `--step-4` (long quotes) to `--step-5` (short ones), across 8 to 10 columns,
  `<blockquote>` with a `<figcaption>`.
- Further quotes at `--step-1`, set as rows with a hairline between them.
- The page between quotes is plain and factual, so the quotes stand out.

## On phones

- The hero quote drops a step or two; keep it under about 30 words or set it at body size plus one.
- The attribution stays directly under the quote, never pushed to a second screen.
- The case split stacks: text, then the picture.

## AI tells it risks

- **Invented testimonials from "Sarah K."** → full names and roles as the person gave them, or the
  shape does not ship.
- **Five-star rows and avatar circles** → no stars, no stock faces; the words carry it.
- **A carousel of quotes** → two or three rows, all visible.
- **Quote marks as giant decorative glyphs** → plain quotation marks in the text, or one small mark.

## Skeleton

```html
<main id="main">
  <section class="hero container quote-hero">
    <figure>
      <blockquote><p data-slot="the client's quote, word for word">…</p></blockquote>
      <figcaption><span data-slot="full name">…</span>, <span data-slot="role and company">…</span></figcaption>
    </figure>
    <h1>Company lawyers in Bengaluru</h1>
    <a href="#case">Read how we worked together</a>
  </section>
  <section class="section container">
    <h2>What we do</h2>
    <ul role="list" class="list">…service · one line…</ul>
  </section>
  <section id="case" class="section container split">…the case · one picture…</section>
  <section class="section container">
    <h2>In their words</h2>
    <figure class="quote-row">…quote · name · role…</figure>
  </section>
</main>
```

```css
.quote-hero { padding-block: var(--section); }
.quote-hero blockquote p { font-family: var(--font-display); font-size: var(--step-4); max-width: 28ch; line-height: var(--leading-display); }
.quote-hero figcaption { margin-top: var(--space-l); font-size: var(--step-0); color: var(--text-2); }
.quote-row { border-top: var(--rule) solid var(--line); padding-block: var(--space-xl); }
```

*Origin: adapted from Hallmark (MIT, Copyright (c) 2026 Hallmark contributors), macrostructure 09 "Quote-Led".*
