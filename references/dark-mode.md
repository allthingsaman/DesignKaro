# Dark mode

A dark version is a second, equally designed rendering of the same system, not an inversion. Every
token is derived again by recipe, every contrast pair passes in both modes, and each colour keeps its
hue (or moves a few degrees at most). This file goes deeper than `colour.md` § Dark mode and agrees with it.

## Should the site have one?

- **Yes** when the audience expects it (developer tools, apps used for hours, docs, media and night-time
  venues), when the brand is dark, or when the user asks.
- **Follow the device setting by default.** Most sites need no toggle: the visitor's system already
  chose. Add a toggle for apps and docs used in long sessions, or when the user asks; a toggle on a
  five-page brochure is a tell (`ai-tells.md` § 8).
- A dark-first look (Night, Reel, Graphite) is not a dual-mode site. Only build both on purpose.
- Light or dark as the *default* comes from one sentence about where the site is used (SKILL.md § 4).

## How DesignKaro writes it

`dk init --look <slug> --both` writes the light values in `:root`, then the dark values twice: under
`@media (prefers-color-scheme: dark) { :root:not([data-scheme]) { … } }` for the device setting, and
under `:root[data-scheme="dark"]` for a toggle. `data-scheme="light"` forces light. `base.css` sets
`color-scheme: var(--scheme)`, so form controls, scrollbars and the canvas follow. Components never
change: they use the tokens, and the tokens change.

## Deriving the dark tokens

| Token | Dark value |
|---|---|
| `--bg` | lightness 15 to 20%, tinted toward the look's hue (chroma 0.008 to 0.015); never `#000` |
| `--bg-2`, `--bg-3` | 3 to 4 points lighter per step: **surfaces lighten as they rise**; a card is never darker than its page |
| `--text` | lightness 92 to 96%, tinted; never `#fff` |
| `--text-2`, `--text-3` | about 80% and 70%; `--text-3` still 4.5:1 on `--bg-3` |
| `--line` | lightness 28 to 34%, visible on `--bg-2` as well as `--bg` |
| `--line-2` | 50 to 58%, 3:1 for input borders |
| `--accent` | lightness up until it passes 4.5:1 as link text on `--bg` (usually 65 to 75%), chroma down 0.01 to 0.04 so it does not vibrate, hue kept or nudged a few degrees if the lighter colour turns muddy |
| `--on-accent` | flips to a dark ink (about 17 to 20%) once the accent is light |
| `--band`, `--on-band` | often swap: the band becomes the light ink with dark text, so the one strong surface stays strong |
| `--focus` | follows the accent; 3:1 against `--bg` and `--bg-2` |
| status and chart colours | the same move as the accent: lighter, a little less colourful |

The looks' own dark blocks follow this table (Ivory's oxblood accent goes from `oklch(40% 0.105 25)` to
`oklch(74% 0.09 40)`: lighter, calmer, a little warmer). For a custom look, start from the nearest look's dark block.

## What changes beyond tokens

- **Elevation:** shadows barely read on dark and look like glow when coloured. In the dark block set
  `--shadow: none` and let the surface step (`--bg-2`, `--bg-3`) or a `--line` hairline carry the
  layers. A menu or dialog that floats gets `--bg-3` and a 1px `--line` border. Never glows.
- **Type:** light text on a dark ground looks thinner with `base.css`'s antialiasing on some screens
  and heavier (it blooms) on others. Look at the `--dark` shots: if body text looks thin, add 0.05 to
  the line height and, with a variable face, 20 to 50 units of weight (`--weight-body` in the dark
  block); if it blooms, do the opposite. One step, never more.
- **One heading colour.** Headings in `--text`; a colour per heading that worked on paper splinters on dark.
- **Photographs:** never `filter: invert()`. A bright photo may drop a little (`filter:
  brightness(0.92)` on `[data-scheme="dark"]` and in the media query), or sit on a `--bg-2` plate so it
  reads as a print. Prefer pictures that already hold up on dark.
