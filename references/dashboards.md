# App screens: dashboards, admin, settings, tools

A screen someone works in, not one they read. Signals: the user says app, dashboard, admin, console,
settings or tool; the screen sits behind a sign-in; it is made of tables, forms and controls. The bar is
earned familiarity: someone fluent in the category trusts it at once, and the tool disappears into the
task. A classy tool is quiet, dense where the work is, and honest about every number it shows.

## What changes from a marketing page

- **Steps aside:** page shapes (`dk deal`), the hero and the fold, word budgets, section rhythm
  (`--section`), photographs, entrance reveals.
- **Stays:** the whole floor. Tokens, contrast, focus rings, every state, labels, one `h1` per screen
  (the screen's title, set small), landmarks, no AI tells, no invented figures.
- **The look lends** its palette, faces, radius and surfaces, never its layout or ornament. One family
  is often right; a plain sans or `system-ui` is fine for a tool (`dk-allow F2` with the reason). The
  display face never goes on labels, buttons or data.
- **Type is fixed, not fluid:** override the fluid `--step-*` with fixed rem steps at a ratio of 1.125
  to 1.2. Running text (help, descriptions, empty states) stays at 16px; table cells, labels and metadata may use `--step--1` (14px in most looks),
  never under 13px. Three sizes carry most screens: title, body, small.
- **Motion level `still`** (`motion.md`): state changes at `--dur-1` and `--dur-2`, nothing orchestrated.
- **Colour is restrained:** `--accent` marks the primary action, the current place and focus; `--bg-2`
  carries sidebars, toolbars and panels. Write the screen into `system.md`:
  `Screen · invoices table with a filter row · states: loading, empty, error`.

## Density and hierarchy

- **Controls 32 to 40px tall** in dense regions, each with a 44px hit area (`::before` with `inset:
  -6px`), and 44px tall under `@media (pointer: coarse)`.
- **Rows:** 40px by default, 32px compact. Offer a density switch only when people asked for one.
- **Space:** `--space-2xs` to `--space-l` inside panels, `--space-xl` between regions. One container
  recipe for the whole app, and one way to show elevation: a hairline (`--line`) or a surface step
  (`--bg-2`), never border plus shadow plus tint (`ai-tells.md` § 5a).
- **Measure binds prose, not data:** a table may run the full width; help text keeps `--measure`.
- **The signature is the work object** the tool is known by (the ledger, the queue, the timeline,
  the schedule), set first and biggest. Not a greeting above four stat cards.

## Navigation

- **Top bar** for up to about seven destinations. **Sidebar** (14 to 17.5rem) only past that, or when
  people switch sections all day. Under 60rem the sidebar becomes a drawer behind a "Menu" button
  (`interactions.md`).
- **Current place:** `aria-current="page"`, weight plus a `--bg-3` fill. No accent bar glued to the
  left of a rounded item.
- **Depth:** breadcrumbs past two levels; tabs only for parallel views of one object; a command palette
  (Ctrl/⌘ K) in large tools, never the only way to reach something.
- **State lives in the URL:** filters, sort, tab and page, so Back, reload and a shared link all work.
- A skip link to `main`, first in the body.

## Tables

```html
<div class="table-wrap" role="region" aria-label="Invoices" tabindex="0"><table>
  <caption class="visually-hidden">Invoices, newest first</caption>
  <thead><tr>
    <th scope="col" aria-sort="descending"><button type="button" class="sort">Date</button></th>
    <th scope="col">Client</th><th scope="col" class="num">Amount (₹)</th><th scope="col">Status</th>
  </tr></thead>
  <tbody><tr><td><time datetime="2026-11-24">24 Nov 2026</time></td><td>…</td><td class="num">…</td><td>…</td></tr></tbody>
</table></div>
```
```css
.table-wrap { max-block-size: 70svh; overflow: auto; border-block: var(--rule) solid var(--line); }
.table-wrap th { position: sticky; top: 0; z-index: var(--z-raised); background: var(--bg); }
.num { text-align: end; font-variant-numeric: tabular-nums; }
```

- **Numbers right-aligned** with tabular figures, the same decimals down a column, the unit in the
  header, not in every cell. Text and dates left-aligned; a header aligns with its column.
- **Format with the locale:** `Intl.NumberFormat('en-IN')` gives 12,34,567 and `₹4,12,000`; one date
  format across the app.
- **Sticky header:** it sticks to the nearest scrolling ancestor, so either the wrapper scrolls (as
  above) or nothing between the table and the page has `overflow` set. Wide tables also pin the first
  column (`position: sticky; left: 0`).
- **Sorting:** a button inside the `th`, `aria-sort` on the one sorted column, an arrow for direction,
  the default sort stated in the caption.
- **Row actions** in the last column: a visible link, or a "More" button that keeps its visible word in
  its name (`More<span class="visually-hidden"> for invoice 1042</span>`). Row hover (`--bg-2`) only inside `@media (hover: hover)`.
- **Selection:** a checkbox column; a bar appears with "3 selected" and the bulk actions.
- **Paging:** "Showing 1–50 of 1,284" with pages or "Load more". No infinite scroll in a tool.
- **Long text wraps;** truncate only IDs and hashes, with a copy button beside them.
- **Phones:** scroll inside the wrapper with the first column pinned, or under 40rem turn each row into
  a small record (`<dl>`) when people read rows one at a time.

## Four states for every region that loads data

| State | What it shows |
|---|---|
| Loading | a skeleton in the shape of what is coming, after about 300ms (no flash on fast loads); `aria-busy="true"` on the region |
| Empty | first use: what belongs here and the one action that fills it ("No invoices yet. Create the first invoice"). Filtered to nothing: what was searched and a way out ("No unpaid invoices in March. Clear filters") |
| Error | what broke, what to do, a Retry button; keep the last good data on screen with a "not updated since 10:42" note |
| Full | the data |

A build that draws only the full state has drawn a quarter of the screen. On an existing app, draw the
states its code can reach and list the rest for the owner.

## Filters and search

- One row of filters above the table: a search field, native selects, a segmented choice for two to
  four options, a date range with presets (Today, Last 7 days, This month).
- Applied filters as removable chips with "Clear all"; the count in a `role="status"` line ("124
  invoices"), updated once the input settles (250ms debounce), never per keystroke.
- `/` focuses search when focus is not in a field; show the hint in the placeholder.
- A side panel of facets only past about five filters.

## Cards, figures and charts

- **A card is a true summary that links to its detail.** A mosaic of cards is not a layout.
- **A figure answers a question:** the number, its label, unit and period, and a comparison that was
  really measured ("₹4,12,000 in November, 8% more than October"). Two to four at the top, at most.
- **The dashboard bar:** one lead figure, one chart that explains it, one table to act on. Fewer,
  truer figures beat a wall of them.
- **Charts sit beside the data they summarise,** titled with the takeaway (`charts.md`).

## Status colours

Add status tokens to `tokens.css` under the look's block with a comment, in the look's lightness and
chroma range, with dark values too (`dark-mode.md`): `--ok`, `--warn`, `--error` (`/* dk-allow T7:
status colours for the order table */`). Then:
- **Always a word, and an icon or shape:** "Paid", "Overdue 12 days". A coloured dot alone fails.
- Badge text stays `--text` on a tint (`color-mix(in oklch, var(--error) 14%, var(--bg))`); the icon
  or dot needs 3:1 against its background, the text 4.5:1.
- **Colour only what needs attention.** "Active" is plain text; a rainbow of pills is noise.
- If the accent is red, errors lean on the icon and the word, and the accent stays off status.

## Keyboard

- Tab order follows the layout; Esc closes the topmost layer; arrow keys move inside tabs, menus and
  lists (one tab stop per group, `interactions.md`).
- Shortcuts: `/` search, Ctrl/⌘ K palette, `?` lists them. Single-key shortcuts only when focus is
  outside fields, and with a way to turn them off (WCAG 2.1.4).
- A real data grid (`role="grid"`) only when cells are edited in place; otherwise a plain table.
- After a delete, focus moves to the next row; after a dialog, back to its opener.
- **Undo over confirm:** reversible actions run at once with Undo for 5 to 10 seconds; irreversible
  ones ask, and the person types the name of what is being destroyed.

## Settings and form-heavy screens

- Sections listed on the left on desktop (anchor links), stacked on phones.
- Pick one saving model per screen: each field saves by itself with a "Saved" status beside it, or one
  Save button per section. Warn on leaving only when something is unsaved.
- Field width hints at the answer (a PIN code field is short). Inline editing before a modal.
- Destructive actions last, in their own section, with the confirm rule above.

## Phones and narrow windows

Tools are used on desktops but must work at 360px: the work object first; the sidebar as a drawer;
toolbars keep the main action and fold the rest into "More"; a list-and-detail split becomes two
screens with a back link. Reorder, never remove a function.

## App-UI tells, and what to do instead

- **Card mosaic of KPIs**, bento tiles of stats → two to four real figures in a row, then the table.
- **Decorative KPIs:** pastel icon circles, green "+12.5%" arrows nobody measured, sparklines that say
  nothing → the figure with its real comparison, or nothing.
- **Gradient area charts, glowing lines, donut walls, gauges** → `charts.md`.
- **Avatars everywhere:** generated faces in every row, "+5" stacks → names as text; real photos only
  when people uploaded them.
- **"Welcome back, Sarah 👋"** above the fold → the screen's title and the thing they came to do.
- **The template sidebar:** twelve icons, a purple active pill, an "Upgrade" card → a plain list,
  current place marked, the plan in settings.
- **Every row a card** → a table. **Rainbow status pills** → colour only for attention.
- **Dark neon by default** → light or dark from where and when it is used (`dark-mode.md`).
- **Shipped sample data** ("Acme", "John Doe": `dk check` C2) → the product's real data, or a
  sample clearly labelled "Sample data" in a mock-up only.

## What the tools do with app screens

- `dk check` treats a page whose `<main>` holds under 80 characters and loads a script as an app
  shell: it does not FAIL the missing `<h1>` (A5), and the small-text WARN (F3) runs only when some
  page carries 200+ characters of its own text. Every other check binds; still give the rendered
  screen its `h1`.
- `dk shots <running URL> --pages /invoices,/settings` works on any app the browser can open; a
  single-page app's routes go by fragment (`--pages '#/,#/queue,#/settings'`, saved as `index`,
  `index-queue`, `index-settings`). It cannot sign in through a form: pass the session or access key with
  `--cookie name=value` or `--header 'Name: value'` (never a key in the URL; secret values are hidden in
  everything it prints and saves), or use a local build with a test account. R2 (hero below the fold)
  does not apply to a tool. R4 (JavaScript off): render the shell on the server where the stack allows;
  otherwise a `<noscript>` line saying the app needs JavaScript turns it into a warning to explain at
  hand-over.
- After changing an app's CSS or JS, its users still have the old files open or cached: make the asset
  addresses change with the files, and keep API changes backward compatible (`existing-site.md` § 5).

*Origin: adapted from Hallmark (MIT, Copyright (c) 2026 Hallmark contributors), references/flow.md
"App screens", data-viz.md "The dashboard bar" and interaction-and-states.md.*
