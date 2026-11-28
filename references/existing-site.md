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

**Improve moves one step at most.** Motion changes by one level at most (cinematic to quiet, still to
quiet), and the layout keeps its character (a dense page stays dense, a calm one calm). Anything larger
is a Redesign and needs the plan.

**Extend copies or derives, component by component.** For every part the new page needs, either reuse
an existing component as it is (copy) or build a new one from the site's tokens and the nearest existing
component (derive). Say which for each in one line ("Event card: derived from the menu row"). Never
invent a second button, card or heading style that already exists.

## 1. Inventory (read before you touch)

- **A way back first:** if the site is not in git (or has uncommitted changes the user cares about),
  copy it to `.designkaro/before/` before changing anything, and say so.
- **A short brief from what you find:** write `.designkaro/brief.md` (what the business is, who visits,
  the one main action, the facts the site holds) from the site itself and the user's words. The review
  (`review.md`) needs it, and it keeps the redesign about this business.

- **Stack:** whatever language it is written in (`stacks.md` § Recognise the stack: `package.json`,
  `manage.py`, `Gemfile`, `composer.json`, `pom.xml`, `*.csproj`, `go.mod`, `mix.exs`, `theme.liquid`,
  `theme.json`…), config files (`tailwind.config.*`, a CSS entry with `@theme`, `postcss`), the folder
  layout, how pages and routes are defined, how to run it (`npm run dev`, `bin/dev`, `python manage.py
  runserver`, `dotnet watch`, a static folder, a CMS theme).
- **Styling system:** plain CSS, Sass, CSS modules, Tailwind (v3 config or v4 `@theme`), styled-
  components/Emotion, or a component library (shadcn/ui, MUI, Chakra, Bootstrap). Find where colours,
  fonts and spacing are defined: those are the levers.
- **Existing tokens:** CSS variables, Tailwind theme values, Sass variables. Note their names.
- **Components:** button, link, header, footer, card, form fields: where they live and who uses them.
- **Protected contracts,** the things other people and programs rely on. List them before you change
  anything, and keep every one unless the approved plan says otherwise:
  - forms: where they post, the method, field names and validation;
  - URLs and anchor IDs (`/menu#lunch` may be linked from Google, a QR code or an email);
  - nav labels people know ("Book a table" stays, even if a new word reads better);
  - analytics events and the classes, IDs or `data-*` attributes they hook onto;
  - test selectors (`data-testid`, IDs the tests use);
  - SEO: titles, descriptions, canonical links, structured data (JSON-LD), `hreflang`;
  - legal and regulated copy (terms, disclaimers, a licence or registration number, a price shown
    with tax), word for word;
  - auth, CMS fields and integrations (chat, maps, booking widgets).
- **How it reaches the browser,** two lines in `system.md`, because they decide whether the owner will
  ever see your change:
  - **Cache-busting:** how the CSS and JS addresses change when the files change. Good: a content hash in
    the name or query (`app.3f9a1c2b.js`, `?v=<hash>`, Vite, Next, Django's `ManifestStaticFilesStorage`,
    Rails' digests, Laravel's `mix()`/`@vite`), or the file's modification time, or `Cache-Control:
    no-cache` on them. Weak: a fixed address, or a version string (`?v=0.11.0`) that stays the same while
    you edit. The first `dk shots` run reports weak ones (R19).
  - **Live server:** a static folder, a dev server, or a running service (systemd, Docker, PM2, a hosted
    app). A running service needs a restart for server changes, and its users may have the old page open.

## 2. See it

- Run it if you can and take shots of the main pages:
  `node <skill-dir>/scripts/dk.mjs shots http://localhost:3000 --pages /,/pricing,/about` (or the folder
  for a static site). Look at every screenshot, desktop and phone. For a single-page app, name its routes
  by fragment (`--pages '#/,#/queue,#/settings'`). If it needs a login or a key, pass it with
  `--cookie name=value` or `--header 'Name: value'` rather than in the URL; secret values are hidden in
  everything `dk shots` prints and saves. Keep this "before" folder: it is what `--compare` reads later.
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
what stays untouched, how it will be checked, **the riskiest change** and **the way back** (one line
each: "Riskiest: the new header replaces the old menu script. Way back: the old header is kept in
`.designkaro/before/`, or `git revert` of one commit"). Name every section you will remove (invented reviews, a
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
  (MUI `createTheme`, shadcn's CSS variables in `globals.css`, Bootstrap's Sass variables; the role
  mapping for each is in `stacks.md` § Component libraries). `dk tokens <look> --format <scss | tailwind3 |
  json | …>` gives the look's values in their notation.
- **Fonts:** swap through their font loading (`next/font`, `@fontsource`, a `<link>`), not a second
  mechanism.
- **Components:** change the shared component once (Button, Header) rather than every use.
- **Remove AI tells at the source:** a gradient utility class used in twelve places is one change in
  the shared component or theme.
- **Small steps:** tokens and type first (biggest change, smallest diff), then components, then page
  layouts, checking shots after each step.
- **Do not reformat files you only touched one line of**, and match their code style.
- **Do not commit unless asked;** when asked, one commit per step with a plain message.

### When CSS or JS changes: make sure people get it

`dk shots` opens every page in a fresh browser, like a first visit. The owner and every returning
visitor have the old files saved, and a browser keeps a saved file it believes is fresh. A normal reload
then shows the old look, or runs old JavaScript against a new server, until a hard reload.

- **Make the addresses change with the files,** as part of the change: use the stack's own way (a content
  hash, `?v=` with the file's modification time or hash, the framework's manifest; `stacks.md`), or send
  `Cache-Control: no-cache` on CSS and JS (the browser then checks each time, and the ETag keeps it
  cheap). Name this in the plan as one of the changes. A fixed `?v=0.11.0` is not enough.
