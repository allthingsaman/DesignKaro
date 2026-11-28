# Libraries: current facts

The few libraries DesignKaro may reach for, with the facts a designer's code most often gets wrong.
Versions and dates were checked against the npm registry, the official docs and MDN's browser data on
**28 November 2026**. Pin the exact version you install (`dk check` M6 warns on unpinned CDN URLs); if
the current version is far past the one here, read its changelog first.

**The rule before any of them:** CSS and the platform first; a library only when it does what CSS
cannot, at the site's motion level (`motion.md`; `dk check` M14 warns when GSAP, Lenis or Motion
appear at `quiet`). Menus, dialogs, tabs and carousels without libraries: `interactions.md`. GSAP
(3.15.1): `gsap.md`. Bundle sizes other than Motion's are left out: measure what you ship (`dk shots` R11).

## The platform (no library)

| Feature | Chrome | Safari | Firefox | Use |
|---|---|---|---|---|
| View Transitions, same page (`startViewTransition`) | 111 | 18 | 144 | SPA route changes |
| View Transitions, between pages (`@view-transition`) | 126 | 18.2 | 162 | multi-page sites (`page-transitions.md`) |
| `view-transition-class`, `:active-view-transition-type()` | 125 | 18.2 | 144 / 147 | grouping, back and forward |
| Scroll-driven animation (`animation-timeline: view()`) | 115 | 26 | 159 | the CSS scroll effects in `motion.md`, inside `@supports` |
| Popover, `commandfor` buttons, anchor positioning | 114 / 135 / 125 | 17 / 26.2 / 26 | 125 / 144 / 147 | menus, dialogs, tooltips without script |
| WebGPU | 113 (Linux: drivers) | 26 (macOS 26+, iOS 26) | 141 Windows; macOS 26 on Apple Silicon | three.js only (below) |

## Motion for React · `motion` 14.14.0 (13 Nov 2026)
```
npm i motion@14.14.0        import { motion, MotionConfig, LazyMotion, domAnimation } from "motion/react"
```
- The package is `motion`; `framer-motion` still publishes the same versions under the old name. New
  code imports from `"motion/react"`; leave an existing project's `framer-motion` imports alone.
- **`<MotionConfig reducedMotion="user">` at the app root.** The default is `"never"`, so nothing
  respects the setting until you set it; with `"user"`, transform and layout animations stop, opacity and
  colour still run. (`dk check` M3 recognises this switch.)
- **Smaller bundle:** `<LazyMotion features={domAnimation}>` with `import * as m from "motion/react-m"`
  and `<m.div>`: about 5 KB on first render against about 43 KB for `motion.div`; `domMax` adds drag and
  layout animation; `strict` makes a stray `motion.div` throw.
- Server components: `import * as motion from "motion/react-client"`; plain JS: `import { animate, scroll, inView } from "motion"`.
- v13 (Aug 2026) dropped the optional `@emotion/is-prop-valid` (pass `<MotionConfig isValidProp>` if you relied on it); v14 removed internals only.
- **Rule:** an existing React project that uses it, or a cinematic React site; springs with `bounce: 0`. At `quiet`, CSS does it.

## Lenis · 1.3.29 (26 Nov 2026)
```
npm i lenis@1.3.29          import Lenis from "lenis"; import "lenis/dist/lenis.css";
```
- The package is `lenis` (`@studio-freight/lenis` is deprecated, stuck at 1.0.42). React: `lenis/react` (`ReactLenis`).
- `new Lenis({ autoRaf: true })` runs its own loop; with GSAP leave `autoRaf` off and drive it from
  `gsap.ticker` (`gsap.md` § Smooth scrolling).
- `respectReducedMotion` defaults to `true`: under reduce, smoothing stops and jumps are instant. Keep it.
- `anchors: true` handles in-page links; `data-lenis-prevent` on scrollable menus, dialogs and code
  blocks so they scroll natively (or `allowNestedScroll: true`).
- **Rule:** cinematic sites with a GSAP scroll story only; never on tools, docs or shops.

## Tailwind CSS · 4.3.5 (6 Nov 2026)
```
npm i tailwindcss@4.3.5 @tailwindcss/vite@4.3.5    (or @tailwindcss/postcss, @tailwindcss/cli; Next.js: @tailwindcss/turbopack since 4.3.4)
```
```css
@import "tailwindcss";
@import "./tokens.css";
@import "./base.css" layer(base);     /* unlayered, base.css would beat every utility */
@theme inline { --color-bg: var(--bg); --color-text: var(--text); --color-accent: var(--accent); --font-body: var(--font-body); }
```
- **CSS-first config:** no `tailwind.config.js` is created or read by default; an old one loads only
  with `@config "./tailwind.config.js";`. `@tailwind base/components/utilities` are gone.
