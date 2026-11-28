# Components and states

Every control is designed in all its states, works with a keyboard, and reads correctly to a screen
reader. Build from `base.css` (`.btn`, `.btn--quiet`, `:focus-visible`, `[data-slot]`) and the tokens.

## The states every control needs

| State | How it looks |
|---|---|
| default | the look's style |
| hover | one clear change: a colour step (`--bg-2`, or the accent mixed toward ink), never a jump in size |
| focus-visible | a 2px ring in `--focus`, offset 3px, appearing instantly (never animated) |
| active (pressed) | a 1px drop (`translateY(1px)`) or a darker step |
| disabled | `--bg-3` fill, `--text-3` text, `cursor: not-allowed`, and the `disabled` attribute; never opacity alone |
| loading | the label stays, a small spinner or "Sending…", `aria-busy="true"`, the button disabled |
| error | red text that passes 4.5:1, an icon or the word "Error", the message next to the field |
| success | often nothing: the result shows. Otherwise a short confirmation in a `role="status"` region |

## Buttons and links

- **One main button style** (`.btn`, the accent) and **one quiet style** (`.btn--quiet`). One main
  button per screen; everything else quiet or a link.
- Links go places; buttons do things. A link that looks like a button is fine for the main action; a
  `<div>` with a click handler is never fine.
- Height 44px at least; padding by the scale; the label two to four words; an icon only with a label.

## Forms

- A visible `<label>` for every field (placeholder text is not a label). Group related fields in a
  `<fieldset>` with a `<legend>`.
- Only the fields you need. Mark the optional ones "(optional)" instead of starring the required ones.
- The right input types (`email`, `tel`, `date`, `number` only for real numbers) and `autocomplete`
  values, so phones show the right keyboard and browsers can fill them.
- Validate on submit and on leaving a field, never on every keystroke; messages under the field, linked
  with `aria-describedby`; move focus to the first error.
- A form with no backend yet: `<form data-slot="form service for the booking requests" action="">`
  (it looks normal; `dk slots` lists it), a note at hand-over, never a fake success message. If a
  visitor submits it anyway, the script checks the fields as usual, then says plainly that online
  requests are not connected yet and gives the phone number or email to use instead.

## Navigation menu (phones)

```html
<header class="site-header">
  <a class="wordmark" href="/">Sunrise Bakery</a>
  <button class="menu-button" aria-expanded="false" aria-controls="site-menu">Menu</button>
  <nav id="site-menu" aria-label="Main">
    <ul role="list">
      <li><a href="/menu.html">Menu</a></li>
      <li><a href="/visit.html" aria-current="page">Visit</a></li>
    </ul>
  </nav>
</header>
```

- Desktop: the nav is visible and the button hidden. Phones: the button toggles the panel
  (`aria-expanded`), Esc closes it and returns focus to the button, the panel does not trap focus unless
  it covers the page (then it is a dialog).
- Without JavaScript the nav must still be reachable: show it stacked, and only hide it under a class
  the script adds.

## Dialogs and drawers

Use `<dialog>` with `showModal()`: it traps focus, closes on Esc, and has a backdrop. Return focus to the
opener on close. Open with opacity and a small translate over `--dur-3`, close at about 65% of that.
Never open one on page load (no newsletter pop-ups, no cookie walls beyond what the law needs).

## Disclosure, tabs, accordions

- FAQ and "more details": `<details><summary>` (works without JavaScript, keyboard ready).
- Tabs only for parallel views of the same thing (monthly / yearly pricing): `role="tablist"`, arrow keys
  move between tabs, one tab panel visible.
- Never hide the main content behind tabs or accordions on desktop.

## Tables

Real `<table>` with `<caption>`, `<th scope>`; numbers right-aligned with tabular figures; rules
between rows, no zebra stripes unless the table is wide; on phones, scroll inside a container with
`overflow-x: auto` and a visible edge, or stack each row as a small block.

## Cards (only when the content is a set)

A card is for a set of equal things that each link somewhere (projects, articles, products). The whole
card is one link (`<a>` wrapping or a stretched link), the image first, the title, one line, one fact.
No icons, no shadows on top of borders, no cards inside cards.

## Pricing

A table, never a row of cards with ribbons. Two shapes:
- **Plans as columns, features as rows** when every plan's features are known: the price as a number with
  its period, the action under each plan, the differences highlighted.
- **Plans as rows** (plan · price · what it includes · action) when the features are only partly known,
  or on phones: it stacks without sideways scrolling, so no plan is cut off at the edge.

The recommended plan gets the one accent button; words such as "Most teams choose this" only if the user
said so (otherwise it is an invented claim). Real prices or a slot.

## Toasts and status

Prefer showing the result in place. A toast only for things the page cannot show (saved in the
background, sent an email), in a `role="status"` region, staying 4 to 6 seconds, dismissible.

## Small things that read as care

- Browser surfaces in the look: `accent-color` (checkboxes, radios, range) and `caret-color` from the
  accent; `::selection` from the tokens (base.css does all three).
- `touch-action: manipulation` on buttons and links (no double-tap zoom delay); `overscroll-behavior:
  contain` on menus, drawers and dialogs so the page behind does not scroll.
- Placeholders show an example ("riya@example.in"), never repeat the label.
- Email and username fields: `spellcheck="false"`, `autocapitalize="off"`, the right `autocomplete`.
- The submit button stays enabled until the request starts; then it shows progress.
- Real characters: "…" not "...", "×" not "x", "–" for ranges.
- `translate="no"` on the brand name.
- Light text on a dark surface reads thinner: give it a little more line height and a slightly heavier
  weight or size than the same text on paper.

## Accessibility checklist

Landmarks (`header`, `nav`, `main`, `footer`), one `h1`, headings in order, alt text, labels, focus
order that follows the visual order, visible focus, 44px targets, no information by colour alone,
`lang` on `<html>` and on passages in other languages, no autoplaying sound, motion that respects the
setting. `dk check` (group A) and `dk shots` (R3, R7) catch most of it.
