# Interactions: recipes for stateful UI

Plain HTML, CSS and a little JavaScript that map to any framework (in React or Vue keep the markup,
attributes and keyboard rules; let the framework hold the state). Every recipe keeps these:
- **The platform first:** `<dialog>`, `<details>`, `popover` and `commandfor` give focus handling, Esc
  and the top layer for free (MDN data, Nov 2026: popover Chrome 114, Safari 17, Firefox 125;
  `commandfor` Chrome 135, Safari 26.2, Firefox 144; anchor positioning Chrome 125, Safari 26, Firefox 147).
- **Every state** from `components.md`; hover inside `@media (hover: hover)`; the focus ring never animates.
- **Keyboard:** Tab reaches it, Enter or Space works it, Esc closes it, arrows move inside a group.
- **Reduced motion:** CSS motion inside `(prefers-reduced-motion: no-preference)`; scripts check
  `matchMedia('(prefers-reduced-motion: reduce)')` before moving anything.
- **Without JavaScript the content is all there** (panels open, nav stacked, a link to the big image);
  a control that needs script starts `hidden` and the script shows it.
- **Silent success:** the result shows in place; a toast only for what the page cannot show.
- **One component alone** also gets `<name>.states.html`: every state stacked, labelled and forced by helper classes its CSS also targets (`.btn:hover, .btn.is-hover`), checked with `dk shots`.

## Menu (phones)
Markup in `components.md` § Navigation menu, with `hidden` on the button. A panel that covers the
whole page is a dialog: use the drawer below.
```html
<style>@media (max-width: 59.99rem) { .has-menu #site-menu:not(.is-open) { display: none; } }
@media (max-width: 59.99rem) and (prefers-reduced-motion: no-preference) { #site-menu.is-open { animation: drop-in var(--dur-2) var(--ease-out); } }
@media (min-width: 60rem) { .menu-button { display: none; } }  @keyframes drop-in { from { opacity: 0; transform: translateY(-0.5rem); } }</style>
<script type="module">const btn = document.querySelector('.menu-button'), menu = document.getElementById('site-menu');
btn.hidden = false; document.documentElement.classList.add('has-menu'); const set = (open) => { btn.setAttribute('aria-expanded', String(open)); menu.classList.toggle('is-open', open); };
btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true')); menu.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('is-open')) { set(false); btn.focus(); } });</script>
```

## Dialog and drawer
```html
<button type="button" class="btn" commandfor="book" command="show-modal">Book a table</button>
<dialog id="book" aria-labelledby="book-title" closedby="any"><div class="dialog__body"><h2 id="book-title">Book a table</h2> …
  <button type="button" class="btn btn--quiet" commandfor="book" command="close">Close</button></div></dialog>
<style>dialog { padding: 0; border: var(--rule) solid var(--line); border-radius: var(--radius-2); background: var(--bg); color: var(--text); inline-size: min(36rem, 100% - 2 * var(--gutter)); max-block-size: min(85dvh, 48rem); }
.dialog__body { padding: var(--space-xl); }  dialog::backdrop { background: color-mix(in oklch, var(--text) 45%, transparent); }
.drawer { margin: 0 0 0 auto; block-size: 100dvh; max-block-size: none; border-radius: 0; }  html:has(dialog:modal) { overflow: clip; }  /* the page behind stays still */
@media (prefers-reduced-motion: no-preference) { dialog[open] { animation: dialog-in var(--dur-3) var(--ease-out); } .drawer[open] { animation-name: drawer-in; } }
@keyframes dialog-in { from { opacity: 0; transform: translateY(0.75rem); } }  @keyframes drawer-in { from { opacity: 0; transform: translateX(1.5rem); } }</style>
<script type="module">if (!('command' in HTMLButtonElement.prototype)) document.querySelectorAll('button[commandfor]').forEach((b) => b.addEventListener('click', () => {
  const d = document.getElementById(b.getAttribute('commandfor')); b.getAttribute('command') === 'close' ? d.close() : d.showModal(); }));
document.querySelectorAll('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d) d.close(); }));</script>
```
The script covers browsers without `commandfor`, and backdrop clicks where `closedby="any"` is missing. `showModal()` traps focus and makes the page inert; closing returns focus to the opener (check it once). First focus: the first field (or `autofocus`). Never on page load.

