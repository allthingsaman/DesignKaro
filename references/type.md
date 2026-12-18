# Type

Type is most of what a visitor sees. Good type alone makes a site look designed; default type alone makes
it look generated.

## Choosing faces

- **Two families at most:** one for headings (display), one for text. One family for both is often the
  most elegant choice (Gallery, Meridian, Signal, Graphite). A third, monospace, only when the site shows
  code; a separate interface face only when the text face is a serif made for reading (Monograph).
- **Pairing by contrast, not by similarity:** a high-contrast serif with a geometric or grotesque sans
  (Ivory: Bodoni Moda + Jost); a sturdy serif with a plain sans (Ledger); a soft serif with a warm sans
  (Clay). Two similar sans-serifs side by side looks like a mistake.
- **Avoid the generator defaults** as the main face: Inter, Roboto, Poppins, Montserrat, Open Sans,
  Lato, Nunito, Raleway, Space Grotesk, Space Mono, DM Sans, DM Serif, Plus Jakarta Sans, Outfit, Geist,
  Sora, Urbanist, Syne, Playfair, Cormorant, Lora, Crimson, Newsreader, Fraunces, IBM Plex, Instrument
  Sans/Serif. They are fine fonts; they are also what every AI page reached for by 2026. A brand that
  already uses one keeps it (`dk-allow F2` with the reason).
- **A subject association is never the reason** for a face ("books → serif", "tech → mono"). The reason
  is the business's own voice: its signage, its print, its products, the feeling it wants.
- **Where to look instead:** the looks' cards (each names its pairing and why), then Google Fonts and
  Fontshare beyond the first page of results. Check every new face for its weights, its numerals and, for
  Indian audiences, a Devanagari companion. Rotate: the same face on every site is its own tell.

## Hindi and other Devanagari text

- Faces that set Devanagari and Latin together: **Mukta**, **Hind**, **Rozha One** (display), **Tiro
  Devanagari Hindi** (serif), **Noto Sans / Noto Serif Devanagari**, **Yatra One** (display, informal).
- Mark Hindi passages `lang="hi"` (Marathi `mr`) so the browser picks the right shapes and screen
  readers read them correctly.
- Devanagari needs more line height (1.6 to 1.75) and a size about 5 to 10% larger than Latin at the
  same visual weight. Never letter-space Devanagari: it breaks the headline bar (shirorekha).
- Bilingual headings: the Hindi line and the English line at related sizes (same size, or English one
  step smaller), never squeezed into one line.
- Hinglish (Hindi words in Latin letters) is set like English.
- **The rupee sign (₹)** is missing from many display faces (Caprasimo, Grenze Gotisch and others):
  the browser then draws it in a fallback face that does not match. Look at every price in the
  screenshots; where the display face lacks it, set the ₹ (or the whole price) in the text face, which
  usually has it. The same goes for other symbols the site needs (€, ½, →).

## The scale

`dk init` writes `--step--1` to `--step-6`: a modular scale that grows with the screen (a smaller
ratio on phones, a larger one on desktop). Use it, do not invent sizes.

- `--step--1` captions, labels, legal · `--step-0` body · `--step-1` lead text, small headings ·
  `--step-2` h3 · `--step-3` large h3 / small h2 · `--step-4` h2 · `--step-5` h1 · `--step-6` one hero
  display line per site, at most: short lines (about 5 words per line, 3 lines at most, broken by hand
  at natural pauses); a longer sentence hero uses `--step-5`.
- One display size per page used once; most section heads at `--step-4` or `--step-3`.
- Contrast by extremes: a light display (300 to 400) beside regular text, or a heavy display (700 to
  800) beside light text. Three weights across the site at most.

## Setting text

- **Body:** 16px or more (the looks use 16 to 19), line height 1.5 to 1.7, measure 55 to 75 characters.
  `--measure` is set in `em` for each look's text face (measured, about 66 characters). Do not use `ch`
  for the measure: `1ch` is the width of a zero, wider than an average letter, so `66ch` gives 80 to 95
  characters in most faces.
