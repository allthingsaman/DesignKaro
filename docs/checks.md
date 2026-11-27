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

Files read: `.html .htm .css .scss .js .mjs .jsx .tsx .ts .vue .svelte .astro`. Skipped: `node_modules`,
`dist`, `build`, `.next`, `out`, `vendor`, `.git`, `.hallmark`, minified files (`*.min.*`) and `.designkaro/`.
In JSX/TSX/Vue/Svelte/Astro files the checker reads `className`/`class`, `style` blocks and text the same
way as HTML, as far as plain text matching allows; it never guesses about code it cannot read.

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
| T8 | WARN | Pure `#000` page background with pure `#fff` body text, or pure white on pure black in tokens. | Harsh; use a warm or cool near-black and an off-white. |

## F · Fonts and type

| ID | Level | Finds | Why / what to do |
|---|---|---|---|
| F1 | FAIL | More than two font families in use, counting `font-family` values, `@font-face` families, Google Fonts links and `@import`s. A monospace family is not counted when the page shows code. | Two families at most. |
| F2 † | WARN | An AI-default face as the main display or body face: Inter, Roboto, Poppins, Montserrat, Open Sans, Lato, Nunito, Raleway, Space Grotesk, DM Sans, Plus Jakarta Sans, Outfit, Geist, Sora, Urbanist, Playfair Display, DM Serif Display, Instrument Serif. | These are what every generator reaches for. Pick from the look's pairing, or keep the client's brand font with an allow. |
| F3 | FAIL · Floor | Body text under 16px: `font-size` below 16px (or 1rem) on `body`, `p`, `li`, `main` (bare, or inside `article`, `section`, `.prose`, `.content` and other reading containers), or Tailwind `text-xs`/`text-sm` on `body`/`p`. Small captions and labels (`small`, `figcaption`, `.caption`, `label`, `th`) may go to 13px. WARN "small text": paragraph or list text of 40+ characters set under 16px anywhere else (`.feature-card p`, `.footer-col p`), on sites whose pages carry their own text (not app shells a script fills); labels, captions, badges, prices, author and date lines are left alone, and 13px reads as caption size. | Readability. |
| F4 † | WARN | A `font-family` literal outside a token block (other than `inherit`/`var(...)`). | Fonts come from tokens. |
| F5 | WARN | `@font-face` without `font-display`, or a Google Fonts URL without `display=swap`. | No invisible text while fonts load. |
| F6 | WARN | More than 4 font weights or styles loaded in total. | Each weight is a download. |
| F7 | WARN | Body line length over 80 characters: a `p`/article column with `max-width` above `75ch`, or no measure at all on long-text containers. | Comfortable reading is 55–75 characters. |
| F8 | WARN | Eyebrow labels: a small element right before a heading styled `text-transform: uppercase` (or Tailwind `uppercase`), or typed in capitals, with `letter-spacing` of 0.05em or more (`tracking-wider`/`tracking-widest`; px is read against the element's own font size, 16px when unknown). Also a short label of 2+ words typed in capitals and spaced out that introduces what follows ("TRUSTED BY COFFEE LOVERS AT"). Fires when a page has two or more. | The tiny spaced-capitals kicker above every heading is a template tell. Let the heading speak. |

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

## A · Access (all Floor)

| ID | Level | Finds | What to do |
|---|---|---|---|
| A1 | FAIL | Interactive elements (`a`, `button`, `input`, `select`, `textarea`, `[tabindex]`, `summary`) on the page and no `:focus-visible` style anywhere. | Every control shows a clear focus ring. |
| A2 | FAIL | `outline: none` / `outline: 0` (or Tailwind `outline-none`, `focus:outline-none`) without a `:focus-visible` replacement on the same selector family. | Never remove focus without replacing it. |
| A3 | FAIL | `<img>` without `alt` (empty `alt=""` is fine for decoration), `<svg>` used as the only content of a link or button without `aria-label`/`<title>`. | |
| A4 | FAIL | `<html>` without `lang`; no `<meta name="viewport">`; no `<title>`. | |
| A5 | FAIL | A page with no `<h1>` or with more than one. WARN: a heading level skipped (h2 → h4). | |
| A6 | FAIL | A link or button with no text and no `aria-label`; form fields with no `<label>`, `aria-label` or `aria-labelledby`. | |
| A7 | WARN | Link text that says nothing: "click here", "here", "read more", "learn more" alone. `<iframe>` without `title`. | |
| A8 | WARN | No `<main>` landmark; no skip link on a page with a nav of 6+ links. | |
| A9 | WARN | Links that go nowhere: three or more `<a>` on a page with `href="#"`, `href=""` or `javascript:void(0)` that are not script controls (no `onclick`, `aria-controls`, `aria-expanded`, `role="button"`); lists the first few. | A footer link farm and dead social icons promise pages that do not exist. Link the real page, remove the link, or use a `<button>` for a control. |

## C · Content and copy

| ID | Level | Finds | Why / what to do |
|---|---|---|---|
| C1 | WARN | AI phrasing in visible text (case-insensitive): unlock, elevate, seamless(ly), revolutioni[sz]e, supercharge, empower, unleash, game-chang(er\|ing), cutting-edge, next-generation / next-gen, state-of-the-art, world-class, best-in-class, effortless(ly), streamline, leverage, synergy, "in today's fast-paced", "take your * to the next level", "welcome to the future", "transform your", "look no further", "whether you're a", "built for the future", "your all-in-one", "redefin(e\|ing)". | Say the plain, specific thing. |
| C2 | FAIL · Floor | Placeholder or invented proof: lorem ipsum, "John Doe", "Jane Doe", "Jane Smith", "Acme", "Globex", "Initech", "Your Company", "Company Name", "example.com" emails shown as real contact, "★★★★★" with no source, testimonial blocks with no name, a testimonial or review signed with a first name and an initial ("Priya S.", "Sarah K."). WARN: a "Trusted by / As seen in / Featured in" strip of three or more names or logos ("a logo or press strip needs the owner's permission and proof"); a strip whose items link to the articles, or that carries `data-source="…"`, passes. | Never invent people, companies or praise. A missing fact is a marked slot (`data-slot`). |
| C3 | FAIL | Emoji used as icons or decoration in headings, buttons, nav, list markers, feature cards, or any short UI text: badges, logos, labels and footer lines (text under about 60 characters, or a footer or header line). Emoji inside a long paragraph are left alone. | Use a real icon set (one family) or none. |
| C4 | WARN | Big claims in visible text: `10,000+`, `99.9%`, `5x`, `#1`, `2M+ users`, `$1B`, "50+ cities", a stat block that is only a number (`50+`, `98%`); ratings (`4.9★`, `4.9/5`, `4.9 stars`, "rated 4.9"); crowd claims ("Join thousands", "trusted by millions", "loved by"); popularity badges ("Most Popular", "Best Seller", "#1"). Never years, prices, phone numbers, dates or version numbers. | Keep only real numbers and badges, with a source; never invent them. |
| C5 | WARN | Generic calls to action as the main button text: "Get started", "Learn more", "Sign up now", "Click here", "Discover more", "Explore now". | Name the action: "Book a table", "Start a free trial", "See the menu". |
| C6 | WARN | More than two em dashes (—) in headings, or more than one em dash per 60 words of copy. | A heavy em-dash habit reads as generated text. |
| C7 | WARN | Exclamation marks in headings or buttons; more than one in the whole page. | Confidence does not shout. |

## I · Images and loading

| ID | Level | Finds | Why / what to do |
|---|---|---|---|
| I1 | WARN | The first large image on a page (the hero) has `loading="lazy"`; no `fetchpriority="high"` on it. | The hero must load first. |
| I2 | WARN | `<img>` without `width` and `height` (or `aspect-ratio` in CSS). | Stops the page jumping while it loads. |
| I3 | FAIL | Fake people and hotlinked stock: `pravatar.cc`, `randomuser.me`, `dicebear`, `ui-avatars`, `thispersondoesnotexist`, `source.unsplash.com`, `picsum.photos`. WARN: other `images.unsplash.com` / `pexels` hotlinks. | Never fake faces; use the client's photos or a marked slot. |
| I4 | WARN | A local image file over 500 KB, a video over 4 MB, or an `<img>` of a PNG photo over 200 KB. | Compress (AVIF/WebP), size to the slot. |
| I5 | WARN | A `<script src>` in `<head>` without `defer`, `async` or `type="module"`. | Never block the first paint. |
| I6 | WARN | Purely decorative 3D or canvas: `<canvas>` or a WebGL library (three, babylon, pixi, spline) on a page whose look is not set to allow 3D, or with no still-image fallback (`<img>`/`poster` inside or beside it). | 3D only when the product is 3D; always a still first. |

## R · Browser checks (`shots`)

`dk.mjs shots` opens each page in Chrome, Edge or Chromium at 1440 × 900 and 390 × 844, with motion
reduced, and with JavaScript off (`--dark` asks for the dark colour scheme). It saves the screenshots in
`.designkaro/shots/` (long pages also as screen-sized pieces, `desktop-1.png`…) and checks:

| ID | Level | Finds |
|---|---|---|
| R1 | FAIL | The page scrolls sideways at 390px or 1440px (document wider than the window); names the widest element. |
| R2 | WARN | At 1280 × 800 the hero's headline or main action is below the fold. |
| R3 | FAIL | Text below WCAG AA contrast: under 4.5:1 for body text, 3:1 for text 24px+ (or 19px+ bold), measured on the rendered colours; lists the worst five. |
| R4 | FAIL | With JavaScript off, the page shows clearly less text than with it on (under 85% of the visible characters), or a section is empty. |
| R5 | FAIL | With reduced motion, content is still hidden (elements with opacity under 0.1 that are visible with motion on after scrolling through). |
| R6 | FAIL | Console errors or failed requests (404) for the page's own files. |
| R7 | WARN | Tap targets smaller than 44 × 44 px at 390px wide (counts them, shows the first five). |
| R8 | WARN | Text cut off or overflowing its box (scrollWidth larger than clientWidth on text elements without intentional scrolling). |
| R9 | WARN | Web fonts that failed to load, or text drawn in a fallback face. |
| R10 | FAIL | Broken images (naturalWidth 0). |
| R11 | WARN | The page's total transfer over 3 MB on first load, or the hero image over 600 KB. |
| R12 | WARN | Text or pictures on the first screen still invisible 2 seconds after load (an entrance reveal waiting for a scroll that never comes). Menus, dialogs and closed parts are left out. |

## S · The design system

| ID | Level | Finds |
|---|---|---|
| S1 | WARN | A site with two or more pages and no `.designkaro/system.md`, or pages that load different token files. |
| S2 | WARN | Two pages with different header or footer markup (compares the first `<header>` and last `<footer>` of each page, ignoring the current-page marker). |
