# Layout

How a page is built so it reads as designed: a grid, a rhythm, one idea per screen, and sections with
something to look at. Sizes assume `tokens.css` from `dk init` (container, gutter, `--section`,
`--space-*`, `--step-*`).

## 1. The canvas

- **Container:** `.container` caps the content at the look's width (1120 to 1360px) and centres it. At
  1920px the margins grow; the measure and the grid do not.
- **Grid:** 12 columns on desktop, `gap: var(--space-xl)` (or `--gutter`), collapsing to 6 under 60rem
  and 1 under 40rem. Use `grid-template-columns: repeat(12, minmax(0, 1fr))` and place items by column
  span; image tracks always `minmax(0, 1fr)` so a picture never pushes the grid wider.
- **Measure:** text blocks 55 to 75 characters (`max-width: var(--measure)`), even inside wide columns.
- **Rhythm:** sections separated by `var(--section)` (64 to 144px, fluid). Mix it on purpose: a tight
  pair of related sections, then a big gap before a change of subject. A change of paper (`--bg-2`, a
  `.band`) also separates sections and needs less space.
- **Alignment:** pick a strong left edge and keep it. Most text left-aligned; centre only a single short
  statement or a closing action.

## 2. One idea per screen

At 1440 × 900, each screenful carries one idea at the right size: a picture, a statement, a list, a
table, a working control. Read only the headings and the hero: if they tell the story, the length is
right. Word budgets: hero headline 4 to 9 words, one supporting sentence of 12 to 25 words; section
heads 2 to 7 words; paragraphs two or three sentences; about 400 to 600 visible words on a home page.

## 3. The hero

The hero is the first screen. On 1280 × 800 the headline, the one sentence and the main action are all
visible without scrolling, and the hero shows the business's strongest real thing. Choose a posture:

| Posture | Use when | Shape |
|---|---|---|
| **Picture** | they have one great photograph | photo full width or 8 of 12 columns; headline beside or below it, never on a busy part of it |
| **Product** | the product can be shown | a real screenshot or the product built live, big; headline and action on the other side or above |
| **Statement** | words are the material (writer, consultant) | a large headline set across 8 to 10 columns, a short line, the action; no picture needed |
| **Index** | the work is many things (portfolio, writing, menu) | a short line, then the index starts immediately (project list, latest pieces) |
| **Date** | an event | date and place as huge numerals and words; line-up starts on the first screen |
| **Video** | creators, venues, cinematic sites | the real video (poster first, muted, playsinline, a pause control), text beside or under |

Never: an empty gradient wash, a carousel, a "scroll" cue, two equal buttons fighting for attention.

## 4. Section compositions

Pick from these by the content you have. Vary them down the page; never the same composition twice in
a row.

1. **Full-bleed picture** with a caption; text, if any, in the next block, not on the photo.
2. **Split:** text on 5 columns, a picture on 6 or 7, top-aligned. Flip sides once at most.
3. **Statement:** one sentence set at `--step-4` or larger across 8 to 10 columns.
4. **List with detail:** a ruled list (title · one line · a fact or price on the right). Replaces icon
   cards for services, features and menus.
5. **Table:** schedules, pricing, specs, comparisons, opening hours. Real `<table>` with a caption.
6. **Index:** projects or articles as rows (title, type, place, year), each a link.
7. **Gallery:** a true set (dishes, rooms, projects) of 2 to 6 pictures in varied sizes, each captioned.
8. **Steps:** a real sequence in 3 to 5 numbered steps, each with a short line; horizontal on desktop,
   vertical on phones. Only when order matters.
9. **Quote:** one real quote, set large, with full name and role. Never a carousel of five.
10. **Facts:** two to four real figures, each with its unit, a line of context and its source.
11. **Product shot:** one real interface crop, big, with one or two callouts pointing at what matters.
12. **Facts block:** hours, address, phone, map link set as a clear block (restaurants, venues, clinics).
13. **FAQ:** `<details>` rows, the question as the summary.
14. **Action band:** the page's one main action on the `.band` surface, with one line of reassurance
    ("Free cancellation up to 24 hours before").
15. **Sticky split:** a heading or picture held on one side while a list scrolls on the other
    (`position: sticky`), for a real sequence. Counts as the site's scroll story (`motion.md`).

Every section has mass: a picture 360px tall or more, a list or table of three or more rows, a control,
or a statement set big. A heading and a paragraph alone is not a section.

## 5. Navigation

- **Header:** wordmark left (the real logo, or the name set in the display face; the mono face for a
  command-line product), links right, one
  action button. 64 to 80px tall. Sticky only when the site is long and the action matters on every
  screen; a sticky header that hides on scroll down and shows on scroll up is allowed (`motion.md`).
- **Current page** marked with `aria-current="page"` and a quiet visual marker (weight or underline).
- **Phones:** a "Menu" button (text, or a plain icon with a label) opens a full-width panel; links large
  and easy to tap; the main action at the top of the panel; Esc and the button close it.
- **Skip link** first in the body when the nav has more than five links.

## 6. Footer

Practical facts first (address, hours, email, phone), the main links once, then a line with legal links,
copyright with the real name, and photo credits. Two or three columns at most. For restaurants and
venues the footer often is the most useful block on the page: set it well.

## 7. Phones (see `responsive.md`)

Design the phone layout on purpose, not as a squeezed desktop: one column, the hero picture cropped for
portrait (a separate crop via `<picture>`), headings a step smaller (the fluid scale does it), tables
that scroll sideways inside their own box or turn into stacked rows, tap targets 44px.