- **Headings:** line height 0.95 to 1.15, `text-wrap: balance`, sentence case. Negative tracking only on
  large display sizes (`--tracking-display`), never on body text.
- **Numbers:** `font-variant-numeric: tabular-nums` in tables, prices and times; lining figures in
  headings.
- **Punctuation:** real quotes (“ ” ‘ ’), apostrophes (’), en dashes for ranges (9–5), the multiplication
  sign (×), non-breaking spaces between a number and its unit (12&nbsp;km). Avoid em-dash habits.
- **Emphasis:** weight or italic in running text; never a single italic word inside a roman heading,
  never underline for emphasis, never all-caps paragraphs.
- **Labels:** in the body face (or the look's interface face, where it has one, as Monograph does),
  sentence case, a step smaller; no tiny spaced capitals.
- **Links in text:** underlined (1px, offset 0.2em); colour change on hover.
- **Widows and orphans:** `text-wrap: pretty` on paragraphs; a `&nbsp;` between the last two words of a
  short headline when it breaks badly.

## A name set edge to edge

For a poster look (Slab, Signal, Reel) or a sign-off at the foot of a page: the name in the display face,
exactly as wide as its box. A `vw` size is a guess (every face and every name is a different width), so
it overflows on one screen and falls short on the next. Measure it instead:

```html
<p class="fit"><span>Sunrise Bakery</span></p>
```
```css
.fit { white-space: nowrap; line-height: 0.9; font-size: 9vw; }   /* a guess on the small side, until measured */
.fit > span { display: inline-block; }
```
```js
// Each .fit line as wide as its box: set it at a probe size, measure, scale, and measure again until it
// fits (faces with optical sizes change shape with the size, so one pass is not enough). Again when the
// fonts arrive and when the box changes width.
function fit(box) {
  const text = box.firstElementChild, room = box.clientWidth - 1;   // a pixel inside; keep padding off .fit
  if (room <= 0) return;
  const max = innerHeight * 0.6;                                    // a short name stops at 60% of the window's height
  let size = 100;
  for (let pass = 0; pass < 5; pass++) {
    text.style.fontSize = size + "px";
    const w = text.getBoundingClientRect().width;
    if (w <= room + 1 && (w >= room - 1 || size >= max)) break;
    size = Math.min(size * room / w, max);
  }
}
const boxes = document.querySelectorAll(".fit");
const widths = new WeakMap();
const ro = new ResizeObserver((entries) => entries.forEach((e) => {
  const w = Math.round(e.contentRect.width);
  if (widths.get(e.target) !== w) { widths.set(e.target, w); fit(e.target); }   // height changes do not refit
}));
boxes.forEach((b) => ro.observe(b));
document.fonts.ready.then(() => boxes.forEach(fit));
```

- Letter-spacing in `em`, never `px`, so it scales with the size. The letters' side bearings leave a hair
  of space at each end; that is right.
- Only for a short name or a word or two, once per site. It is the brand, not a heading: give the page
  its real `<h1>` elsewhere, or make this the `<h1>` if it is the name.
- Without JavaScript the `vw` guess shows, so keep that guess a little small rather than too wide.
- Checked in Chrome with three faces (one with optical sizes) at 1440 and 390 pixels wide and after a
  resize: always 1 to 2 pixels inside the box, never past it.

## Loading fonts

- Google Fonts: `preconnect` to fonts.googleapis.com and fonts.gstatic.com, one stylesheet link with all
  families, `display=swap` (the `dk init` output does this).
- Load only the weights you use (four at most in total). Variable fonts: request the range you use.
- For speed and privacy, self-host: download the `woff2` files, write `@font-face` rules with
  `font-display: swap` and `unicode-range`, and `preload` the one file the hero headline uses.
- Pick fallbacks with similar width (`size-adjust` on a fallback `@font-face` if the shift is large) so
  the page does not jump when the web font arrives.