- **v3 habits that are now wrong:** `shadow-sm` is `shadow-xs` (and `shadow` is `shadow-sm`), `rounded-sm`
  is `rounded-xs`, `outline-none` is `outline-hidden`, `ring` is `ring-3` (bare `ring` is 1px);
  `bg-opacity-*` is gone (write `bg-black/50`); `border` defaults to `currentColor`; `hover:` applies
  only on devices that can hover; important goes last (`flex!`); variables are `bg-(--brand)`.
- **Never name tokens `--spacing-<name>` in `@theme`:** `max-w-*`, `w-*`, `p-*` and `gap-*` read that
  namespace (the `max-w` lookup order is `--max-width`, `--spacing`, `--container`), so
  `--spacing-xl: 40px` turns `max-w-xl` into 40px.
- New: 4.1 (Apr 2025) `text-shadow-*`, `mask-*`, `pointer-coarse`, `noscript:`, `user-invalid`, `@source not`/`inline()`;
  4.3 (May 2026) `scrollbar-*`, `@container-size`, `zoom-*`. Browsers: Safari 16.4+, Chrome 111+, Firefox 128+.
- **Rule:** only when the project uses it or the user asks (`stacks.md`); the tokens stay the source;
  never the default palette (`indigo-500` and friends).

## shadcn/ui · CLI `shadcn` 4.23.1 (25 Nov 2026)
```
npx shadcn@latest init        npx shadcn@latest add button        (new app: npx shadcn@latest init -t vite)
```
- **Base UI is the default** for new projects since July 2026; `init -b radix` keeps Radix. Existing
  projects are not migrated. `--preset <code>` applies a preset built at ui.shadcn.com/create.
- Theming is CSS variables in `globals.css`: light in `:root`, dark in `.dark`, values in OKLCH, mapped
  to utilities in `@theme inline` (`--color-primary: var(--primary)`). `--radius` (default `0.625rem`)
  scales every other radius. Charts read `--chart-1` to `--chart-5`; the sidebar has its own `--sidebar-*`.
- **Map the look onto their names, never a second set:** `--background: var(--bg)`, `--foreground:
  var(--text)`, `--primary: var(--accent)`, `--primary-foreground: var(--on-accent)`, `--muted` and
  `--accent: var(--bg-2)`, `--muted-foreground: var(--text-2)`, `--border` and `--input: var(--line)`,
  `--ring: var(--focus)`. shadcn's `--accent` is a hover surface, not DesignKaro's signal colour.
- **Rule:** when the project already uses it; restyle through the variables, fix states and tells in the source component.

## Lottie · `@lottiefiles/dotlottie-wc` 0.12.2
```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@lottiefiles/dotlottie-wc@0.12.2/dist/dotlottie-wc.js"></script>
<dotlottie-wc src="media/how-it-works.lottie" loop aria-label="How the order moves from kitchen to door"></dotlottie-wc>
```
- `@lottiefiles/lottie-player` is deprecated and unmaintained; use `dotlottie-wc` (web component),
  `@lottiefiles/dotlottie-web` 0.83.2 (`new DotLottie({ canvas, src, autoplay, loop })`) or
  `@lottiefiles/dotlottie-react`.
- The renderer is WebAssembly fetched from a CDN by default: `setWasmUrl()` to self-host it, plus
  `setWorkerUrl()` under a strict CSP. Prefer `.lottie` (zipped, smaller) over `.json`.
- **Rule:** only a real animation the owner has (an explainer, a product micro-animation). Start it
  with `play()` only when motion is allowed and it is on screen; otherwise show a still frame. Never a
  decorative loop.

## Rive · `@rive-app/webgl2` 2.55.1
```
npm i @rive-app/webgl2@2.55.1     (React: @rive-app/react-webgl2 4.41.0)
```
- Rive recommends `webgl2` for most projects (the Rive Renderer, vector feathering); `@rive-app/canvas`
  and the smaller `@rive-app/canvas-lite` (no Rive Text, Layouts, Scripting or Audio) are the 2D options.
- `const r = new rive.Rive({ src, canvas, autoplay: false, stateMachines: "main", onLoad: () =>
  r.resizeDrawingSurfaceToCanvas() })`; call `r.cleanup()` when the view goes away.
- **Rule:** an interactive state-machine animation the owner made in Rive. Same rules as Lottie: a
  poster image first, an accessible name on the canvas, paused off-screen and under reduced motion.

## model-viewer · `@google/model-viewer` 4.4.0 (9 Oct 2026)
The default 3D tool; recipe and budgets in `3d.md`. `model-viewer.min.js` (about 1 MB) bundles its own
three.js, so never load three.js beside it; `model-viewer-module.min.js` expects your own three.

