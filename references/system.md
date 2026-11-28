# The design system file

A multi-page site stays one site only if every page follows the same decisions. DesignKaro writes those
decisions to `.designkaro/system.md` in the project, reads it before touching any page, and updates it
when a decision changes. `dk check` reads its `motion:` line; anyone (person or AI) adding a page later
reads it first.

## Template

```markdown
---
look: clay
motion: quiet
stack: html          # html | next | react | vue | svelte | angular | astro | django | flask | rails | laravel | wordpress | spring | dotnet | go | phoenix | shopify | other (stacks.md)
tokens: css/tokens.css
---
# Design system: Sunrise Bakery

## Look
Clay: warm paper, its signal colour and its two faces (see `dk looks show clay`).
Changes from the look: none.            <- or: accent changed to the shop sign's green, oklch(45% 0.08 150)
Not the default: the default café site would be cream, a serif and terracotta with three menu cards;
here the counter photo leads and the menu is typeset.
Light or dark: light, because regulars check the menu on their phones in the morning, outdoors.

## Type
- Headings: the look's display face at its weight. h1 only on the hero; section heads are h2 at --step-4.
- Text: the look's text face, --step-0 (17px), line length --measure (about 66 characters).
- Numbers in tables: tabular figures.
- Hindi and Marathi item names: Mukta, lang="hi"/"mr", same size as the English line.

## Colour
- Page: --bg. Alternate sections: --bg-2. One glaze-green band per page, for the main action.
- Links: underlined, --text; hover --accent.

## Layout
- Container 1180px; gutter fluid 16 to 48px; sections --section apart.
- Header: wordmark left, 4 links right, "Call us" as the one button. Sticky: no.
- Footer: address, hours, phone, map link, Instagram. No newsletter.

## Components
- Buttons: .btn (glaze green) for the one main action per screen; .btn--quiet otherwise.
- Menu card: two columns ≥ 48rem, dotted leaders between item and price.
- Photo: <figure> with a caption, ratio 4:5 or 3:2, radius --radius-2.
- Slots: data-slot with a description of what belongs there.

## Motion
Quiet: hover colour changes; one reveal (photos fade in once); no scroll effects.

## Voice
Warm, plain, local. Short sentences. Names the bakes. No exclamation marks.

## Pages
- index.html: hero (counter photo) · today's bakes · the two rooms · visit
- menu.html: the menu card · allergy note · order a cake
- cakes.html …
```

## Rules

- **One source of truth for values:** colours, fonts and sizes live in `tokens.css`. `system.md` says
  how they are used, never repeats raw values except when recording a change to the look.
- **Every page imports the same tokens and base.** No page gets its own palette.
- **The header and footer are identical on every page** (except the current-page marker). In plain
  HTML that means copying them exactly; `dk check` (S2) compares them.
- **Record decisions when you make them:** a new component, a changed colour, a new page.
- **"Lock the system":** when the user wants other tools or people to follow the same design, this file
  is the handover. Keep it readable by a person.

## Existing sites

For an existing site, write `system.md` from what the site already does (its tokens, its fonts, its
components) before changing anything. Mark what you intend to change in a "Changes" section. This
keeps an improvement inside their system instead of replacing it.
