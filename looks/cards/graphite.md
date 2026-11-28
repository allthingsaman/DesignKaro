# Graphite

Takes ideas from Hallmark's Console, Cobalt, Lumen and Terminal themes (MIT, see CREDITS.md).

## Feel

An instrument kept by careful people: a true graphite ground in three close steps, pale cool ink, one
grotesque for what a person reads, JetBrains Mono for what a machine wrote, amber for what a person
did and blue for what an instrument measured. Real code and the real interface are the pictures, and
nothing glows. It is not a neon terminal, a glass dashboard or a black page with one acid colour.

## Best for

Developer tools, APIs and SDKs, infrastructure and DevOps, observability and monitoring, security,
data platforms, open source, command-line tools, self-hosted and homelab software, docs, AI tools.

**Use it when the real material says so:** the product has real code, real command output, a real
changelog or real readings with units and times to show. A tech company with only claims has no use
for it: pick Meridian and show the product. Drawings and site work: Blueprint. Satellites: Rim.

## Type

- **Headings:** Host Grotesk 600, -0.02em, line height 1.1, sentence case; calm at size.
- **Text:** Host Grotesk 400 at 16px, line height 1.6, in `--text-2`; 600 for a strong word.
- **Labels, captions, table heads, chips:** Host Grotesk 500 a step smaller, sentence case, `--text-3`.
- **Mono:** JetBrains Mono 400 and 500 for code, output, ids, diffs, timestamps and a reading with its
  unit, always `tabular-nums`. Never a label, a head or a button.
- **Swap:** Host Grotesk (Console's face) and JetBrains Mono replace IBM Plex, now an AI default.

## Colour

- `--bg` graphite (lightness 21, not black) is most of the page; `--bg-2` panels and code wells;
  `--bg-3` hover and the selected row. `--text`, `--text-2`, `--text-3` for heads, reading and meta;
  `--line` hairlines and seams; `--line-2` control outlines and the spine of a trail.
- `--accent` amber is a person: an author, an operator, the current step, the one main button (amber
  fill, `--on-accent` text), link hover, the focus ring. Under a twentieth of a screen.
- `--cool` (extra) blue is an instrument: a reading, a trace, a version, a latency. Never a button.
  Swapping the two meanings is the look lying.
- `--band` is light (lightness 92, `--on-band` ink): one section a page turned to paper, such as the
  docs excerpt or the plans table. Diff colours (added, removed) go in as extras with a comment.

## Surfaces

- Hairline panels: 1px `--line` around `--bg-2`; panels that sit together are one surface split by
  1px seams. `--radius-1` (4px) on controls, `--radius-2` and `--radius-3` (6 and 8px) on panels.
- No shadow: depth is a lightness step. Two bands a page at most, `--bg-2` or the light band.
- Pictures are real product screens in a plain 1px frame, real code and real terminal output. A
  photograph, if any, is the hardware or the bench, black and white. No texture, no dotted grid.

## Sections without photographs

- **The session as the hero:** a real command and its real output in a `--bg-2` well, the prompt
  glyph in `--text-3`, a measured value in `--cool`.
- **A reading:** one value large in mono, its unit half size; who in amber, when in blue, why in ink.
- **The changelog as a trail:** rows on a 1px `--line-2` spine: a version, a person, a date, a line.
- **A diff or a spec table:** two versions with a plus and minus gutter, or limits in mono, ruled.

## Variants

- **Light** (the JSON's lightAlt, from Cobalt): near-white paper, code on graphite wells (`--band`),
  amber deepened to pass as text, keycap buttons on a real bottom edge (`0 3px 0 var(--line-2)`, up
  1px on hover, down on press), panels cut on two opposite corners (`corner-shape: bevel`).
- **Traffic field** (from Cobalt): characters on an 8 by 16 cell drawn from the product's real traffic
  or logs, behind the hero only, and still; Cobalt's noise and pointer lens are dropped.
- **AI or research product** (from Lumen): a real request beside its real response in one well; the
  answer streams in once. Lumen's violet ground, lowercase serif and coloured verb are not taken.
- **Command line** (from Terminal): Martian Mono for every glyph, heads wide (`font-stretch: 112.5%`),
  text narrow (87.5%), same graphite and signals; pictures as glyph grids made from a real photograph
  and the product's own text (a `<pre>` without script). Terminal's phosphor green is not taken.

## Motion

Quiet. A value changes when its source does; a panel steps to `--bg-3` on hover; a keycap travels over
`--dur-1`. The one reveal: a session or a streamed answer types itself once, line by line by
`clip-path`, when it scrolls into view; in the first screen, with reduced motion and with JavaScript
off it shows finished. A caret blinks five times and holds. A chart may draw once.

## Not the default

Near-black with one acid colour and mono everywhere is cluster 2. Graphite stays off it with a true
graphite ground, two signals that each have a job, mono only for what a machine wrote, and the light
band. Without real code, output or readings it is a dark template: choose another look.

## Never

- Neon cyan, green or purple; phosphor green on black, even in the command-line variant.
- Glow, gradients, or a dotted or blueprint grid behind the page.
- A fake dashboard, invented numbers, or code that would not run (use `example.com` with no host).
- An amber reading or a blue person; mono on a label, a head or a button.
- A page of small panels only; one value or one record a page is set large.
