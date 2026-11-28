---
look: graphite
motion: cinematic
stack: html
tokens: css/tokens.css
---
# Design system: DesignKaro GSAP lab

The test bench for `references/gsap/`: one page per recipe file, each recipe as a working section, so
every recipe can be checked in a real browser (moving, reduced motion, no JavaScript, keyboard).

## Look
Graphite (dark only): a true graphite ground (lightness 21), light Host Grotesk, amber (`--accent`)
for what a person does or where they are: the main control on a screen, hover, the current step, the
travelling train and focus rings; blue (`--cool`) for what an instrument measured: the two counted
figures on `numbers.html`. JetBrains Mono for file names and figures set like a specification.
Changes from the look: motion raised from quiet to **cinematic**, because the lab exists to show the
cinematic recipes.

## Motion
- Cinematic, GSAP 3.15.1 from cdnjs, only the plugins each page uses, `defer`, one script per page.
- A real site spends one scroll story; this lab deliberately shows several on `scroll.html` (a pinned
  chapter, a one-at-a-time viewer, a horizontal strip), so `dk check` M14 is allowed there with a reason.
- Every effect lives inside `gsap.matchMedia()`'s `(prefers-reduced-motion: no-preference)`; pinned and
  horizontal sections also need `min-width: 40rem`. Content is hidden for an entrance only under the
  `.motion` class the page's script adds.

## Type
- Headings Host Grotesk 600; the intro page's h1 at `--step-6`, broken by hand with `<br>`; recipe
  heads h2 at `--step-4`.
- Text 16px, measure `--measure`. Figures tabular (`font-variant-numeric: tabular-nums`).
- Fonts load from one Google link as two variable ranges (Host Grotesk 400 to 600, JetBrains Mono
  400 to 500), so `dk check` F6 counts two styles.

## Layout
- Container 75rem; recipe sections `--section` apart, each with its head (what it is for, which budget
  it spends) above the demo and a short "what reduced motion and no JavaScript see" note below.
- Header: wordmark "GSAP lab" (to the index) and the eight recipe pages; on `menus.html` those links
  become the drawer that page demonstrates.

## Content
All real: DesignKaro's own looks, modes, build steps and motion rules; two physical constants with
their sources; a schematic of selected Mumbai Western line stations in their real order (not to scale).
