# Ledger

## Feel

Trustworthy and exact: cool near-white paper, navy ink, one bottle-green signal, Source Serif 4 at a
sturdy 600 for heads, Public Sans for text, and tables that look like real documents. Small corners,
one faint shadow, a navy band for the one call to action. It reads as competent because the facts
are set out plainly (fees, steps, people, hours), not because it is grey.

## Best for

Law firms, accounting, finance and insurance, consulting and advisory, B2B services, real estate,
recruitment, the public sector.

**Use it when the real material says so:** the business has facts a client checks before trusting
it: named people and their qualifications, fees or a fee basis, a process, areas of practice,
offices and hours, documents. A firm with only adjectives gets a generic corporate page in any look,
so find those facts first. For reference tables and data pick Almanac; for a community service, Ink.

## Type

- **Headings:** Source Serif 4 600, `--tracking-display` (-0.01em), line height 1.15, sentence case,
  optical size automatic (heads take the display cut). The desktop ratio is 1.25: heads are firm,
  not loud. A section number sits in the same face as its head.
- **Text:** Public Sans 400 at 17px, line height 1.6, measure 30.5em, `--text-2`; 600 for strong.
- **Labels, table heads, captions:** Public Sans a step smaller, sentence case, `--text-3`; 600 for
  a table head.
- **Figures:** `tabular-nums` in every table, fee and date, right-aligned in columns. No mono.
- **Swaps:** none.

## Colour

- `--bg` cool near-white (lightness 98, hue 250) is the page; `--bg-2` alternate rows and wells;
  `--bg-3` pressed.
- `--text` navy ink (hue 255) for heads; `--text-2` reading; `--text-3` captions and meta.
- `--line` hairlines between rows; `--line-2` input borders and the rule under a table head.
- `--accent` bottle green (hue 160): the main button (`--accent` with `--on-accent`), link
  underlines on hover, the current item. Under a tenth of the page.
- `--band` the navy band with paper type, for the one call to action; on it the button turns paper
  with navy text (`background: var(--on-band); color: var(--band);`).

## Surfaces

- Corners: 2px on controls, 4px on wells, 6px on photographs and large panels.
- One shadow (`--shadow`, a 1px soft edge at 8%), only under something raised (a dialog, a menu, a
  fee table set apart), and never together with a border on the same element.
- Hairlines between rows and sections; most content sits on the page, not in boxes.
- Two bands a page at most: a `--bg-2` band and the navy band.
- Photographs: the real people and the real office, portraits in one consistent light and crop, real
  documents on a desk. Never stock handshakes or skylines.
- No texture.

## Sections without photographs

- **Fees or services as a table:** each service a row (what it is, what is included, the fee or its
  basis), tabular figures, the firm rule under the head; where a template would use cards.
- **The engagement as numbered steps:** a real sequence (first call, letter of engagement, the work,
  the report), each numeral in the serif, one plain paragraph each.
- **People as a directory:** name, role, year qualified or admitted, area of practice, contact, in
  ruled rows; filterable by area when the list is long.
- **The navy band:** one call to action with the facts beside it (phone, address, hours) in plain
  text.

## Variants

- **Dark (in the JSON):** navy-black paper, cool off-white text, the green lifted to lightness 75, a
  raised navy band. For a finance product used at night; most firms stay light.

## Motion

Still. Only state: a row tints on hover, a link's underline appears, a menu opens. No reveal, no
count-up.

## Never

- Stock handshakes, skylines or gavels.
- Icon-card grids for services.
- Playful colour or a second accent.
- A big figure over a one-word label ("25+ years"); a fact goes in its sentence, with its source.
- Numbers on sections that are not a real sequence or a document's clauses.
