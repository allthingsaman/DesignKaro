---
look: graphite
motion: quiet
stack: html
tokens: css/tokens.css
---
# Design system: logline

## Look
Graphite: graphite paper, light ink, one amber signal, IBM Plex Sans for everything, IBM Plex Mono for
commands and terminal output.
Changes from the look: four host colours added for the terminal samples (`--host-1` to `--host-4` in
`css/tokens.css`, with a `dk-allow-file T7` saying why the palette is larger). They exist only because logline colours each host's lines; they are
used on host names in terminal samples, the feature list and the diagram, nowhere else. `--host-1` is
the accent.

## Type
- Headings: Plex Sans 600. The h1 is the one display line (`--step-6`); section heads are h2 at
  `--step-4`; plan names in the pricing table at `--step-2`, prices at `--step-3`.
- Text: Plex Sans 400, `--step-0` (16px), measure 68ch.
- Mono: Plex Mono 400 for commands and output, 500 for the wordmark and the prompt. Terminal text at
  `--step--1` on phones, `--step-0` from 60rem.
- Numbers in the pricing table: tabular figures.

## Colour
- Page `--bg`. Terminals and the diagram boxes sit on `--bg-2` (dark surfaces get lighter as they
  rise, never darker than the page), their title bars on `--bg-3`.
- Accent: the one main button per screen (Install in the header, Start a Team trial in pricing), the
  `$` prompt, the current host colour 1. Links underlined in `--text`, amber on hover.
- Band (`--band`, same as `--bg-2` in Graphite): the closing install section.

## Layout
- Container 75rem; 12-column grid on desktop, one column under 40rem.
- Sections: `0.6 × --section` above and below each, so two sections sit one `--section` apart with a
  hairline rule in the middle (base.css's full `--section` on both sides doubled the gap). The hero
  runs straight into the commands section (no rule), the install band gets `0.8 × --section`.
- Header: wordmark `logline` in Plex Mono left, links Commands · Pricing · Docs · GitHub, one "Install"
  button. Not sticky. Phones: wordmark and Install on one row, the links on a second row.
- Footer: wordmark, licence and language line, links once (Docs, GitHub, install script, pricing).
  No copyright line until the holder's name is known.

## Components
- `.term`: a terminal sample. `<figure>`, a title bar naming the command and saying "Sample output",
  then the lines: from 40rem a two-column grid (host name, message); on phones the host name runs
  inline with a hanging indent, so long lines wrap instead of scrolling. Flags with hyphens sit in
  `.nw` spans so they never break.
- `.cmd`: one copyable command (prompt, command, Copy button). The Copy button exists only with
  JavaScript (`.js` on `<html>`).
- `.hostlist`: the feature list set like logline output (a host-coloured name column, then the line).
- Pricing: a real `<table>` with the plans as rows (plan · price · includes · action), Team on
  `--bg-2` and the only accent button. Plans-as-columns was tried first: with most per-plan features
  unknown it was half slots, and on phones it scrolled sideways with Team cut off. Rows stack on
  phones (under 48rem each row is a block).
- Slots: `data-slot` with a description. Block slots use base.css; link slots (`.btn[data-slot]`, no
  `href`) keep the button and get a dashed edge.

## Motion
Quiet: hover and focus states; one reveal: the hero terminal's lines arrive once, 60ms apart (base.css
`[data-reveal]` under `.motion`); nothing on scroll.

## Voice
Plain, exact, a little dry, like a good man page. Uses the user's own words for the features. Commands
shown exactly as given. No exclamation marks, no invented numbers.

## Pages
- index.html: header · hero (headline, one line, install commands, the `tail` session) · commands
  (`search` and `--json | jq` side by side) · no agent (diagram + feature list) · logline Cloud pricing
  table · install band · footer
