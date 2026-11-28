# Texture

Texture is material when the business really makes or uses that material: a letterpress studio's
uncoated stock, a riso zine's ink, a cinema's ticket, an architect's technical drawing, a darkroom
photographer's film grain. It is decoration when it is there because the page felt flat. Grain on
everything, and paper texture on a cream page, are two of the most generated looks of 2026
(`ai-tells.md` § 1a, § 5a). Default: no texture.

## The test (all three)

1. **It is this business's material:** you can point at the real thing (their print, their stock,
   their building, their film). A subject association is not enough ("bakery, so paper").
2. **The look or the brand names it,** and `system.md` says where and why.
3. **The page still works without it:** turn it off and nothing is lost but a little touch.

Fake paper on a software product, grain on a clinic, a dot grid behind a SaaS hero, scanlines on
anything that is not truly retro: decoration.

## The budget

- **One texture family per page:** grain, fibre, halftone, misregistration, a grid, or one edge,
  never two. A halftone that is a photograph's own treatment belongs to the photo and does not count.
- **Opacity as a token:** `--texture-opacity` at 0.08 or less page-wide, 0.15 or less on one element,
  0.05 or nothing under running text. A low-frequency fibre wash tints rather than specks and may go to
  0.12 page-wide.
- **Where:** one band, one plate, one card or the page; usually one element, not the whole page.
- **Never animated.** No drifting grain, no shimmering dots.
- **Never in the way:** `pointer-events: none` and `aria-hidden="true"` on every overlay.
- **No extra requests:** CSS or a small data-URI SVG. A photographed material (stone, linen, wood) is
  a real photograph, cropped and compressed (`imagery.md`), never imitated in CSS.
- **Contrast is measured on the result**, not on the flat token: run `dk shots` and read R3.

## Declaring it

In `tokens.css`, under the look's block: `--texture-opacity: 0.06; /* grain on the price band: the
shop prints its menus on uncoated stock */`. In `system.md`, under Look:

```markdown
Texture: grain on the menu band only (--texture-opacity 0.06), because the café prints its menu on
uncoated card. No texture elsewhere.
```

## Recipes

**Grain** (print, film). The colour matrix turns noise into separate specks, so it reads at a low
opacity; plain `feTurbulence` at these values is a haze nobody sees.

```css
.grain { position: relative; isolation: isolate; }
.grain::after {
  content: ""; position: absolute; inset: 0; z-index: 1; pointer-events: none;
  opacity: var(--texture-opacity); background-size: 200px 200px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 9 -4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E");
}
```
On a dark ground the specks must be light: change the first three rows of the matrix to `0 0 0 0 1`.

**Fibre wash** (uncoated paper): the same SVG with `baseFrequency='0.02'` and `numOctaves='3'`, no
speck matrix; it tints, so judge it by eye on the screenshot.

**Halftone** (a printed plate or band, never under type):
```css
.halftone { background-image: radial-gradient(var(--text) 1.5px, transparent 1.5px); background-size: 12px 12px; }
```
Dots in the ink or one spot colour, never the accent across a whole field.

**Misregistration** (riso): one focal word in the hero, never every heading. The copies sit behind the
ink, offset 1 to 3px (more reads broken, not printed); the colours are the look's own spot inks.
```css
.misreg { position: relative; display: inline-block; isolation: isolate; }
.misreg::before, .misreg::after { content: attr(data-text); position: absolute; inset: 0; z-index: -1; pointer-events: none; white-space: nowrap; }
.misreg::before { color: var(--accent); transform: translate(-2px, -2px); }
.misreg::after { color: var(--band); transform: translate(2px, 2px); }
```
```html
<h1><span class="misreg" data-text="Zine fair" aria-hidden="true">Zine fair</span><span class="visually-hidden">Zine fair</span></h1>
```

**Blueprint grid** (an architect's or engineer's real drawings, shown on that band only):
```css
.blueprint { background-color: var(--band); background-image:
  linear-gradient(color-mix(in oklch, var(--on-band) 12%, transparent) 1px, transparent 1px),
  linear-gradient(90deg, color-mix(in oklch, var(--on-band) 12%, transparent) 1px, transparent 1px);
  background-size: 24px 24px; }
```
A grid with nothing drawn on it is the empty "tech" background `ai-tells.md` names: the grid carries
the real drawing, or it goes.

**Deckle or perforated edge** (a ticket, a stamp, one element class per page):
```css
.ticket { mask-image: radial-gradient(6px at 0 50%, transparent 97%, currentColor); mask-size: 12px 24px; mask-repeat: repeat-y; mask-position: left; }
```
(A mask reads only alpha: `currentColor` is opaque, so no literal colour is needed and `dk check` T1 stays quiet.)

**Stone, wood, cloth, concrete:** a photograph of the real surface (the building's own stone, the
shop's own counter), one image used as a band or plate background, under 150 KB, with text beside it
rather than on it. No CSS imitation, no AI-generated "marble".

## Performance and access

- A data-URI SVG background is drawn once per tile: cheap. Avoid `filter: url(#noise)` on large live
  elements (redrawn on scroll), `mix-blend-mode` on page-wide overlays (forces repaints), and
  `background-attachment: fixed` (`dk check` M11 reads it as parallax).
- A page-wide overlay is one `position: fixed` pseudo-element with `inset: 0`, not one per section.
- Under reduced motion nothing changes, because nothing moves.
- Hide textures where they cost clarity:
  `@media (forced-colors: active), print { .grain::after { display: none; } }`.
- Never under small text, form fields, tables or data.

## Texture tells

Noise over the whole page "for warmth"; paper texture on a cream background with a serif (the 2026
default); fake paper, stamps or tape on a tech product; grid or dot backgrounds behind a hero with
nothing on them; two texture families on one page; animated grain; a texture that drops text below
4.5:1; a drawn monitor frame or scanlines as "retro"; CSS gradients pretending to be stone or cloth.

*Origin: adapted from Hallmark (MIT, Copyright (c) 2026 Hallmark contributors), references/texture.md
and comp.md § The medium inventory.*
