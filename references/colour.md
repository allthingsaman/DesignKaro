# Colour

A classy palette is small and has a job for each colour. The looks are already built this way; this
file is for applying them, adjusting them and building custom ones.

## The roles

| Token | Job | Footprint |
|---|---|---|
| `--bg` | the page | most of the screen |
| `--bg-2`, `--bg-3` | alternate sections, raised surfaces, hover and pressed states | a few sections, controls |
| `--text`, `--text-2`, `--text-3` | headings and body, secondary text, captions | all type |
| `--line`, `--line-2` | hairlines between things; borders of inputs and quiet buttons | rules |
| `--accent`, `--on-accent` | the signal: the main button, links on hover, the current item, one mark | under a tenth of the page |
| `--band`, `--on-band` | one strong surface for the main call to action or a key statement | one or two sections |
| `--focus` | the focus ring | focus only |

## Rules

- **Colour only through tokens.** No hex or rgb in component CSS; `dk check` T1 finds them.
- **The accent is a signal, not a decoration.** If everything is accent, nothing is. One accent button
  per screen.
- **Contrast:** body and caption text 4.5:1 or more on its surface; large text (24px, or 19px bold) and
  interface borders 3:1. Grey text "for elegance" that fails contrast is a defect, not a style.
  `dk looks contrast tokens.css` checks the palette; `dk shots` (R3) checks the rendered page.
- **Tinted neutrals:** greys lean toward the palette's hue (warm or cool), never neutral `#888`.
- **No pure black page with pure white text** (or the reverse); use the look's near-black and off-white.
- **Photographs carry colour.** A photo-led page keeps the paper quiet so the pictures speak.
- **State colours:** errors in a red that passes 4.5:1 on the paper, always with an icon or words (never
  colour alone); success often needs no colour at all (the result is visible).

## Colours beyond the look

Some sites need a few more colours with a job: a chart's series, a terminal's host colours, a map's
categories, a status (open, closed). Add them to `tokens.css` under the look's block, with a comment
saying what they are for (`--host-1 … --host-4: one colour per server in the log samples`), keep them in
the look's lightness and chroma range, and check them against the surface they sit on. `dk check` T7
warns at more than three colour families; allow it there with the reason (`/* dk-allow T7: four host
colours for the log samples */`).

## Never

Purple/violet/indigo-to-blue/cyan/pink gradients; gradient text; neon glows; rainbow accents; a
different colour per section; translucent white panels over photos; colour used to fake depth (shadows
in colour).

## Dark mode

- Offer it only when the audience expects it or the brand is dark. A light look with a careful dark
  version (`dk init --both`) is better than a toggle nobody uses.
- Dark surfaces get lighter as they rise (`--bg` < `--bg-2` < `--bg-3`); never a card darker than its page.
- Reduce the accent's chroma slightly and raise its lightness so it does not vibrate on dark.
- Photos may need a slightly lower brightness on dark pages; never add glows to compensate.
- Test both modes: `dk shots` for light, `dk shots --dark` for dark. The full method (deriving each dark
  token, images and logos on dark, a toggle that does not flash) is in `dark-mode.md`.

## OKLCH, briefly

`oklch(L% C H)`: L is lightness (0 to 100%), C is colourfulness (0 grey, around 0.1 calm, 0.2+ loud),
H is the hue angle (25 red, 45 terracotta, 75 ochre, 100 yellow, 150 green, 185 teal, 250 blue, 300
purple). To make a colour pass contrast, move L and keep C and H. To tint a neutral, keep C under 0.03.
