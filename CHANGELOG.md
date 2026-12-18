# Changelog

## 1.3.1 (December 2026)

- **Posters keep the video's colours.** The WebP poster of each footage part now reaches the encoder as
  RGB, the same way as the still frames, so it no longer shifts a little from the video (on an even teal
  it was 7 levels off in all; now 5 or less, and a test checks it).
- **The README moves.** The film festival's programme, a route drawn by the scroll and a sideways section
  with a focus line are now GIFs recorded in a real browser while the page scrolls.
  `node docs/images/make-gifs.mjs` records them again (it needs ffmpeg).
- The README lists the scroll-story checks, and BE-SMART-USER.md shows `dk shots --stops`.

## 1.3.0 (December 2026)

Scroll pages, checked as a visitor scrolls them, and footage that scrubs as smoothly on a phone as on a
computer.

- **`dk shots` scrolls like a person.** Half a screen at a time, waiting for scroll scenes to settle,
  so scrubbed counters and pinned stages are in their real state in every picture. Each pinned stage
  that fills the window gets four pictures down its scroll (`desktop-stage1-1.png` to `-4.png`), and
  `--stops 30,33,36` adds pictures at chosen points of the page.
- **Five new browser checks, 27 in all:** a pinned stage that never pins or never moves (R23), a dark
  page with the browser's light canvas under it (R24), a video that cannot play or will not start by
  itself (R25), pictures or videos taken from another site (R26), and a page the mouse wheel and Page
  Down cannot scroll (R27). The empty-area check (R14) now leaves out pinned stages and pictures placed
  straight in `main`. On the six example sites the findings are the same as in 1.2.0.
- **Still frames for the footage engine.** `dk footage frames` turns a clip into WebP frames (and a
  720-wide phone set) with frame-exact cuts and colours matched to the video; the engine draws them on a
  canvas, so scrubbing never waits on a video seek (smoother on phones, iPhones above all). Frames load
  coarse to fine; a part with both falls back to its video if the frames fail. `dk footage demo --frames`
  makes the test page.
- **Holds and focus points.** `data-hold` stops the footage while a part's text is up, easing in and out,
  with joins still matching its speed; `data-focus` and `data-focus-phone` keep the subject in view when
  the screen crops the picture, gliding between parts across a join.
- **Recipes and guides:** a route drawn by the scroll with a count that keeps pace with the line, a focus
  line for the horizontal section (both tested in the GSAP lab), a name set edge to edge by measuring it,
  and the hand-over at the end of a pinned stage.

## 1.2.0 (November 2026)

From the first real audit of a running web app. DesignKaro's fixes were right, but the owner's browser
kept the old CSS and JS, so they saw none of them, and old JavaScript met a changed server. This release
makes sure the people who visited before get the change too, and catches the layout bugs that only an
eye caught that day.

- **Returning visitors.** `dk shots` records every CSS and JS file a page loads (address, fingerprint,
  caching headers). `--compare <before folder>` fails a file that changed but kept its address (R18). One
  run already warns about addresses that won't change with the file and no Cache-Control (R19).
  `--returning` shows what a normal reload takes from the browser's saved copy.
- **The workflow:** note how a site cache-busts and whether it runs as a live service; make asset
  addresses change with every CSS or JS change; keep API changes backward compatible or ship them with
  new addresses; restart a service only when it is idle; check the real running instance; never call a
  change "verified" from fresh-browser screenshots alone. A cache-busting table for every stack.
- **Single-page apps:** `--pages '#/queue,#/posted'` gets one folder per route; `--cookie` and `--header`
  instead of a key in the URL; secret values hidden in everything printed and saved.
- **New browser checks:** text overlapping text or controls (R20), sticky parts with no background piling
  up while scrolling (R21), words broken mid-word or titles squeezed too narrow (R22), and a 360px phone
  pass. 22 browser checks in all.
- **Less noise on app screens:** repeated widths grouped, a `::before` hit area counts for tap size, tiny
  overhangs and empty pseudo-elements ignored, R4 a warning when a `<noscript>` line explains it, lists and
  grids no longer trip the fold, empty-area and left-edge checks, stacked panels (a before/after divider)
  are not an overlap.

## 1.1.0 (November 2026)

The knowledge release: DesignKaro now carries what it needs to design or audit any site without looking
things up.