- **If you may not touch that** (a hosted platform, someone else's server), tell the user plainly at
  hand-over: "Reload the page. If it looks the same, press Ctrl+Shift+R (Cmd+Shift+R on a Mac)."
- **Server code or an API changed too:** never hand over new JavaScript with an old server, or old
  JavaScript with a new server.
  - Keep the API backward compatible (the old response shape still works, new fields added beside it), or
    change the asset addresses in the same step, so no browser runs old JS against the new API.
  - Restart a running service only when it is not in the middle of work (a job, an upload, a post going
    out); ask the user when you cannot tell.
  - Then check the real running instance (see § 6), not only a copy.

## 6. Before and after

Take shots of the same pages before and after (`--out .designkaro/shots/before` and `…/after`), look at
both, and give the user the paths of matching pairs (`before/index/desktop-1.png` ↔
`after/index/desktop-1.png`) with the check counts: `check: 14 FAIL · 31 WARN → 0 FAIL · 3 WARN
(explained)`. For a redesign, finish with the fresh-eyes review (`review.md`) on the after shots.

**Returning visitors:** on a site that runs at a URL, take the after shots with
`--compare .designkaro/shots/before`. R18 fails when a CSS or JS file kept its address but changed its
content: browsers that loaded the page before keep the old file. Fix the cache-busting and run it again.
Take these shots on the real running instance (the service the owner uses, after its restart), not a
second copy.

**Never report "verified" from fresh-browser screenshots alone** when returning visitors could get
something else. Say what was checked: "verified in a fresh browser; addresses change with the files
(R18 clean), so a normal reload shows it". If R18 or R19 still stands, say the reload sentence above.

## Frameworks and stacks

Where each stack keeps its templates, styles, tokens and fonts, how to run it for `dk shots`, and how to
theme its component library: [`stacks.md`](stacks.md). On an existing site, also:

- **Never edit what updates underneath you:** a WordPress parent theme, a Hugo or Jekyll theme, a vendored
  library, generated files (`app/assets/builds/`, `*_templ.go`, `dist/`). Override in the site's own files
  (a child theme, the same path in the site's `layouts/`).
- **Keep the template logic:** Liquid, Blade, Twig, ERB, Jinja, Razor, JSX conditions and loops, form
  actions and field names stay as they are; change the markup's classes and the styles around them.
- **Keep what people saved in an admin screen:** Shopify's `settings_data.json`, styles saved in the
  WordPress Site Editor, a page builder's global settings. Change the defaults and tell the user what to
  reset, rather than overwriting their choices.
- **Hosted builders** (Webflow, Wix, Squarespace, Framer): audit the live URL and deliver a spec
  (`stacks.md` § Stacks DesignKaro cannot edit directly).
