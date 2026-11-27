# Working on an existing website

Most design work is on sites that already exist. The job is to make them better **inside their own
system**: their framework, their components, their content, their URLs. A redesign that breaks a form,
a route or an integration is a failure however good it looks.

## The four modes

| Mode | Changes | Keeps | Asks first? |
|---|---|---|---|
| **Audit** | nothing | everything | no: report only |
| **Improve** | spacing, type, colour, states, copy, access, the AI tells | the look's spirit, layout, content, structure | yes if more than a handful of files |
| **Redesign** | the look (tokens, type, components' styling), section designs, page layouts | content, routes, URLs, data, forms, integrations, behaviour | yes: a file-level plan |
| **Extend** | adds a page or section | everything existing; the new part follows `system.md` | no, unless it needs new components |

## 1. Inventory (read before you touch)

- **A way back first:** if the site is not in git (or has uncommitted changes the user cares about),
  copy it to `.designkaro/before/` before changing anything, and say so.

- **Stack:** `package.json` (framework, styling, UI libraries), config files (`tailwind.config.*`, CSS
  entry with `@theme`, `postcss`), the folder layout, how pages and routes are defined, how to run it
  (`npm run dev`, a static folder, a CMS theme).
- **Styling system:** plain CSS, Sass, CSS modules, Tailwind (v3 config or v4 `@theme`), styled-
  components/Emotion, or a component library (shadcn/ui, MUI, Chakra, Bootstrap). Find where colours,
  fonts and spacing are defined: those are the levers.
- **Existing tokens:** CSS variables, Tailwind theme values, Sass variables. Note their names.
- **Components:** button, link, header, footer, card, form fields: where they live and who uses them.
- **Content and behaviour you must not break:** forms and where they post, analytics, auth, CMS fields,
  SEO metadata, URLs (and anything linking in).

## 2. See it

- Run it if you can and take shots of the main pages:
  `node <skill-dir>/scripts/dk.mjs shots http://localhost:3000 --pages /,/pricing,/about` (or the folder
  for a static site). Look at every screenshot, desktop and phone.
- Run `node <skill-dir>/scripts/dk.mjs check <source folder> --existing`. `--existing` turns the "use
  your own tokens and fonts" rules into warnings, because their system is the starting point.
- Write `.designkaro/system.md` describing what the site does now (look, type, colour, components), so
  your changes have a baseline.

## 3. Audit report (the deliverable of Audit mode, the first step of the others)

Rank findings by harm, and keep it short and concrete:

1. **Broken:** sideways scroll, unreadable contrast, missing focus, inaccessible menus, broken images,
   console errors, forms without labels.
2. **AI tells:** gradients, glass, blobs, generic copy, fake proof, icon-card rows, everything fading up.
3. **Inconsistency:** how many greys, radii, shadows, font sizes and button styles are in use.
4. **Hierarchy and layout:** what the eye lands on first versus what matters; crowded or empty screens.
5. **Copy:** generic headlines and buttons, missing practical facts.

For each: what, where (page, file:line), why it matters in one line, the fix in one line. End with the
three changes that would improve the site most.

## 4. The plan (Improve with many files, and every Redesign)

One short message: the mode, the look (kept, adjusted, or new), the files you will change and why,
what stays untouched, how it will be checked. Name every section you will remove (invented reviews, a
stats band, a link farm, a menu that is not needed) and every behaviour you must keep (forms: action,
method, field names and validation). Wait for a yes. Never delete a page, route or component without it
being in the approved plan.

### Copy an AI builder wrote

Sites made with AI builders carry claims nobody checked. Before the redesign, sort the old copy:
- **Remove** factual claims the owner has not confirmed: numbers ("10,000+", "4.9★", "50+ cities"),
  reviews and reviewer names, partner or press logos, awards, "most popular" badges, "trusted by
  thousands". If the user says one is real, keep it with its source.
- **Keep** the owner's real facts (products, prices, hours, places, contact) and make them prominent.
- **Keep but flag** descriptive copy that might be the owner's (tasting notes, the story): list it at
  hand-over as "from the old site, check it is yours".

## 5. Change it in their system

- **Tokens on a plain-CSS site:** if their variables are few (under about 15) or mostly AI tells, take
  the look's names: `dk init --look <slug> --out <their css folder>` writes `tokens.css` and `base.css`;
  link them before their stylesheet and switch their rules to the new names. If they have a real,
  widely used set, keep their names, put the look's values in them, record the mapping in `system.md`
  (`--brand-dark → --text`), copy `base.css` in anyway unless their reset already covers the floor (focus
  ring, reduced motion, skip link, slots), and check contrast in the browser (`dk shots`, R3);
  `dk looks tokens <slug>` prints a look's values without writing anything.
- **Map the look onto their tokens,** do not add a parallel set. CSS variables: change the values, add
  missing roles with their naming style. Tailwind v4: edit `@theme` in the CSS entry. Tailwind v3: edit
  `theme.extend` in the config. Sass: the variables file. Component libraries: their theme object
  (MUI `createTheme`, shadcn's CSS variables in `globals.css`, Bootstrap's Sass variables).
- **Fonts:** swap through their font loading (`next/font`, `@fontsource`, a `<link>`), not a second
  mechanism.
- **Components:** change the shared component once (Button, Header) rather than every use.
- **Remove AI tells at the source:** a gradient utility class used in twelve places is one change in
  the shared component or theme.
- **Small steps:** tokens and type first (biggest change, smallest diff), then components, then page
  layouts, checking shots after each step.
- **Do not reformat files you only touched one line of**, and match their code style.
- **Do not commit unless asked;** when asked, one commit per step with a plain message.

## 6. Before and after

Take shots of the same pages before and after (`--out .designkaro/shots/before` and `…/after`), look at
both, and give the user the paths of matching pairs (`before/index/desktop-1.png` ↔
`after/index/desktop-1.png`) with the check counts: `check: 14 FAIL · 31 WARN → 0 FAIL · 3 WARN
(explained)`. For a redesign, finish with the fresh-eyes review (`review.md`) on the after shots.

## Frameworks: quick notes

- **Next.js / React:** global styles in `app/globals.css` or `styles/`; fonts via `next/font`; images via
  `next/image` (keep width/height); test with the dev server URL.
- **Astro:** global CSS in a layout; `<ClientRouter />` for page transitions.
- **Vue / Nuxt, Svelte / SvelteKit:** scoped styles per component; global tokens in the root CSS.
- **WordPress:** change the theme's `theme.json` (palette, fonts, spacing) or the child theme's CSS;
  never edit the parent theme directly.
- **Shopify:** the theme's settings schema and CSS; keep Liquid logic untouched.
- **Webflow / Wix / Squarespace:** you cannot edit their code here: deliver the audit and a written
  spec (tokens, type, component changes) for the user to apply.