- **Any website, any language.** `dk check` reads server templates and components in every common stack
  (Django and Jinja, Flask, Rails ERB, Laravel Blade, PHP, Twig, Thymeleaf and JSP, Razor and Blazor, Go
  templates, Phoenix HEEx, Handlebars, EJS, Liquid, Angular, Vue, Svelte, Astro, JSX), keeping exact line
  numbers. A new stacks guide says where each keeps its templates, styles and fonts, and how to run it for
  screenshots. `dk tokens` hands the look over as CSS, SCSS, Less, Tailwind 3 or 4, JSON, DTCG, a Figma
  (Tokens Studio) file, Flutter, Jetpack Compose, SwiftUI or Android resources.
- **55 looks** in 11 families (from 13): 42 adapted from Hallmark's themes with their AI habits taken out
  (glass, blobs, neon, springy motion), every palette contrast-checked, fonts from Google Fonts and
  Fontshare. Clay, Monograph and Graphite moved off the 2026 AI-default faces and colours.
- **Page shapes:** 19 structures and `dk deal`, which deals a shape, hero, nav, footer and first section
  for the kind of site and steps away from recent sites. 22 kinds of site, including trades, coaching
  classes and real estate. Every first screen says what the business is, shows one real fact and the
  working action.
- **92 static checks** (from 61) and **17 browser checks** (from 12): the 2026 defaults (cream + serif +
  terracotta, near-black + acid accent, the default fonts), second-generation AI copy, placeholder names,
  fake send buttons, ghost cards, stock Tailwind colours, stale copyright years, the launch layer, cut-off
  boxes on the first screen, big empty areas, headlines that run too long, in-page links hidden under a
  sticky header. Blurred "squint" screenshots for judging hierarchy, and `dk shots --share` for the share
  picture.
- **New guides:** dashboards and app screens, charts, dark mode, interactions (menus, tabs, dialogs, forms,
  native first), libraries (pinned, checked versions), brands, mock-ups, texture, launch (what a finished
  site carries besides its pages), and a by-eye checklist before the fresh-eyes review.
- **GSAP recipe book:** 9 recipe files, each tested in a 10-page lab (`examples/gsap-lab`), `dk gsap`, and
  GreenSock's own gsap-skills included under MIT.
- **Existing sites:** protected contracts (forms, URLs, analytics hooks, test selectors, SEO, legal copy),
  the riskiest change and the way back in every plan, Improve moves one step at most.
- **Proved on a Python app:** `examples/flask-redesign`, an AI-made page served by Flask, redesigned in its
  own Jinja templates (42 FAIL · 110 WARN → 0, form fields identical). What it found is fixed: an app with
  `templates/` beside `static/` is checked as one site, A10 judges a layout's `<head>`, `dk init` prints the
  framework's own static links (`url_for`, `{% static %}`, `asset()`), screenshot folders of a running app
  are named by path, share-image advice for frameworks and dev servers.
- **Fixes:** buttons no longer transition `transform` (it fought GSAP); the conference example's pinned
  section no longer traps slow scrolling at its end.

## 1.0.0 (November 2026)

The first version.

- **Two ways to work:** design a new website from a description, or audit, improve, redesign or extend
  an existing one inside its own code and style.
- **Thirteen looks** (Ivory, Ledger, Gallery, Clay, Monograph, Graphite, Meridian, Saffron, Field, Linen,
  Signal, Reel, Night), each with a palette that passes WCAG AA, a free font pairing, a type scale, its
  way with pictures and a motion level. Saffron sets Hindi and English together. Custom looks from a
  brand's own colours and fonts.
- **Design guides** for Claude: AI tells and what to do instead, the brief, the design-system file,
  pages by kind of site, layout, type (with Devanagari), colour, pictures, words, components and states,
  phones, motion levels, GSAP, page transitions, scroll-scrubbed footage, 3D, existing sites, stacks,
  and a fresh-eyes review.
- **`dk` tool** (Node 22+, no dependencies): `looks`, `init`, `check` (61 static checks for AI tells,
  access, motion safety, type, layout, copy and loading), `shots` (desktop, phone, reduced-motion,
  no-JavaScript and dark screenshots, screen-sized pieces, 12 browser checks), `slots` (the material still
  to give), `footage` (encode, joins check, demo), `doctor`.
- **Tested by building four example sites** the way a user would ask for them: a writer's site, a
  developer tool's page, a cinematic conference site, and a before/after redesign of a typical AI-made
  page (86 FAIL → 0, the order form sending exactly the same data).
- **Docs for people:** [BE-SMART-USER.md](BE-SMART-USER.md) (use it smartly), a beginner's
  [user guide](docs/user-guide.md), and a docs index. The bowerbird mascot.
- **Footage engine:** scroll-scrubbed video from the owner's own footage, complete without JavaScript,
  posters only under reduced motion, phone clips, smooth joins.