## three.js · `three` 0.187.0 (r187, 30 Oct 2026)
```html
<script type="importmap">{ "imports": {
  "three": "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js",
  "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/" } }</script>
<script type="module">import * as THREE from "three"; import { OrbitControls } from "three/addons/controls/OrbitControls.js";</script>
```
- npm exports: `three`, `three/addons/*`, `three/webgpu`, `three/tsl`.
- **WebGPU:** `import * as THREE from "three/webgpu"` gives `WebGPURenderer` (falls back to WebGL 2); `await renderer.init()` before
  the first `render()`, or use `setAnimationLoop`. Import map: `"three"` and `"three/webgpu"` → `build/three.webgpu.js`, `"three/tsl"`
  → `build/three.tsl.js`. `WebGLRenderer` stays the safe default.
- **Rule:** only past the gate in `3d.md`, when model-viewer cannot do it.

## Charts
- **Chart.js** 4.6.2: `npm i chart.js@4.6.2`, `import Chart from "chart.js/auto"` (or register only the
  parts you use); CDN `…/chart.js@4.6.2/dist/chart.umd.min.js`. Canvas: give it `role="img"`, an
  `aria-label` and the data table; `animation: false` under reduced motion.
- **ECharts** 6.1.0: `import * as echarts from "echarts"`; v6 (Jul 2025) has a new default theme (legend at the bottom) and
  axis-label overlap prevention on; `echarts/theme/v5` restores the old look. `echarts.init(el, null, { renderer: "svg" })`;
  `aria: { enabled: true, decal: { show: true } }` adds a text description and patterns.
- **Observable Plot** 0.6.19 with D3 7.9.2: `import * as Plot from "@observablehq/plot"` (CDN ESM:
  `…/@observablehq/plot@0.6.19/+esm`); SVG output; `ariaLabel` and `ariaDescription` options.
- **Rule:** inline SVG first (`charts.md`); turn off every default palette, gradient and animation.

## Icons
- **Lucide** 1.83.0. Version 1 removed all brand icons (use the brand's official SVG or Simple Icons),
  hides icons from screen readers by default (`aria-hidden`; the button needs its own label), and keeps
  a UMD build only in `lucide`: `<script src="https://cdn.jsdelivr.net/npm/lucide@1.83.0/dist/umd/lucide.min.js">`
  with `<i data-lucide="menu"></i>` and `lucide.createIcons()`. ESM: `import { createIcons, Menu } from
  "lucide"; createIcons({ icons: { Menu } })`. React: `lucide-react` (defaults through `LucideProvider`);
  Vue moved to `@lucide/vue`.
- **Phosphor** (last release 2025): web `@phosphor-icons/web` 2.1.2, one stylesheet per weight
  (`…/@phosphor-icons/web@2.1.2/src/regular/style.css`, `<i class="ph ph-house">`, `ph-bold ph-house`);
  React `@phosphor-icons/react` 2.1.10 with `Icon`-suffixed names (`import { HouseIcon } from
  "@phosphor-icons/react"`), `/ssr` for server components. Weights: thin, light, regular, bold, fill, duotone.
- **Rule:** one set, one weight or stroke width. For a handful of icons, paste the SVGs inline
  (`currentColor`, `aria-hidden="true"` beside a visible label) instead of loading a whole set.

## Fonts
- **Google Fonts css2:** `https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,opsz,wght@0,8..60,400..700;1,8..60,400&family=Public+Sans:wght@400;600&display=swap`.
  Spaces as `+`; axes in alphabetical order (`ital,opsz,wght`); tuples sorted; a range (`400..700`) is
  one variable file; ranges that overlap or touch make the request fail (HTTP 400, tested); `text=`
  (URL-encoded, once per request) subsets a display line. Preconnect `fonts.googleapis.com` and
  `fonts.gstatic.com` (`crossorigin`).
- **Fontshare:** `https://api.fontshare.com/v2/css?f[]=satoshi@400,500&display=swap`. Slugs are
  lowercase with hyphens (`general-sans`); `@1` is the variable roman and `@2` the variable italic
  (tested). Files come from `cdn.fontshare.com`: preconnect it. **One link per family:** a request with
  two `f[]` returned only the first family when tested on 28 Nov 2026.

## Swiper · 14.5.0 (27 Nov 2026)
```
npm i swiper@14.5.0    import Swiper from "swiper"; import { Navigation, Keyboard, A11y } from "swiper/modules"; import "swiper/css"; import "swiper/css/navigation";
```
- v14 (Jun 2026; v13 was skipped) targets Chrome/Edge 110+, Safari 16.4+, Firefox 110+ and needs no
  code changes from v12; v12 (Sep 2025) dropped the LESS/SCSS sources (CSS only) and drew arrows as SVG.
- CDN: `…/swiper@14.5.0/swiper-bundle.min.js` and `.css`; web component `swiper-element-bundle.min.js`; React `swiper/react`.
- **Rule:** only when a carousel truly needs loops, thumbnails or synced galleries (`interactions.md`
  has the scroll-snap rail that covers the rest). Autoplay off; the Keyboard and A11y modules on.

*Origin: the Tailwind v4 and shadcn mapping notes adapt Hallmark (MIT, Copyright (c) 2026 Hallmark
contributors), references/export-formats.md, and its Fontshare line, references/fonts.md.*
