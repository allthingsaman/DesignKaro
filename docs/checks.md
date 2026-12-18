# DesignKaro checks

`node scripts/dk.mjs check <files or folder>` reads the HTML, CSS and JavaScript of a site and lists
what makes it look AI-made, broken or careless. `node scripts/dk.mjs shots <file or url>` opens it in a
real browser and checks what only a browser can see. This page lists every check.

- **FAIL** means fix it before handing the site over.
- **WARN** means fix it, or say in one line why it stays (see "Allowing a WARN" below).
- **Floor** checks can never be allowed away: they protect visitors (access, honesty, a working page).

Every line of output names the check, the file and line, what was found and what to do instead:

```
FAIL  T2  css/site.css:42      purple/indigo-to-blue gradient (#667eea → #764ba2)
          → use one colour from the look; a gradient this shape is the loudest AI tell
WARN  C4  index.html:88        "10,000+" needs a source
          → keep it only if it is real, and say where it comes from; otherwise remove it
```

The command ends with a count (`2 FAIL · 5 WARN · 1 allowed`) and exits with code 1 when anything
FAILs. `--json` prints the same as JSON.

## Options

| Option | What it does |
|---|---|
| `--motion still\|quiet\|cinematic` | The site's motion level. Default: read from `.designkaro/system.md` (`motion:` line), else `quiet`. |
| `--existing` | Working inside someone's existing site: the rules about their own tokens and fonts drop from FAIL to WARN (marked † below). |
| `--json` | Machine-readable output. |
| `--only T,M` / `--skip C4` | Run some groups or checks only, or leave some out. |

Files read, whatever the site is built with:

- **Markup:** `.html .htm`, JSX and TSX, Vue, Svelte and Astro, and the server templates of every common
  stack: Django and Jinja2 (`.html` with `{% %}`, `.jinja .jinja2 .j2 .djhtml`), Twig (`.twig`), Nunjucks
  (`.njk`), Liquid (`.liquid`), Handlebars and Mustache (`.hbs .handlebars .mustache`), Go templates
  (`.gohtml .tmpl`), Smarty (`.tpl`), Rails ERB and EJS (`.erb .html.erb .ejs`), Phoenix (`.heex .eex .leex`),
  JSP (`.jsp .jspx`), PHP and Laravel Blade (`.php .blade.php`), Razor (`.cshtml .razor`), Thymeleaf (`.html`
  with `th:` attributes), Angular (`.component.html`, and `template:` in a component), Lit (`html```) and
  templ (`.templ`, best effort).
- **Styles:** `.css .scss .less .sass .styl`, `<style>` blocks (any `lang`), Lit `css``…```, Liquid
  `{% stylesheet %}`.
- **Scripts:** `.js .mjs .ts .jsx .tsx` and inline `<script>`.

Template syntax is taken out before the markup is read, keeping every line number: comments become blank
space, and every expression or statement (`{{ x }}`, `{% if %}`, `<%= %>`, `@Model.Title`, `${x}`,
`<?php ?>`, `@if (…) {`) becomes text the checker cannot know. So a link whose text is `{{ link.title }}`
is not empty, an image with `alt="{{ photo.alt }}"` has alt, and a heading from a variable has text.
Framework spellings count as the real attribute (`[alt]`, `[attr.aria-label]`, `th:alt`, `:alt`,
`x-bind:alt`; `th:text`, `v-html` and server tags such as `<c:out>` or `<x-button>` fill an element with
text the checker cannot see). A **partial** (a template with no `<html>` or `<body>`, such as an include or
a component) never gets the full-page checks (lang, viewport, title, one h1, landmarks); a layout that has
`<html>` does, except "no h1" when it pulls its content from blocks or includes. Pug, Slim and Haml are
indentation languages: they are listed in a note, not read.

