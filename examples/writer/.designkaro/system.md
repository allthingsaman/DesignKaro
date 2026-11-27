---
look: monograph
motion: still
stack: html
tokens: css/tokens.css
---
# Design system: Meera Iyer

## Look
Monograph: book paper, near-black ink, ink-blue signal, Newsreader for reading and headings, Libre
Franklin for the interface (navigation, buttons, labels, dates).
Changes from the look: two added colour tokens, `--water` and `--water-line` (the pale blue and the
surface line of the low-water strip, the site's signature), each with a dark version; `--measure` from
66ch to 48ch (in Newsreader 1ch is 0.55em but an average letter 0.39em, so 66ch set about 93
characters a line; 48ch sets about 68, measured in the browser). Dark version on, following the
reader's device; no toggle. Reveal rules removed from base.css (still site).

## Type
- Headings: Newsreader 400 (display) and 500 (section heads), optical size automatic. The h1 is the one
  display size on a page: home --step-6 from 40rem (--step-5 on phones, where --step-6 is 57px and
  breaks "Bengaluru"), article --step-5. Section heads h2 at --step-3 or --step-4 (the feature title,
  the letter's name); index titles at --step-2; years are h3 in the interface face.
- Text: Newsreader 400 at --step-0 (19px), line height 1.65, measure --measure (about 68 characters).
  Article text the same, one column, notes in the margin from 64rem.
- Publication names in italics (Mint Lounge, Scroll, The Caravan, Mongabay India), as in print.
- Interface text (nav, buttons, field labels, outlet and date in the index, footer): Libre Franklin
  500, --step--1, sentence case, never spaced capitals.
- Dates and years: tabular figures.

## Colour
- Page: --bg everywhere. No section backgrounds except the low-water strip (--water) and the slot.
- Links in text: underlined in --text, --accent on hover. The one accent button: "Subscribe".
- Index titles with no web address yet are plain text, not links (see Components).

## Layout
- Container 70rem; gutter fluid 16 to 48px. Home is one column of sections on a 12-column grid:
  margin column (years, labels) 3 columns, content 9.
- Header: wordmark "Meera Iyer" left; "Writing", "About" and the "Subscribe" button right. Not sticky.
  On phones the links stay visible (only three) on a second row under the wordmark; no menu button.
- Footer: name, line, email; the links in a row; © line with the demo note. Two columns.

## Components
- Low-water strip (signature): a full-width pale-blue band whose top edge is a hairline with gauge
  ticks, like the painted level marks on a reservoir wall. It holds the Low Water sign-up: the name,
  one line of facts, one email field and "Subscribe". Used once per page (home: under the hero; article:
  after the text).
- Index of writing: rows grouped by year (the year in the margin column), title in Newsreader, outlet
  and month in Libre Franklin on the right, hairline rules between rows. A piece published on this
  site is a link with "Read it here"; a piece whose address is missing is an `<a>` without href
  marked `data-slot="web address of …"` and styled as plain text.
- Article notes: a numbered reference (link to the note); the note is an `<aside>` right after its
  paragraph, set in the right margin (columns 10 to 12) from 64rem and under the paragraph below that.
- Feature: the piece published on this site, title left (5 columns), standfirst and first paragraph
  right (7 columns), one text link to it.
- Index rows link as a whole (stretched link) when the piece is on this site.
- Slots: data-slot with what belongs there (portrait, the web address of each piece, the rest of the
  article). The form's missing `action` is marked with an HTML comment above the form (a data-slot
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