- **Logos and icons:** SVG with `fill="currentColor"` follows the text colour by itself. A logo that
  cannot change gets its light version, switched by CSS on the same two selectors as the tokens (a
  `<picture>` media query would ignore the toggle).
- **Screenshots of a product:** show its dark screenshots in dark mode if the product has a dark mode;
  otherwise frame the light ones on `--bg-2` with a `--line` border.
- **Transparent PNGs** with dark text or dark edges vanish on dark: check every one.
- **Charts:** marks lighter and slightly less colourful, gridlines from the dark `--line` (`charts.md`).
- **Texture:** grain specks turn light (`texture.md`).
- **Browser chrome:** two theme colours, one per scheme:
  `<meta name="theme-color" content="…" media="(prefers-color-scheme: light)">` and the same for dark.

## The toggle (only when it earns its place)

Three choices, not two: System, Light, Dark. Set the attribute before the first paint, in the `<head>`
before the stylesheets, so the page never flashes the wrong scheme:

```html
<script>try { const s = localStorage.getItem('scheme'); if (s === 'light' || s === 'dark') document.documentElement.dataset.scheme = s; } catch {}</script>
```
```html
<fieldset class="scheme" hidden>
  <legend class="visually-hidden">Colour scheme</legend>
  <label><input type="radio" name="scheme" value="system"> System</label>
  <label><input type="radio" name="scheme" value="light"> Light</label>
  <label><input type="radio" name="scheme" value="dark"> Dark</label>
</fieldset>
```
```js
const box = document.querySelector('.scheme'), root = document.documentElement;
box.hidden = false;                               // without JavaScript the control stays hidden; the device setting rules
box.querySelector(`[value="${root.dataset.scheme || 'system'}"]`).checked = true;
box.addEventListener('change', (e) => {
  const v = e.target.value;
  if (v === 'system') delete root.dataset.scheme; else root.dataset.scheme = v;
  try { v === 'system' ? localStorage.removeItem('scheme') : localStorage.setItem('scheme', v); } catch {}
});
```

Put it in the footer or the settings, not as a sun-and-moon icon in the header of a marketing site. No
animated transition between schemes.

## Stacks

- **Tailwind:** colour utilities read the tokens (`bg-bg text-text`, `stacks.md`), so the tokens switch
  and no `dark:` variants are needed. In a project that already uses `dark:`: Tailwind's default
  follows the device setting only, and `@custom-variant dark (&:where([data-scheme=dark],
  [data-scheme=dark] *));` follows the toggle only. To honour both, move those colours into tokens,
  which is the lasting fix.
- **shadcn/ui** keeps its dark values under `.dark`: map its variables to the tokens once
  (`libraries.md`) and let the tokens switch, or have the toggle set both `.dark` and `data-scheme`.
- **`light-dark()`** (Chrome 123, Safari 17.5, Firefox 120) is another way to write pairs; keep an
  existing site's method rather than mixing two.

## Testing both modes

1. `node <skill-dir>/scripts/dk.mjs shots <site> --dark` asks the browser for the dark scheme and saves
   the shots beside the light ones (`<page>-dark/`). Look at both sets; R3 measures contrast in each.
2. `dk looks contrast tokens.css` checks the palette pairs of both schemes (the `:root` values, then the
   `[data-scheme="dark"]`, `[data-theme="dark"]` or `.dark` block laid over them).
3. By hand, once: the toggle on a dark-mode computer set to Light (and the reverse), a reload (no flash),
   form fields, focus rings, the logo, every picture with transparency.

## Dark-mode tells

Inverted colours; pure black with pure white; the light accent unchanged, vibrating on black; neon
accents and glows to "make it pop"; cards darker than the page; drop shadows on dark; per-section
colours; a flash of the wrong scheme on load; white-edged images; a toggle nobody asked for.

*Origin: adapted from Hallmark (MIT, Copyright (c) 2026 Hallmark contributors), references/dark-mode.md.*