## Tabs (parallel views of one thing)
```html
<div class="tabs"><div role="tablist" aria-label="Billing period" hidden><button type="button" role="tab" id="t-m" aria-controls="p-m" aria-selected="true">Monthly</button>
  <button type="button" role="tab" id="t-y" aria-controls="p-y" aria-selected="false">Yearly</button></div>
  <section role="tabpanel" id="p-m" aria-labelledby="t-m">…</section><section role="tabpanel" id="p-y" aria-labelledby="t-y">…</section></div>
<script type="module">document.querySelectorAll('.tabs').forEach((box) => { const tabs = [...box.querySelectorAll('[role=tab]')];
  const show = (tab, focus) => tabs.forEach((t) => { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on; if (on && focus) t.focus(); });
  box.querySelector('[role=tablist]').hidden = false; show(tabs.find((t) => t.ariaSelected === 'true') || tabs[0]); box.addEventListener('click', (e) => { const t = e.target.closest('[role=tab]'); if (t) show(t); });
  box.addEventListener('keydown', (e) => { const i = tabs.indexOf(document.activeElement); if (i < 0) return;
    const j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (j !== undefined) { e.preventDefault(); show(tabs[(j + tabs.length) % tabs.length], true); } }); });</script>
```
The selected tab: `font-weight: var(--weight-strong); box-shadow: inset 0 -2px var(--accent)`. Without
script every panel shows in order, each with its own heading.

## Accordion
```html
<details name="faq"><summary>Can we bring a cake?</summary><p>…</p></details>
<style>summary { display: flex; justify-content: space-between; align-items: center; gap: var(--space-m); min-block-size: 2.75rem; cursor: pointer; list-style: none; }
summary::-webkit-details-marker { display: none; }  summary::after { content: "+" / ""; transition: transform var(--dur-2) var(--ease-out); }
details[open] > summary::after { transform: rotate(45deg); }  @keyframes fade-in { from { opacity: 0; } }
@media (prefers-reduced-motion: no-preference) { details[open] > :not(summary) { animation: fade-in var(--dur-2) var(--ease-out); } }</style>
```
`name` keeps one open at a time: only for short answers. Never animate height; the content appears and fades in.

## Toggle switch (acts at once; if it needs Save, it is a checkbox)
```html
<label class="switch"><input type="checkbox" role="switch"> Email me when a table frees up</label>
<style>.switch { display: inline-flex; align-items: center; gap: var(--space-s); min-block-size: 2.75rem; cursor: pointer; }
.switch input { appearance: none; position: relative; inline-size: 2.75rem; block-size: 1.5rem; margin: 0; border: var(--rule) solid var(--line-2); border-radius: 999px; background: var(--bg-3); }
.switch input::before { content: ""; position: absolute; inset: 2px auto 2px 2px; inline-size: calc(1.5rem - 6px); border-radius: 50%; background: var(--text-2); transition: transform var(--dur-1) var(--ease-out); }
.switch input:checked { background: var(--accent); border-color: var(--accent); }  .switch input:checked::before { transform: translateX(1.25rem); background: var(--on-accent); }</style>
```

## Select and action menus
- **A value from a list:** native `<select>` with `appearance: none`, 44px tall, a CSS chevron on its wrapper; `appearance:
  base-select` (Chrome 135, Safari 27, Firefox behind a flag) can style the open list, as an extra only.
- **Actions on a row:** a popover of links and buttons (light dismiss and Esc built in); `role="menu"`
  only if you also build arrow keys. Without anchor positioning it opens mid-screen, which still works.
```html
<button type="button" class="btn btn--quiet" popovertarget="m1042" style="anchor-name: --m1042">More <span class="visually-hidden">for invoice 1042</span></button>
<div id="m1042" popover class="pop" style="position-anchor: --m1042"><a href="…">Download PDF</a><button type="button">Duplicate</button></div>
<style>.pop { inset: auto; margin: var(--space-2xs) 0 0; position-area: block-end span-inline-start; position-try-fallbacks: flip-block; padding: var(--space-2xs); border: var(--rule) solid var(--line); border-radius: var(--radius-1); background: var(--bg-2); }
.pop > * { display: flex; align-items: center; min-block-size: 2.75rem; padding-inline: var(--space-m); }</style>
```

