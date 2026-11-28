# Portfolio grid

The work as a grid of project pictures, each a link to its case. A visitor sees a dozen projects in
one look; who made them and how to reach them come after.

## Use it when

- **Kinds of site:** architects, interior designers, photographers, illustrators, design and
  video studios, a creator's best videos as thumbnails, a UI designer with real screens.
- **Material it needs:** eight or more real projects, each with one strong picture (or screen) and
  its facts (name, client, place, year). Until a picture arrives, a project is set in type; one slot
  in the grid at most.
- **Not for:** a product or a shop. A small body of work (three projects) reads better as Index
  first or Photographic.

## Structure

1. **Header** · Side rail, Edge or Minimal: the name, Work, Studio, Contact.
2. **Hero** · the h1 naming the practice and the place ("Architects in Kochi: houses and schools
   across Kerala") and the grid starting on the first screen; or one project full-bleed, then the
   grid.
3. **The grid** · same-size cards, or a little size variation where one project leads. Each card:
   the picture, the name, one line of facts. The whole card is a link. A filter (by type or year)
   above it only past about 12 projects.
4. **One project opened** · the lead project as a short case: three pictures and four lines (brief,
   place, year, team, photo credit).
5. **The studio** · two or three short paragraphs, the people (real photos or none), clients only if
   real and named with permission.
6. **Contact** · the email set large, the address, the map link.
7. **Footer** · Statement, Colophon or Mast.

## Hero, nav and footer

- **Hero:** Index (a short line, then the grid) or Picture full-bleed (one project, then the grid).
- **Nav:** Side rail (the work fills the screen, the nav steps aside), Edge or Minimal.
- **Footer:** Statement (the email large), Colophon or Mast.

## Rhythm and spacing

- Two or three cards across on desktop; image tracks `minmax(0, 1fr)`; one ratio for all (3:2 or
  4:5), or two ratios used on purpose.
- Gaps `--space-xl` across and `--space-2xl` down; captions under each picture in `--step--1`.
- No rules or boxes inside the grid; the filter row is the only divider.

## On phones

- One card across under 40rem, two from about 600px; pictures keep their ratio.
- The side rail becomes a top bar with a Menu button.
- Filters scroll sideways in their own strip.

## AI tells it risks

- **Hover overlays with the title fading in over the photo** → the caption under the picture,
  always visible.
- **A masonry wall of random heights** → one or two ratios, aligned rows.
- **"Let's work together!" banners** → the email, set large, in the contact section and the header.
- **A client logo wall** → client names in the project facts, only with permission.

## Skeleton

```html
<header class="site-header site-header--rail">…wordmark · Work · Studio · <a href="mailto:hello@example.com" data-slot="studio email">Email</a></header>
<main id="main" class="container">
  <section class="grid-head"><h1>Architects in Kochi: houses and schools across Kerala</h1></section>
  <ul role="list" class="work">
    <li><a class="card" href="/work/thrissur-school">
      <div data-slot="Photo: Thrissur school courtyard, 3:2" style="aspect-ratio: 3 / 2"></div>
      <h2>Courtyard school</h2><p>Thrissur · 2023 · Education</p>
    </a></li>
    …
  </ul>
  <section class="section">…the lead project as a short case…</section>
  <section class="section contact"><a class="contact__email" href="mailto:hello@example.com" data-slot="studio email">hello@…</a></section>
</main>
```

```css
.grid-head { padding-block: var(--space-3xl) var(--space-xl); }
.work { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 22rem), 1fr)); gap: var(--space-2xl) var(--space-xl); }
.card { display: grid; gap: var(--space-2xs); text-decoration: none; }
.card h2 { font-size: var(--step-1); margin-top: var(--space-s); }
.contact__email { font-family: var(--font-display); font-size: var(--step-4); }
```

*Origin: adapted from Hallmark (MIT, Copyright (c) 2026 Hallmark contributors), macrostructure 18 "Portfolio Grid".*
