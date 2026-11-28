# Phones and every screen in between

Most visitors arrive on a phone. Design the phone layout on purpose; check it in the `dk shots` phone
screenshots every time.

## Rules

- **Mobile first CSS:** write the one-column version first, add columns with `min-width` queries.
  Breakpoints where the content breaks, typically `40rem` (640px), `60rem` (960px), `75rem` (1200px).
- **Fluid type and space** come from the tokens (`--step-*`, `--gutter`, `--section`); do not add font
  sizes per breakpoint.
- **No sideways scroll at 360px:** `overflow-x: clip` on html and body (in `base.css`), `minmax(0, 1fr)`
  tracks, `min-width: 0` on flex children with long words, `overflow-wrap: break-word` on headings, no
  `100vw`. `dk shots` R1 names the widest element if anything overflows.
- **Viewport height:** `svh` for full-height heroes (`min-height: 100svh`), never plain `vh` (the
  address bar makes it jump); `dvh` only for overlays that must track it.
- **Touch:** targets 44 × 44px at least, 8px apart; no hover-only information; `:hover` styles inside
  `@media (hover: hover)` when they would stick after a tap.
- **Pictures:** a portrait crop for phone heroes (`<picture>` with a `(max-width: 40rem)` source),
  `srcset`/`sizes` so phones download small files.
- **Tables:** scroll inside their own box with `overflow-x: auto` and a visible shadow or rule at the
  edge, or stack rows on phones when each row is a record.
- **Navigation:** the "Menu" button pattern (`components.md`); the main action stays visible in the
  header or right at the top of the panel.
- **Forms:** one column, full-width fields, `inputmode`/`type` for the right keyboard, labels above
  fields.
- **Sticky elements:** at most one (the header), short (56 to 64px) on phones. One exception, for sites
  whose visitors act on the spot (restaurants, trades, clinics, salons, venues): a bottom action bar on
  phones (Call · Directions · Book, the ones that apply), 56px tall plus `env(safe-area-inset-bottom)`,
  with the header then not sticky. "Directions" only when there is a real street address.
- **Safe areas:** `padding-inline: max(var(--gutter), env(safe-area-inset-left))` on full-bleed blocks
  on phones with notches; add `viewport-fit=cover` to the viewport meta only if you use it.
- **Performance on phones:** smaller images, no autoplaying video over mobile data unless it is the
  point (and then small), motion levels drop a step on small screens (`motion.md`).

## Large screens

- At 1920px and up, the container stops growing; margins grow. Never stretch text or grids edge to edge.
- Full-bleed pictures may grow, with a sensible `max-height` and `object-fit: cover`.

## Viewport meta

`<meta name="viewport" content="width=device-width, initial-scale=1">`. Never disable zoom.
