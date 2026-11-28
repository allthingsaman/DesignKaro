# Layout

How a page is built so it reads as designed: a grid, a rhythm, one idea per screen, and sections with
something to look at. Sizes assume `tokens.css` from `dk init` (container, gutter, `--section`,
`--space-*`, `--step-*`). The page's overall structure (which sections, in what order, which hero, nav
and footer) is its **shape** (`shapes.md`; `dk deal` deals one); this file defines the parts the shapes
are built from.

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
visible without scrolling, and the hero shows the business's strongest real thing.

**The first screen holds one hard fact and, where it exists, the working action.** Whatever the posture:

- **The h1 names what the business is,** with the place or the buyer: "Bakery and café in Kothrud,
  Pune", "AC repair and service in Pune", "Log search for teams running their own servers". A
  statement, a quote or a greeting may be set larger than it (Marquee hero, Manifesto, Quote-led,
  Letter), but the h1 still says what this is, right beside it.
- **One fact the visitor came for** is on the screen: today's hours, a starting price, the date and the
  city, the next batch. Only facts the owner gave; otherwise a slot.
- **The action in its working form** where it has one: the booking date and party size, the menu
  itself, Add to cart with the options, the phone number to tap, the sign-up field, the install
  command. Not a decorative "Book now" that scrolls to it.

Choose a posture:

| Posture | Use when | Shape |
|---|---|---|
| **Picture** | they have one great photograph | three forms: **full-bleed** (edge to edge, headline and sentence on its calmest part or on a plain plate at its foot), **beside** (photo on 7 or 8 of 12 columns, text on the rest), **ledge** (a tall photo, the headline resting just under its bottom edge). Never text on a busy part of the photo |
| **Product** | the product can be shown | a real screenshot or the product built live, big; headline and action on the other side or above |
| **Statement** | words are the material (writer, consultant) | a large headline set across 8 to 10 columns, a short line, the action; no picture needed |
| **Column** | a letter, an essay, a first-person page | one narrow centred column: the title or greeting, then the first lines of the text a little larger than body; the action is a link in them |
| **Index** | the content is many things (portfolio, writing, menu, a map) | a short line, then the list, grid or map starts immediately (project list, latest pieces) |
| **Date** | an event | date and place as huge numerals and words; line-up starts on the first screen |
| **Video** | creators, venues, cinematic sites | the real video (poster first, muted, playsinline, a pause control), text beside or under |
| **Counter** | the visitor came to act (book, buy, subscribe, download, get tickets, call) | the action is the picture: the next free times, the product with its options and price, the sign-up field beside the latest issue, the store buttons beside a screen, the phone number to tap with the hours and the area served, set large beside a short headline |
| **Figure** | one real number is the case (Stat-led shape only) | the figure set huge with tabular numerals, the headline that says what it means beside it, its source beneath |

Picture and Video need real photographs or footage, Product needs the real product; a words-only brief
takes Statement, Column, Index, Date, Counter or Figure. Never: an empty gradient wash, a carousel, a
"scroll" cue, two equal buttons fighting for attention.

## 4. Section compositions

Pick from these by the content you have. Vary them down the page; never the same composition twice in
a row, except in a shape built on one (Split studio, Feature stack, Catalogue), where neighbours change
ratio instead. Each shape file names the compositions it is built from.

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
10. **Figures:** real numbers live inside the sentence they prove ("Delivered to 40 villages in 2025,
    by the audited report"), each with its unit and source. A strip of big figures over one-word labels
    is a generated-page tell even when the numbers are real. A row or table of figures only when the
    numbers are the content: a results table, a timetable, a price list.
11. **Product shot:** one real interface crop, big, with one or two callouts pointing at what matters.
12. **Facts block:** hours, address, phone, map link set as a clear block (restaurants, venues, clinics).
13. **FAQ:** `<details>` rows, the question as the summary.
14. **Action band:** the page's one main action on the `.band` surface, with one line of reassurance
    the owner gave ("Free cancellation up to 24 hours before"); no promise the brief does not make.
15. **Sticky split:** a heading or picture held on one side while a list scrolls on the other
    (`position: sticky`), for a real sequence. Counts as the site's scroll story (`motion.md`).
16. **Grid:** a true set of equal things (products, rooms, projects, videos), three to five across, each
    card one link: its picture (or the name set in type), name and one fact. Never icon cards.
17. **Rail:** a horizontal run of five or more items (dates, issues, products, episodes) past the
    container's edge, the next item cut by the edge; native scroll with snap points, keyboard reachable,
    never pinned.
18. **Switcher:** one area with two to five real states behind a segmented control: the menu by lunch
    and dinner, plans by month and year, the programme by day. The first state shows without script.
19. **Offer:** the thing for sale with what a buyer needs at that moment: its picture, the options, the
    price, the one button and a line on delivery or terms. On a shop it is often the hero.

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

The forms a header can take (each shape file says which suit it; `dk deal` picks one):

| Form | What it is | Suits |
|---|---|---|
| **Edge** | wordmark left; two to five links and the one action right | almost every site; the default |
| **Masthead** | the name set large and centred over a rule, the links in one line beneath | publications, writers, restaurants and shops with a strong name |
| **Three-part** | links left, the wordmark centred, the action right | hotels, fashion, fine dining; only with four or more real pages |
| **Minimal** | only the wordmark and the one action or the email | one-page sites, letters, manifestos, portfolios |
| **Info strip** | a thin line above the header with today's hours, the next date or the ticket deadline | places to book or visit, events |
| **Search-led** | wordmark, a visible search field, a few links | archives, shops, docs, platforms with thirty or more items |
| **Side rail** | a narrow fixed column on the left with the name and links; a top bar on phones | portfolios, indexes, component libraries |
| **Slab** | a heavy full-width bar in the band colour, the name in the display face | loud poster looks (Signal, Reel): events, creators, campaigns |

No floating pill navs of frosted glass: a header sits on the page.

## 6. Footer

Practical facts first (address, hours, email, phone), the main links once, then a line with legal links,
copyright with the real name, and photo credits. Two or three columns at most. For restaurants and
venues the footer often is the most useful block on the page: set it well.

The forms a footer can take:

| Form | What it is | Suits |
|---|---|---|
| **Facts** | hours, address, phone and the map link as the biggest thing; links once; the legal line | restaurants, venues, clinics, events: any place |
| **Mast** | the name set very large across the width, over the links and the legal line | portfolios, creators, brands with a strong name |
| **Statement** | one closing sentence set large with the action or the email; the links beneath | services, products, studios |
| **Colophon** | one line or a short paragraph under a rule: the name, credits, the year | documents, letters, manifestos, specimens |
| **Sign-off** | a letter's close: the sign-off, the name, the place and the date | the Letter and Long document shapes only |
| **Sitemap** | two to four grouped columns of links | sites with fifteen or more real pages (docs, platforms) |
| **Subscribe** | the sign-up field leads, the links beneath | newsletters and series with a real mailing list |

## 7. Phones (see `responsive.md`)

Design the phone layout on purpose, not as a squeezed desktop: one column, the hero picture cropped for
portrait (a separate crop via `<picture>`), headings a step smaller (the fluid scale does it), tables
that scroll sideways inside their own box or turn into stacked rows, tap targets 44px.
