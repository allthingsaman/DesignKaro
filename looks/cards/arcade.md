# Arcade

Origin: adapted from Hallmark's Arcade theme (MIT, see CREDITS.md).

## Feel

A games cabinet late at night: an aubergine ground, lilac-white ink, chunky Bungee capitals over a
plain Chivo, a sodium-lamp amber that leads, and a cold blue that answers as a hard shadow under
everything you can press. It is loud through colour, lettering and the push of a button, never
through drawn props. It is not a neon synthwave poster, not a pixel-art page and not a glitch effect.

## Best for

Indie games and game studios, game jams, hackathons, demo nights, launch parties, arcade bars, club
nights and meetups that happen after dark.

**Use it when the real material says so:** there is a real game or a real night to show: screenshots
of the game itself, photographs of the room with people playing, a date, a door and a price. A
software company that only wants to look fun has no use for it. For a creator or streamer, pick
Reel; for a daytime conference, Signal; for a music venue's listings, Overprint.

## Type

- **Display:** Bungee 400 (it has capitals only), untracked, line height 1.02. It sets the name, the
  hero head and one statement line, each under about 28 characters. Never a paragraph.
- **Section heads:** Chivo 900 at -0.02em, line height 1, sentence case. Bungee stays rare.
- **Text:** Chivo 400 at 17px, line height 1.6, in `--text-2`; Chivo 700 for strong words.
- **Labels, captions, table heads:** Chivo 700 at `--step--1`, sentence case, `--text-3`.
- **Figures:** a score, a date or a door price sets in Bungee at `--step-4` and up; figures in a list
  take Chivo 700 `tabular-nums`. Hallmark's Silkscreen pixel face is dropped (two families).

## Colour

- `--bg` aubergine (lightness 14, hue 300) is most of the page; `--bg-2` for wells and a quiet band;
  `--bg-3` for a hovered or pressed row. `--text` lilac-white, `--text-2` reading, `--text-3`
  captions; `--line` between rows, `--line-2` for input borders.
- `--accent` sodium amber, the lead: the main button, the cursor row, a link on hover, the focus
  ring, big figures. It passes as text on the ground; still keep it under a tenth of a screen.
- `--band` the same amber as a field, with `--on-band` (the ground colour) type; one a page.
- `--answer` (extra) the cold blue: the hard offset shadow (`--shadow`), a link's 2px underline, the
  second key in a two-way comparison. Never a fill under small text.

## Surfaces

- 2px rules (`--rule`) on wells and anything pressable, 1px `--line` between rows; 4px corners on
  every surface and control.
- Depth is printed, never blurred: the hard `6px 6px 0` blue offset on what you can press, a ground
  step on a well, and the cursor row (a list row filled amber with ground-colour type, like the
  selected line of a game menu) for the one thing a list wants chosen.
- The press surface: `.btn { background: var(--accent); color: var(--on-accent); border: 2px solid
  var(--text); box-shadow: var(--shadow); }`, beside the same surface unfilled. Inputs 52px tall.
- Two bands a page at most: a `--bg-2` band, or the amber field (never with a photograph on it).
- Photographs: the night from inside the room (hands on a stick, keys lit from below, players seen
  from behind, nobody facing the lens) and real screenshots of the game. Big and few, in a 2px
  border, in their own colour. Type never sits on a picture. No texture of any kind.

## Sections without photographs

- **The score line:** the real numbers (players, prizes, hours, the date) in Bungee at `--step-5`,
  amber and lilac-white in turn, parted by 2px vertical rules across the width.
- **Two players:** two wells side by side, one keyed amber and one blue (a top bar and the colour of
  its figures), rows matched across them for two audiences or two choices.
- **The menu:** a timetable or price list as rows on hairlines, titles in Chivo 900, times and prices
  in Chivo 700 tabular, one cursor row lit amber.
- **Statement and a working control:** one Bungee line on the amber field; or a stepper built from
  the press surface, with a running total in Bungee.

## Variants

The JSON ships sodium as its one palette (dark by nature). Hallmark's other colourways keep the jobs,
a lead that fills and an answer that shadows:
- **Ember:** ground oklch(14% 0.04 312), lead oklch(66% 0.215 40), acid answer oklch(88% 0.195 115).
  The acid stays a shadow and an underline, never alone on the dark.
- **Oxblood:** ground oklch(16% 0.028 330), brass lead oklch(83% 0.15 90), answer oklch(58% 0.2 25).
Hallmark's screen dial (a grille or dot mask) is dropped: CRT textures read as a glitch effect.

## Motion

Quiet. Press physics on `--dur-1` with an ease-out, as a transform: on hover a press surface moves
1px away from its shadow, on press it slams 4px toward it, the offset shrinking in the same frame.
The cursor row lights in one step. No reveal needed; if any, photographs only, below the first screen.

## Never

- RGB-split, glitch or scanline text, or a CRT texture over anything.
- A phosphor glow, a neon edge or a soft shadow.
- Drawn joysticks, controllers, sprites or pixel characters; the night is photographed.
- Magenta and cyan as the pair, or a starfield.
- A third ink beside the lead and the answer.
- Bungee for a paragraph or for every section head.