## Tooltip (a short name or hint, never the only place for information)
```html
<span class="tip-wrap"><button type="button" class="icon-btn" aria-labelledby="tip-csv"><svg aria-hidden="true">…</svg></button><span role="tooltip" id="tip-csv" class="tip">Export as CSV</span></span>
<style>.tip-wrap { position: relative; display: inline-flex; }
.tip { position: absolute; inset-block-end: calc(100% + var(--space-2xs)); inset-inline-start: 50%; transform: translateX(-50%); padding: var(--space-2xs) var(--space-xs); border-radius: var(--radius-1); background: var(--text); color: var(--bg); font-size: var(--step--1); white-space: nowrap; visibility: hidden; opacity: 0; transition: opacity var(--dur-1) var(--ease-out), visibility 0s var(--dur-1); }
@media (hover: hover) { .tip-wrap:hover .tip { visibility: visible; opacity: 1; transition-delay: 600ms; } }  .tip-wrap:has(:focus-visible) .tip { visibility: visible; opacity: 1; transition-delay: 0s; }
.tip-wrap.is-dismissed .tip { visibility: hidden; opacity: 0; }</style>
```
Esc adds `.is-dismissed` (removed on `pointerleave` and `focusout`); the tip stays while the pointer is
over it (WCAG 1.4.13). `popover="hint"` is newer (Chrome 151, Safari 27.3, Firefox 153).

## Toast and status
```html
<div class="toasts" role="status" aria-live="polite"></div>  <!-- in the page from the start, empty -->
<style>.toasts { position: fixed; inset-block-end: var(--space-l); inset-inline-end: var(--space-l); z-index: var(--z-toast); display: grid; gap: var(--space-xs); }
.toast { max-inline-size: 24rem; padding: var(--space-s) var(--space-m); border-radius: var(--radius-1); background: var(--text); color: var(--bg); }
.toast button { min-block-size: 2.75rem; padding-inline: var(--space-m); border: var(--rule) solid currentColor; border-radius: var(--radius-1); background: none; color: inherit; }</style>
<script>function toast(message, action) { const el = Object.assign(document.createElement('div'), { className: 'toast', textContent: message });
  if (action) { const b = Object.assign(document.createElement('button'), { type: 'button', textContent: action.label });
    b.addEventListener('click', () => { el.remove(); action.run(); }); el.append(' ', b); }
  document.querySelector('.toasts').append(el); if (action) return;
  let t = setTimeout(() => el.remove(), 5000); el.addEventListener('pointerenter', () => clearTimeout(t)); el.addEventListener('pointerleave', () => (t = setTimeout(() => el.remove(), 5000))); }</script>
```
A toast with an action (`{ label: 'Try again', run }`) stays until used. It never moves focus; `role="alert"` only for an urgent error.
Optimistic updates change the page at once and roll back on failure, with a "Try again" toast.

## Form validation
```html
<form class="validate"><label for="email">Email address</label> <input id="email" name="email" type="email" autocomplete="email" required aria-describedby="email-msg" data-error="Enter an email like riya@example.in">
  <p class="field__msg" id="email-msg">We send the booking confirmation here.</p> …</form>
<style>.field__msg { min-block-size: 1lh; font-size: var(--step--1); color: var(--text-2); }  [aria-invalid="true"] { border-color: var(--error); }
.field__msg.is-error { color: var(--error); }  .field__msg.is-error::before { content: "Error: "; font-weight: var(--weight-strong); }</style>
<script type="module">document.querySelectorAll('form.validate').forEach((form) => { form.noValidate = true;
  const check = (f) => { const msg = document.getElementById(f.getAttribute('aria-describedby')); msg.dataset.hint ??= msg.textContent;
    const bad = !f.checkValidity(); f.setAttribute('aria-invalid', String(bad));
    msg.textContent = bad ? (f.dataset.error || f.validationMessage) : msg.dataset.hint; msg.classList.toggle('is-error', bad); return !bad; };
  form.addEventListener('focusout', (e) => { const f = e.target; if (f.willValidate && f.value && f.hasAttribute('aria-describedby')) { f.dataset.touched = ''; check(f); } });
  form.addEventListener('input', (e) => { if ('touched' in e.target.dataset) check(e.target); }); form.addEventListener('submit', (e) => { const bad = [...form.elements].filter((f) => f.willValidate && f.hasAttribute('aria-describedby') && !check(f));
    if (bad.length) { e.preventDefault(); bad[0].focus(); } }); });</script>
```
The script sets `noValidate`, so without it the browser's own checks still run. Checks start when a field is left, then follow each
keystroke; the error replaces the hint in the same line. `aria-invalid="true"`, never empty (empty means false); `--error`: `dashboards.md`.