Skipped: `node_modules`, `dist`, `build`, `.next`, `out`, `vendor`, `.git`, `.hallmark`, `.designkaro/`,
minified files (`*.min.*`), and the generated folders of other stacks (`.venv`, `venv`, `site-packages`,
`__pycache__`, `staticfiles`, `target`, `_build`, `deps`, `bin/Debug`, `obj`, Laravel `storage/framework`,
Symfony `var/cache`, Rails `public/assets`). Checks that need the whole page (A1, L2, F7's measure) say
nothing when no stylesheet was read or only template partials were given. In JSX/TSX/Vue/Svelte/Astro
files the checker reads `className`/`class`, `style` blocks and text the same way as HTML, as far as plain
text matching allows; it never guesses about code it cannot read.

## Allowing a WARN

Put a comment on the line, or on the line just above it, naming the check and the reason:

```html
<!-- dk-allow C4: from the 2025 annual report, page 12 -->
```
```css
/* dk-allow F2: Inter is the client's brand font */
```
```js
// dk-allow M7: the playful look's one spring, on the main button
```

`dk-allow-file C4: …` at the top of a file allows that check for the whole file. A reason is required:
an allow without one is ignored and reported (`allow without a reason`). Floor checks ignore allows.

---

## T · Colour and surfaces

| ID | Level | Finds | Why it matters / what to do |
|---|---|---|---|
| T1 † | FAIL | A literal colour (`#hex`, `rgb()`, `hsl()`, `oklch()`, named colours except `transparent`, `currentColor`, `inherit`) outside a token block. A token block is a rule whose selector is `:root`, `html`, `[data-theme…]`, `.theme-*`, `@media (prefers-color-scheme…)` around those, or Tailwind `@theme`. SVG `fill`/`stroke` attributes in HTML are WARN, not FAIL. | Every colour comes from the look's tokens, so the site stays one system. |
| T2 | FAIL · Floor | A gradient running between purple/violet/indigo and blue/cyan/pink: known hexes (`#667eea`, `#764ba2`, `#6366f1`, `#8b5cf6`, `#a855f7`, `#ec4899` next to a blue), or two stops whose hues fall in 250–330° and 180–250° (hsl/oklch). Also Tailwind classes `from-purple-* to-blue-*`, `from-indigo-* via-purple-* to-pink-*` and similar. | The single loudest AI tell. |
| T3 | FAIL | Gradient text: `background-clip: text` (or `-webkit-`) together with a gradient background, or Tailwind `bg-clip-text` with `bg-gradient-*`. | AI tell. Set type in one ink colour. |
| T4 | WARN | Glow: `box-shadow`/`text-shadow`/`drop-shadow` with a blur of 16px or more and a saturated colour (chroma, not grey/black), or Tailwind `shadow-*-500/…` coloured shadows. FAIL when the page background is dark. | Neon glow is an AI tell; depth comes from scale and spacing. |
| T5 | WARN | Glass cards: `backdrop-filter` / `-webkit-backdrop-filter` with `blur()` on anything that is not a fixed or sticky header/nav, or Tailwind `backdrop-blur-*` outside a header. | Frosted cards are a 2024 template look. |
| T6 | WARN | Decorative blobs: `filter: blur(40px+)` on an element, or two or more large `radial-gradient` "orbs" on absolutely positioned decorative elements, or class names `blob`, `orb`, `aurora`, `glow`, `spotlight`. | Blurred colour blobs behind text are an AI tell. |
| T7 | WARN | More than 7 distinct literal colours declared across token blocks for one theme, or more than 2 accent-like saturated colours used in rules. | A classy palette is small: paper, ink, one or two signals. |
| T8 | WARN | Pure `#000` page background with pure `#fff` body text, or pure white on pure black in tokens. | It can be deliberate; if it is not, a near-black and an off-white are easier on the eyes. |
| T9 | WARN | The stock swatch: Tailwind's default palette as the brand colour, as a token (`#10b981`, `#3b82f6`, `#6366f1`, `#8b5cf6` and the 600s of emerald, blue, indigo, violet, purple) or as classes (`bg-indigo-600`). State tokens (success, error…) are left alone. | A framework default reads as generated; mix a colour for the brand. |
| T10 | FAIL | Button text against its fill under 3:1, when both are set on a button selector and resolve to solid colours. | The label must read; pair each fill with its ink token. |
| T11 | WARN | The ghost card: a hairline border under a wide soft shadow (24px blur or more), or border, shadow and a see-through fill together on one element. | One edge per surface. |
| T12 | WARN | A hard offset shadow (`4px 4px 0`) on a site whose system.md look is not brutal or poster. | A costume unless the look is built on it. |
| T13 | WARN | Gradient borders: `border-image` with a gradient, the padding-box / border-box gradient trick, or a rotating `conic-gradient(from var(--angle))`. | A plain hairline in a token colour. |
| T14 | WARN | Stripes, grids or grain as decoration: `repeating-linear-gradient` / `repeating-radial-gradient`, 1px gradient grids, `feTurbulence` noise. Not for thin tick strips (32px tall or less), progress bars or charts, or when system.md declares a texture. | A flat surface, unless the look is built on a texture. |

## F · Fonts and type

| ID | Level | Finds | Why / what to do |
|---|---|---|---|
| F1 | FAIL | More than two font families in use, counting `font-family` values, `@font-face` families, Google Fonts links and `@import`s. A monospace family is not counted when the page shows code. | Two families at most. |
| F2 † | WARN | An AI-default face as the main display or body face (the primary family, never a fallback): Inter (and Inter Display / Tight), Roboto, Poppins, Montserrat, Open Sans, Lato, Nunito, Raleway, Sora, Urbanist, Space Grotesk, Space Mono, DM Sans / Serif / Mono, Plus Jakarta Sans, Outfit, Geist (and Geist Mono), Playfair, Instrument Sans / Serif, Fraunces, Cormorant, Lora, Crimson, Newsreader, Syne, IBM Plex Sans / Serif / Mono. A mono face counts only as the body or display face, never for code. | These are what every generator reaches for. Pick from the look's pairing, or keep the client's brand font with an allow. |
| F3 | FAIL · Floor | Body text under 16px: `font-size` below 16px (or 1rem) on `body`, `p`, `li`, `main` (bare, or inside `article`, `section`, `.prose`, `.content` and other reading containers), or Tailwind `text-xs`/`text-sm` on `body`/`p`. Small captions and labels (`small`, `figcaption`, `.caption`, `label`, `th`) may go to 13px. WARN "small text": paragraph or list text of 40+ characters set under 16px anywhere else (`.feature-card p`, `.footer-col p`), on sites whose pages carry their own text (not app shells a script fills); labels, captions, badges, prices, author and date lines are left alone, and 13px reads as caption size. | Readability. |
| F4 † | WARN | A `font-family` literal outside a token block (other than `inherit`/`var(...)`). | Fonts come from tokens. |
| F5 | WARN | `@font-face` without `font-display`, or a Google Fonts URL without `display=swap`. | No invisible text while fonts load. |
| F6 | WARN | More than 4 font weights or styles loaded in total. | Each weight is a download. |
| F7 | WARN | Body line length over 80 characters: a `p`/article column with `max-width` above `75ch`, or no measure at all on long-text containers. | Comfortable reading is 55–75 characters. |
| F8 | WARN | Eyebrow labels: a small element right before a heading styled `text-transform: uppercase` (or Tailwind `uppercase`), or typed in capitals, with `letter-spacing` of 0.05em or more (`tracking-wider`/`tracking-widest`; px is read against the element's own font size, 16px when unknown). Also a short label of 2+ words typed in capitals and spaced out that introduces what follows ("TRUSTED BY COFFEE LOVERS AT"). Fires when a page has two or more. | The tiny spaced-capitals kicker above every heading is a template tell. Let the heading speak. |
| F9 | WARN | The two-tone headline: in an `h1` or `h2` of three words or more, one to three words set apart by colour, weight, italic or a highlight (`<em>`, `<mark>`, a span with its own colour). | A heading is one colour, one weight, one style. |
| F10 | WARN | Monospace as costume: a mono face on labels, prices, meta rows, stats or nav (selectors or `font-mono`) when the site shows no code and its look is not technical. | Labels in the body face, a step smaller; mono for code. |
| F11 | WARN | An arrow (→ › » ↗) glued to the text of two or more links or buttons. | Let the words carry the action. |
| F12 | WARN | Numbered markers (01, 02, 03) on two or more items outside an ordered list or table. | If the order matters, use an `<ol>`; if not, drop the numbers. |
| F13 | WARN | Three or more meta lines joined with ` · ` on a page. | Lists, columns or separate lines. |
| F14 | WARN | Two or more "WORD — fragment" labels ("FAST — under a second"). | A plain phrase or a heading. |
| F15 | WARN | Running text at weight 600 or more (`body`, `p`, `li` in reading containers, or Tailwind `font-semibold` on long paragraphs). | Running text at 400; weight is for headings. |
| F16 | WARN | A capital display head (`text-transform: uppercase` on a heading) leaded under 1.0. | 1.0 at least, so wrapped lines do not touch. |
| F17 | WARN | Running text leaded tighter than 1.3. | 1.5 to 1.65 for running text. |
| F18 | WARN | `text-align: justify` without `hyphens: auto`. | Hyphenate, or set it ragged right. |

## M · Motion

| ID | Level | Finds | Why / what to do |
|---|---|---|---|
| M1 | FAIL | `transition: all` or `transition-property: all`, Tailwind `transition-all`. | Name the properties. |
| M2 | FAIL | Animating layout: `width`, `height`, `top`, `left`, `right`, `bottom`, `margin*`, `padding*` in a `transition` list or inside `@keyframes`; GSAP tweens of those properties. | Janky; use `transform` and `opacity`. |
| M3 | FAIL · Floor | Motion with no reduced-motion handling: any `@keyframes`/`animation`/non-trivial `transition` (duration over 150ms on transform) in the site while no `prefers-reduced-motion` media query exists anywhere; any GSAP, Motion, Lenis or Lottie use with no `prefers-reduced-motion` / `matchMedia` / `useReducedMotion` / `MotionConfig reducedMotion` in the same file. | People who turn motion off must get a still, complete page. |
| M4 | FAIL · Floor | Content hidden until script runs: a rule that sets `opacity: 0` or `visibility: hidden` (or `transform` offscreen) on reveal-like selectors (`[data-reveal]`, `.reveal`, `.fade-*`, `.animate-*`, `[data-aos]`, `.hidden-until-*`) that is not scoped under a class the script adds (`.js`, `.motion`, `.has-js`, `html.*`). Also `gsap.from()`/`gsap.set(... autoAlpha: 0 / opacity: 0)` at top level with no CSS fallback class. | With scripts off, or if a library fails to load, the page must still show everything. |
| M5 | FAIL | Debug left in: ScrollTrigger `markers: true`, `GSDevTools`, `console.log` inside animation callbacks. | Never ship debug tools. |
| M6 | WARN | A library loaded from a CDN without an exact version: `gsap@3`, `@latest`, `/npm/gsap/dist` with no version, `unpkg.com/<pkg>` with no version. | Pin exact versions so a site never breaks by itself. |
| M7 | WARN | Overshoot: GSAP `back`, `elastic`, `bounce` eases; `cubic-bezier()` with a y value above 1 or below 0; Motion springs with `bounce` above 0.1 or low damping. | UI motion settles; it never wobbles. Allowed on a playful look's one spring moment. |
| M8 | FAIL | Banned motion libraries: AOS (`aos.js`, `data-aos`), Vanta (`vanta`, `VANTA.`), particles.js / tsParticles, typed.js, Locomotive Scroll, GSAP ScrollSmoother. WARN: vanilla-tilt / `data-tilt`, `ScrambleTextPlugin`, `TextPlugin` on a heading. | Fade-up libraries, animated backgrounds, typewriters and scroll hijacking are template tells; ScrollSmoother breaks sticky sections. |
| M9 | WARN | An infinite animation (`animation-iteration-count: infinite`, `animation: … infinite`, GSAP `repeat: -1`) on anything other than a loader or a marquee with a pause control. | Endless motion distracts; give it a pause or let it end. |
| M10 | WARN | `will-change` set in a class rule (applies to many elements) rather than toggled by script for the moment of animation. | Permanent `will-change` wastes memory. |
| M11 | WARN | Parallax: `data-speed`, `data-lag`, `data-scroll-speed`, `background-attachment: fixed`, scroll listeners that set `transform` from `scrollY`. | Parallax is a template tell and makes people feel sick. |
| M12 | WARN | Cursor tricks: `cursor: none` on body/html, or a `mousemove`/`pointermove` handler that moves an element to the pointer position (custom cursor, follower). | Never replace the visitor's cursor. |
| M13 | WARN | `scroll-behavior: smooth` not inside `@media (prefers-reduced-motion: no-preference)`. | Smooth scrolling must respect the setting. |
| M14 | WARN | Motion budget for the level (see `references/motion.md`): `still` — any keyframes or transform transitions other than state changes; `quiet` — GSAP, Lenis or Motion present, or more than one scroll-timeline pattern (`animation-timeline`), or more than one reveal family; `cinematic` — more than one pinned section, more than one smooth-scroll library, or Lenis together with ScrollTrigger `pin` without the documented sync. | Motion is a budget, not decoration. |
| M15 | WARN | The same hover move (a 1.02 to 1.08 scale, a lift, or opacity .7 to .9) on three or more kinds of element, or a photo that zooms on hover. | One quiet signal per kind of control, on the container. |
| M16 | WARN | Content that changes by itself: a `setInterval` slideshow, or a Swiper / Splide / Glide / Flickity carousel with `autoplay`, with no pause on hover or focus; `<marquee>`. | Pause on hover and focus, show a pause control, or let people move it. |

## L · Layout

| ID | Level | Finds | Why / what to do |
|---|---|---|---|
| L1 | WARN | `overflow-x: hidden` on `html` or `body` (use `clip`), or any `width: 100vw` / `w-screen`. | `hidden` breaks sticky; `100vw` adds sideways scroll. |
| L2 | WARN | No capped container: no `max-width` (or Tailwind `max-w-*`, `container`) on the main content wrapper. | On a wide screen the text must not run edge to edge. |
| L3 | WARN | Centred everything: more than half of the rules (or text blocks) that set `text-align` set `center`, or Tailwind `text-center` on most sections. | Left-aligned reading with one centred moment reads as designed. |
| L4 | WARN | The AI feature row: a section whose direct children are exactly three (or four) look-alike cards, each with an icon (svg, `<i>`, emoji or icon component), a heading and a short paragraph. | The most generated section on the web. Show the real thing instead: a screenshot, a table, one big example. |
| L5 | WARN | Full-height sections in `vh` (`height: 100vh`, `min-height: 100vh`, `h-screen`) without an `svh`/`dvh` version. | `vh` jumps on phones when the address bar moves. |
| L6 | WARN | A card inside a card: an element with a border or shadow and a radius inside another element with a border or shadow and a radius (CSS class pairs used nested in HTML). | One surface per level. |
| L7 | WARN | More than three different border radii, or more than two box-shadow recipes, across the site. | One radius per nesting level; one shadow. |
| L8 | WARN | A one-sided accent bar on a rounded box: a 2px+ `border-left`/`right` (or an inset side shadow) on an element with a radius. | An even hairline, a tint, or no box. |
| L9 | WARN | Two sticky bars at `top: 0` (a section head sliding under the nav). Table heads are left alone. | Stick the second one below the first, or stick one. |
| L10 | WARN | Three or more picture-and-text split sections in a row. | Break the rhythm: a full-width picture, a table, a quote set large. |

## A · Access (all Floor, except A10)

| ID | Level | Finds | What to do |
|---|---|---|---|
| A1 | FAIL | Interactive elements (`a`, `button`, `input`, `select`, `textarea`, `[tabindex]`, `summary`) on the page and no `:focus-visible` style anywhere. | Every control shows a clear focus ring. |
| A2 | FAIL | `outline: none` / `outline: 0` (or Tailwind `outline-none`, `focus:outline-none`) without a `:focus-visible` replacement on the same selector family. | Never remove focus without replacing it. |
| A3 | FAIL | `<img>` without `alt` (empty `alt=""` is fine for decoration), `<svg>` used as the only content of a link or button without `aria-label`/`<title>`. | |
| A4 | FAIL | `<html>` without `lang`; no `<meta name="viewport">`; a viewport that turns off zoom (`user-scalable=no`, `maximum-scale=1`); no `<title>`. | People must be able to zoom. |
| A5 | FAIL | A page with no `<h1>` or with more than one. WARN: a heading level skipped (h2 → h4). | |
| A6 | FAIL | A link or button with no text and no `aria-label`; form fields with no `<label>`, `aria-label` or `aria-labelledby`. | |
| A7 | WARN | Link text that says nothing: "click here", "here", "read more", "learn more" alone. `<iframe>` without `title`. | |
| A8 | WARN | No `<main>` landmark; no skip link on a page with a nav of 6+ links. | |
| A9 | WARN | Links that go nowhere: three or more `<a>` on a page with `href="#"`, `href=""` or `javascript:void(0)` that are not script controls (no `onclick`, `aria-controls`, `aria-expanded`, `role="button"`); lists the first few. | A footer link farm and dead social icons promise pages that do not exist. Link the real page, remove the link, or use a `<button>` for a control. |
| A10 | WARN (not Floor) | The launch layer, on full pages that carry their own text and an `<h1>`: no meta description, the same description as another page, no `og:image` (or one without `og:image:alt`), no favicon link. | What a page looks like when it is shared, bookmarked or found. |
| A11 | WARN | A focus ring that fades in: `outline`, `outline-offset`, `outline-color` or `outline-width` in a `transition`. | The ring shows at once. |

## C · Content and copy

| ID | Level | Finds | Why / what to do |
|---|---|---|---|
| C1 | WARN | AI phrasing in visible text (case-insensitive): unlock, elevate, seamless(ly), revolutioni[sz]e, supercharge, empower, unleash, game-chang(er\|ing), cutting-edge, next-generation / next-gen, state-of-the-art, world-class, best-in-class, effortless(ly), streamline, leverage, synergy, "in today's fast-paced", "take your * to the next level", "welcome to the future", "transform your", "look no further", "whether you're a", "built for the future", "your all-in-one", "redefin(e\|ing)", delve, tapestry, "testament to", realm, beacon, meticulous, bespoke, robust, powerful, unparalleled, industry-leading, mission-critical, future-proof, "built for the modern", "in today's landscape". | Say the plain, specific thing. |
| C2 | FAIL · Floor | Placeholder or invented proof: lorem ipsum, "John Doe", "Jane Doe", "Jane Smith", "Acme", "Globex", "Initech", "Your Company", "Company Name", "example.com" emails shown as real contact, "★★★★★" with no source, testimonial blocks with no name, a testimonial or review signed with a first name and an initial ("Priya S.", "Sarah K."), the placeholder cast as testimonial or team names (John Smith, Sarah Johnson, Michael Chen, Maria Garcia, Amara Okafor, Priya Raman / Shah / Nair), placeholder companies anywhere (TechCorp, SaaS Co, Northwind, Contoso, Brightloop) or as client and logo names (Fieldnote, Kestrel, Halcyon, Nimbus, Apex, Zenith, Vertex), never when the name is the site's own. WARN: a "Trusted by / As seen in / Featured in" strip of three or more names or logos ("a logo or press strip needs the owner's permission and proof"); a strip whose items link to the articles, or that carries `data-source="…"`, passes. | Never invent people, companies or praise. A missing fact is a marked slot (`data-slot`). |
| C3 | FAIL | Emoji used as icons or decoration in headings, buttons, nav, list markers, feature cards, or any short UI text: badges, logos, labels and footer lines (text under about 60 characters, or a footer or header line). Emoji inside a long paragraph are left alone. | Use a real icon set (one family) or none. |
| C4 | WARN | Big claims in visible text: `10,000+`, `99.9%`, `5x`, `#1`, `2M+ users`, `$1B`, "50+ cities", a stat block that is only a number (`50+`, `98%`); ratings (`4.9★`, `4.9/5`, `4.9 stars`, "rated 4.9"); crowd claims ("Join thousands", "trusted by millions", "loved by"); popularity badges ("Most Popular", "Best Seller", "#1"). Never years, prices, phone numbers, dates or version numbers. | Keep only real numbers and badges, with a source; never invent them. |
| C5 | WARN | Generic calls to action as the main button text: "Get started", "Learn more", "Sign up now", "Click here", "Discover more", "Explore now". | Name the action: "Book a table", "Start a free trial", "See the menu". |
| C6 | WARN | More than two em dashes (—) in headings, or more than one em dash per 60 words of copy. | A heavy em-dash habit reads as generated text. |
| C7 | WARN | Exclamation marks in headings or buttons; more than one in the whole page. | Confidence does not shout. |
| C8 | WARN | Second-generation copy tells, five at most per page: two-fragment headings "X. Y." (more than one); a number-pair heading ("Four projects, four problems"); contrast frames ("isn't", "not X but Y", "rather than", "instead of", "without the": more than two); negation runs ("No forms, no back-and-forth": more than one); virtue words about the business (honest, genuinely, truly, thoughtful, carefully, intentional, quietly, simply: two or more); a ", ensuring …" tail; the reveal ("The result? …"); process talk ("Below, you'll find"); dead metaphors (journey, ecosystem, landscape: two or more; "in the heart of", nestled, "where X meets Y"); hedging ("may help", "can potentially"). | Say the plain thing once. |
| C9 | FAIL | The fake send: a form handler that stops the submit and prints success ("Thanks", "Sent", "You're on the list") with no request anywhere in the file. | Send it somewhere real, or say the form is not connected yet. |
| C10 | WARN | A copyright year older than this year (`© 2025` in 2026). | The current year, or print it from the server. |

## I · Images and loading

| ID | Level | Finds | Why / what to do |
|---|---|---|---|
| I1 | WARN | The first large image on a page (the hero) has `loading="lazy"`; no `fetchpriority="high"` on it. | The hero must load first. |
| I2 | WARN | `<img>` without `width` and `height` (or `aspect-ratio` in CSS). | Stops the page jumping while it loads. |
| I3 | FAIL | Fake people and hotlinked stock: `pravatar.cc`, `randomuser.me`, `dicebear`, `ui-avatars`, `thispersondoesnotexist`, `source.unsplash.com`, `picsum.photos`. WARN: other `images.unsplash.com` / `pexels` hotlinks. | Never fake faces; use the client's photos or a marked slot. |
| I4 | WARN | A local image file over 500 KB, a video over 4 MB, or an `<img>` of a PNG photo over 200 KB. | Compress (AVIF/WebP), size to the slot. |
| I5 | WARN | A `<script src>` in `<head>` without `defer`, `async` or `type="module"`. | Never block the first paint. |
| I6 | WARN | Purely decorative 3D or canvas: `<canvas>` or a WebGL library (three, babylon, pixi, spline) on a page whose look is not set to allow 3D, or with no still-image fallback (`<img>`/`poster` inside or beside it). | 3D only when the product is 3D; always a still first. |
| I7 | WARN | A drawn browser or window bar: traffic-light dots (`.traffic-lights`, `.window-dots`, three empty dot elements in a window or browser frame). | A real screenshot in a `<figure>`, with no drawn chrome. |
| I8 | FAIL | `<video autoplay>` without `muted`. | Browsers block it, and sound that starts by itself is an access failure. |
| I9 | WARN | An autoplaying or control-less (background) `<video>` without a `poster`. | A still frame shows first, and with motion off. |
| I10 | WARN | Two or more icon libraries on the site (Font Awesome, Bootstrap Icons, Material, Remix, Lucide, Heroicons, react-icons families…). Brand marks alone do not count. | One icon family. |

## R · Browser checks (`shots`)

`dk.mjs shots` opens each page in Chrome, Edge or Chromium at 1440 × 900 and 390 × 844, with motion
reduced, and with JavaScript off (`--dark` asks for the dark colour scheme). It saves the screenshots in
`.designkaro/shots/` (long pages also as screen-sized pieces, `desktop-1.png`…), plus a squint view of
each first screen (`desktop-1-squint.png`, `phone-1-squint.png`: blurred and grey, so you can judge what
stands out first without reading the words). `--share` also saves `share.png` (1200 × 630, the hero at
1440, for `og:image`) and prints the share tags the page is still missing. A small phone, 360 × 780, is
checked too (R1, R20 and R22; no screenshots). Findings name the width they were found at, and list
repeats once with a count: `at 390px ×64, 1440px ×70`.

An **app screen** is a page whose HTML carries under 80 characters of text in `<main>` (or the body)
and loads scripts that fill it, like `dk check`'s app shell. A **list or grid of like items** is a
`ul`, `ol`, `table` (or a `role="list"`, `"grid"`…), or a parent with 3 or more children of the same tag
and first class (classless children count when the parent is a grid or a flex row). It checks:

| ID | Level | Finds |
|---|---|---|
| R1 | FAIL | The page scrolls sideways at 360px, 390px or 1440px (document wider than the window); names the widest element. The same element at 360px and 390px is one finding. |
| R2 | WARN | At 1280 × 800 the hero's headline or main action is below the fold. |
| R3 | FAIL | Text below WCAG AA contrast: under 4.5:1 for body text, 3:1 for text 24px+ (or 19px+ bold), measured on the rendered colours; lists the worst five. |
| R4 | FAIL · WARN | With JavaScript off, the page shows clearly less text than with it on (under 85% of the visible characters), or a section is empty. On an app screen with a `<noscript>` line saying it needs JavaScript it is a WARN: explain it at hand-over (`references/dashboards.md`). |
| R5 | FAIL | With reduced motion, content is still hidden (elements with opacity under 0.1 that are visible with motion on after scrolling through). |
| R6 | FAIL | Console errors or failed requests (404) for the page's own files. |
| R7 | WARN | Tap targets smaller than 44 × 44 px at 390px wide (counts them, shows the first five). An absolutely placed `::before` or `::after` larger than the control counts as its hit area. |
| R8 | WARN | Text cut off or overflowing its box by more than 2px (scrollWidth larger than clientWidth on text elements without intentional scrolling, confirmed by where the text itself ends, so an empty `::before`/`::after` hit area or decoration never counts). |
| R9 | WARN | Web fonts that failed to load, or text drawn in a fallback face. |
| R10 | FAIL | Broken images (naturalWidth 0). |
| R11 | WARN | The page's total transfer over 3 MB on first load, or the hero image over 600 KB. |
| R12 | WARN | Text or pictures on the first screen still invisible 2 seconds after load (an entrance reveal waiting for a scroll that never comes). Menus, dialogs and closed parts are left out. |
| R13 | WARN | At 1440 × 900 or 390 × 844, a card or box (a fill, a border on three sides, a shadow) cut by the bottom of the first screen with only 1–95px of it showing. Full-bleed bands, photos, controls, boxes under 64px tall, fixed or sticky parts, and lists and grids of like items and their items (a list running past the fold is normal) are left out. |
| R14 | WARN · FAIL | A section with one big blank area at 1440: the largest empty rectangle left by its visible content (text, pictures, controls, painted boxes and rules, each grown by 8px) covers over 35% of the section (FAIL over 50%). Spread-out whitespace (gutters, margins, line gaps) never adds up to one big rectangle; a half-empty hero or an empty column does. A list or grid of like items counts as filled (its rows and tiles follow the data). Photo sections, sections under 200px tall, sections whose content is hidden by an animation, sections that are themselves a list or grid, sections that hold a pinned stage (R23 looks at those), and pictures, videos and canvases placed straight in `main` are left out. On an app screen it is a WARN at most. |
| R15 | WARN | Text inside `main` starts at more than 4 different left edges at 1440 (edges within 8px count as one). Counted: blocks of text; left out: centred and right-aligned text, code, tables, forms, figures, nav, controls, and one-line bits under 40 characters (labels, dates, prices). A list or grid of like items counts once, at its leftmost text edge. |
| R16 | WARN | The headline (`h1`) runs to more than 4 lines at 390px or more than 3 at 1440px. |
| R17 | WARN | A header that stays at the top (fixed or sticky) covers what in-page links bring into view (a real click on up to three links; the target's first line lands under the header), or Shift+Tab leaves the focused control under it. `scroll-padding-top` on `html` (or `scroll-margin-top` on the targets) fixes both. |
| R18 | FAIL | Needs `--compare <before shots folder>`. A CSS or JS file kept its address while its content changed since the before run (same address, different sha256), and its old copy came with headers that let a browser keep it without asking the server (a Last-Modified and no Cache-Control, a `max-age`, or an Expires): browsers that loaded the page before keep the old file until a hard reload. Not reported when the old copy came with `Cache-Control: no-cache`, `no-store` or `max-age=0` (browsers ask first); for a local folder, which dk serves itself, it is a note. |
| R19 | WARN | The page's own CSS or JS (same site; CDN libraries pinned by version, `vendor/` folders and font CSS are left out) has no Cache-Control, a Last-Modified or Expires, and an address that will not change when the file does: no content hash or timestamp in its file name, folders or query (`app.3f9a1c2b.js`, `index-B_x3k-Qa.js`, `?v=3f9a1c2b`, `?v=1764312345` all count). A version string (`?v=0.11.0`, `?v=1`) does not: it changes only when someone bumps it, not on every edit. Browsers then guess how long to keep the file (10% of the time since it last changed). Not checked on local folders. |
| R20 | FAIL | Text that overlaps other text or a control (button, link, field, label), screen by screen at 1440px, 390px and 360px. Text is measured by where its letters are (Range rects), not by its element's box; each pair is named by the control it sits in. Left out: hidden and fully transparent parts, `aria-hidden`, dialogs, menus and tooltips, a fixed or sticky header over content that scrolls under it (text inside the header still counts), a label over its own field, overlaps of 2px or less, anything still moving after a second, text clipped away at that spot (a divider's `clip-path`), and plain text hidden under the filled panel of the text above it (two panels stacked on purpose, like a before/after divider). A control is never excused: covered is the bug. Lists up to five pairs. |
| R21 | FAIL | Two or more sibling parts (or parts of one list) with `position: sticky` and no background (transparent, no picture, no frosted glass), outside `header`, `nav`, `thead` and `[role=toolbar]`, that really pile up: the page is scrolled until two are stuck at once, and their boxes overlap. At 1440px and 390px. |
| R22 | WARN | A word broken in the middle (its letters on two lines), or a heading, link or button whose box is narrower than about 6 characters of its own font ("0" × 6) and whose text wraps or spills. At 1440px, 390px and 360px. Hyphenation (`hyphens: auto`, hyphens and soft hyphens in a word), code, addresses and paths, and scripts written without spaces are left out. |
| R23 | WARN | A pinned stage that does not work, at 1440px and 390px (up to three per page). A stage is a `position: sticky` element at least half the window tall, with a `top`, whose parent gives it at least half a screen of scroll (or a GSAP pin); headers, nav, table heads, dialogs, toolbars and banners are left out. **Never pins:** halfway through its scroll its top is more than 2px from where its `top` should hold it (an ancestor with `overflow: hidden`, `auto` or `scroll` stops `position: sticky`). **Stuck:** a stage that fills the window shows the same picture at all four points down its scroll (12.5, 37.5, 62.5 and 87.5%; under 0.1% of the pixels change): the scene the scroll should drive never moves. |
| R24 | WARN | The page is dark, but `html` and `body` leave the browser's light canvas under it: a dark wrapper covering the whole page carries the ground, or `html` and `body` set no colour and the first screen is mostly dark (17 or more of 25 sampled points). The light shows as a flash on every load and past the ends of the scroll on phones and trackpads. Set the ground on `html`. |
| R25 | WARN | A `<video>` that cannot play (a load or decode error, no playable source) or will not start by itself: `autoplay` without `muted` (browsers block it), without `playsinline` (iPhones will not play it in the page), or still not ready to play after load. |
| R26 | WARN | Pictures or videos loaded from another site's address (hot-linked), counted by host with an example file. They can change or vanish at any time. Image and video services a site uses on purpose (Cloudinary, imgix, S3 and CloudFront, Shopify, Sanity, Contentful, YouTube, Vimeo, maps, Gravatar, analytics and the like) are left out; Google's image-search thumbnails are not. Failed loads are R6's. |
| R27 | WARN | The page is taller than the window, but at 1440px neither the mouse wheel nor Page Down scrolls it: a loading class or an `overflow: hidden` left on `html` or `body` (a preloader that never lets go). Names their `overflow-y` and any class that looks like a lock (`loading`, `lock`, `menu-open`, `no-scroll` …). |

### Scroll pages

- **Stepped scrolling.** `dk shots` scrolls down in half-screen steps (two animation frames each), so
  scroll-driven scenes, counters and pinned stages are in their real state in every piece; on a page with
  a scroll scene (ScrollTrigger, Lenis, the footage engine, a big canvas or a pinned stage) each piece
  waits a little longer for it to settle.
- **Stage pictures.** For each pinned stage that fills the window: `desktop-stage1-1.png` to `-4.png`
  (and `phone-stage…`), at 12.5, 37.5, 62.5 and 87.5% of its scroll. Look at them in order: the scene
  should move, the text should be readable in each.
- **`--stops 30,33,36`** saves a screenshot at each point of the page's scroll, in percent from 0 to 100
  (`desktop-at-30.png`, `phone-at-30.png`): to catch a hold, a panel or a counter at the moment it is
  fully in view. At most 12 points.

### Returning visitors, single-page apps and secrets

- **`assets.json`.** Every run saves `<page>/assets.json` beside the screenshots: each CSS and JS file the
  page loaded, with its address (secrets hidden), a sha256 of its content, and its `Cache-Control`,
  `ETag`, `Last-Modified` and `Expires` headers. Keep the "before" folder: `--compare` reads it.
- **`--compare <before shots folder>`** matches pages by folder name, and files by address (path and query
  on the site's own origin, the whole address elsewhere), and reports R18. The usual pair:
  `--out .designkaro/shots/before`, change the site, then `--out .designkaro/shots/after --compare
  .designkaro/shots/before`. The before files are read first, so `--out` may even be the same folder.
- **`--returning`** opens each page once more and reloads it normally (F5, not a hard reload) in the same
  browser, and adds a note naming the CSS and JS the browser took from its saved copy without asking the
  server: what a returning visitor keeps after an update.
- **Single-page apps:** `--pages '#/,#/queue,#/settings'` (or whole addresses with a `#/route`) opens
  each route with a fresh load and waits for it to draw. Folders are named by path plus route: `#/queue`
  → `index-queue`, `/#/post/19` → `index-post-19`. In a local folder, `#/queue` is a route of
  `index.html` and `app.html#/queue` one of `app.html`. Two pages never share a folder (the second gets
  `-2`).
- **A login or a key:** `--cookie name=value` (repeatable) is set for the site's address before the first
  request; `--header 'Name: value'` (repeatable) goes with every request the page makes, including to
  other sites such as font hosts, so prefer `--cookie` for a secret. Then the key need not be in the address.
- **Secrets are hidden:** the values of address parameters named `k`, `key`, `token`, `auth`, `sig`,
  `signature`, `secret`, `password`, `api_key`, `apikey`, `access_token` and `session`, and the cookie and
  header values given, show as `•••` (`?k=•••`) in everything `dk shots` prints and saves, even where the
  page repeats them itself (a console message), and never become part of a folder name. Short plain
  words (a cookie `theme=dark`) are left as they are.

## S · The design system

| ID | Level | Finds |
|---|---|---|
| S1 | WARN | A site with two or more pages and no `.designkaro/system.md`, or pages that load different token files. |
| S2 | WARN | Two pages with different header or footer markup (compares the first `<header>` and last `<footer>` of each page, ignoring the current-page marker). |
| S3 | WARN | One fact, one wording: different phone numbers, different opening hours for the same days, different prices for the same item (table rows, select options, cards), or buttons to the same link with different labels. | Say each fact one way, everywhere. |
