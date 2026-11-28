---
look: monograph
motion: still
stack: html
tokens: css/tokens.css
---
# Design system: Meera Iyer

## Look
Monograph: book paper, warm ink, petrol-ink links, Literata for reading and headings, Libre Franklin
for the interface (navigation, buttons, labels, dates), soft corners (4, 6 and 8px) and one pale
blotting-paper band.
Changes from the look: none to its tokens. The low-water strip (the site's signature) is the look's
blotting band (`--band`) with its surface line and gauge ticks in `--accent`, so the old added
`--water` and `--water-line` colours are gone. The look's `--measure` (31em) sets about 60 to 66
characters a line in Literata (measured in the browser), so the old 48ch change is gone too. Dark
version on, following the reader's device; no toggle. Reveal rules removed from base.css (still site).

## Type
- Headings: Literata 500 (the look's display weight), optical size automatic, so large heads take
  the finer display cut. The h1 is the one display size on a page: home --step-6 from 40rem (--step-4
  on phones: Literata is wider than the old face, and --step-5 ran the headline to five lines at
  390px), article --step-5. Section heads h2 at --step-3 or --step-4 (the feature title, --step-3 on
  phones so it stays under the h1; the letter's name in Literata italic 400); index titles at --step-2; years are h3
  in the interface face.
- Text: Literata 400 at --step-0 (19px), line height 1.65, measure --measure (31em, about 60 to 66
  characters). Article text the same, one column, notes in the margin from 64rem.
- Figures: old-style in running text (`oldstyle-nums` on body), lining in the nav, dates, the byline
  block, the form and the footer.
- Fonts load from one Google link: Literata roman as one variable file for 400 to 600 (a range, so
  `dk check` F6 counts it once), Literata italic 400, Libre Franklin 500 and 600.
- Publication names in italics (Mint Lounge, Scroll, The Caravan, Mongabay India), as in print.
- Interface text (nav, buttons, field labels, outlet and date in the index, footer): Libre Franklin
  500, --step--1, sentence case, never spaced capitals.
- Dates and years: tabular figures.

## Colour
- Page: --bg everywhere. One band a page: the low-water strip on --band (the look's blotting paper,
  a pale petrol grey; a raised warm paper step in the dark version). Slots sit on --bg-2.
- Petrol (--accent): links on hover, the two read-on links ("Read the opening of the piece", "All six
  pieces"), the "read it here" marker, note numbers, the strip's surface line and ticks, and the one
  accent button, "Subscribe". Never a large fill.
- Links in text: underlined in --text, --accent on hover.
- Hairlines only where a book has them: between index rows and above each year, above the byline,
  beside a margin note, above the footer. None under the header or between sections.
- Index titles with no web address yet are plain text, not links (see Components).

## Layout
- Container 70rem; gutter fluid 16 to 48px. Home is one column of sections on a 12-column grid:
  margin column (years, labels) 3 columns, content 9.
- Header: wordmark "Meera Iyer" left; "Writing", "About" and the "Subscribe" button right. Not sticky,
  no rule under it.
  On phones the links stay visible (only three) on a second row under the wordmark; no menu button.
- Footer: name, line, email; the links in a row; © line with the demo note. Two columns.

## Components
- Low-water strip (signature): a full-width blotting-paper band (--band) whose top edge is a petrol
  hairline with gauge ticks, like the painted level marks on a reservoir wall. It holds the Low Water sign-up: the name,
  one line of facts, one email field and "Subscribe". Used once per page (home: under the hero; article:
  after the text).
- Index of writing: rows grouped by year (the year in the margin column), title in Literata, outlet
  and month in Libre Franklin on the right, hairline rules between rows. A piece published on this
  site is a link with "Read it here"; a piece whose address is missing is an `<a>` without href
  marked `data-slot="web address of …"` and styled as plain text.
- Article notes: a numbered reference (link to the note); the note is an `<aside>` right after its
  paragraph, set in the right margin (columns 10 to 12) from 64rem and under the paragraph below that.
- Feature: the piece published on this site, title left (5 columns), standfirst and first paragraph
  right (7 columns), one text link to it.
- Index rows link as a whole (stretched link) when the piece is on this site.
- Slots: data-slot with what belongs there (portrait, the web address of each piece, the rest of the
  article). The portrait slot has the photograph corner (--radius-3, 8px), the article's slot the well
  corner (--radius-2, 6px). The form's missing `action` is marked with an HTML comment above the form (a data-slot
  would draw the form as an empty box).
- Form: one visible label, type=email, autocomplete=email; `action` left to fill (no fake success).

## Motion
Still: hover and focus colour changes only. No reveals, no scroll effects, no script.

## Voice
Plain, reported, first person only where she speaks to the reader (the letter). Short sentences. No
exclamation marks, no invented figures, no adjectives about her own work.

## Pages
- index.html: header · hero (her bio's first sentence, set big; outlets) · low-water strip · the
  Kaveri opening as the lead · writing index by year · about, email, portrait slot · footer
- who-owns-the-kaveri.html: header · title, standfirst · byline in the margin column, the opening
  (drop cap, one note) · slot for the rest · low-water strip · more writing (three rows) · footer

## Launch layer
Each page has its own description, og:title, og:description, og:image (with og:image:alt), og:type
(website for the home page, article for the article) and twitter:card. The share images are
`share.png` and `share-who-owns-the-kaveri.png` (1200 × 630, from `dk shots --share`); their address
is `https://[domain]/…` until the site has a domain. `favicon.svg` is an M drawn as lines on the
petrol accent (no web font needed). theme-color follows the page in light and dark.