## Copy to clipboard
```html
<button type="button" class="btn btn--quiet" data-copy="npm i lenis" hidden>Copy</button>
<script type="module">if (navigator.clipboard) document.querySelectorAll('[data-copy]').forEach((b) => { b.hidden = false; b.addEventListener('click', async () => { const label = b.textContent;
  try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; } catch { b.textContent = 'Press Ctrl+C'; }
  setTimeout(() => (b.textContent = label), 2500); }); });</script>
```
The label is the feedback. The clipboard needs HTTPS: on plain http the button stays hidden.

## Image lightbox
```html
<a class="lightbox" href="media/room-1600.avif"><img src="media/room-800.avif" width="800" height="1000" alt="The back room set for twelve"></a>
<dialog class="viewer" aria-label="Photo"><img alt=""><button type="button" class="btn btn--quiet" data-close>Close</button></dialog>
<script type="module">const viewer = document.querySelector('.viewer'), big = viewer.querySelector('img');
document.querySelectorAll('a.lightbox').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); big.src = a.href; big.alt = a.querySelector('img').alt; viewer.showModal(); }));
viewer.addEventListener('click', (e) => { if (e.target === viewer || e.target.closest('[data-close]')) viewer.close(); });</script>
```
`.viewer img { max-block-size: 85dvh; inline-size: auto; object-fit: contain; }`. Without script the link opens the big file.
In a gallery, arrow keys move and a line says "3 of 8"; never block pinch zoom.

## Carousel (only when a rail will not do)
A rail usually does better: a scroll-snap row with the next item cut by the edge, and no script.
```html
<section class="rail-box" aria-label="The rooms"><div class="rail-controls" hidden><button type="button" class="btn btn--quiet" data-dir="-1">Previous</button> <button type="button" class="btn btn--quiet" data-dir="1">Next</button></div>
  <ul class="rail" role="list" tabindex="0" aria-label="The rooms, scroll sideways">…</ul></section>
<style>.rail { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(16rem, 30%); gap: var(--space-l); overflow-x: auto; overscroll-behavior-x: contain; scroll-snap-type: x mandatory; padding-block-end: var(--space-s); }
.rail > * { scroll-snap-align: start; }  @media (prefers-reduced-motion: no-preference) { .rail { scroll-behavior: smooth; } }</style>
<script type="module">document.querySelectorAll('.rail-box').forEach((box) => { const rail = box.querySelector('.rail'), ctl = box.querySelector('.rail-controls'); ctl.hidden = false;
  ctl.addEventListener('click', (e) => { const b = e.target.closest('[data-dir]'); if (b) rail.scrollBy({ left: b.dataset.dir * rail.clientWidth * 0.9 }); }); });</script>
```
No autoplay. If the brief insists: a visible Pause button, a stop on hover and focus, none under reduced motion, 5 s or more
per slide (WCAG 2.2.2), never the hero. CSS `::scroll-button()` is Chromium-only (Chrome 135). Swiper only for loops, thumbnails or synced galleries (`libraries.md`).

## Sticky header that steps aside
```html
<style>html { scroll-padding-block-start: 5rem; }  /* anchors and focused fields land below the header */
.site-header { position: sticky; top: 0; z-index: var(--z-sticky); background: var(--bg); }  .site-header.is-hidden:not(:focus-within) { transform: translateY(-100%); }
@media (prefers-reduced-motion: no-preference) { .site-header { transition: transform var(--dur-2) var(--ease-out); } }</style>
<script type="module">const header = document.querySelector('.site-header'), still = matchMedia('(prefers-reduced-motion: reduce)'); let last = scrollY, queued = false;
addEventListener('scroll', () => { if (queued) return; queued = true; requestAnimationFrame(() => { const y = scrollY;
  header.classList.toggle('is-hidden', !still.matches && y > last && y > header.offsetHeight); last = y; queued = false; }); }, { passive: true });</script>
```

*Origin: adapted from Hallmark (MIT, Copyright (c) 2026 Hallmark contributors), references/microinteractions.md,
interaction-and-states.md, patterns.md and flow.md "Component scope".*
