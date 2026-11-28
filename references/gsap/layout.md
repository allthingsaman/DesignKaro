# Layout recipes (Flip)

Plugins: core, Flip. Lab: `examples/gsap-lab/layout.html`. Flip records where elements are
(`Flip.getState`), lets you change the DOM or classes, then animates each element from its old place
to its new one (`Flip.from`). The buttons and dialogs here work for everyone with JavaScript; Flip only
animates when motion is allowed:

```js
let animate = false;
gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => { animate = true; return () => { animate = false; }; });
```

Two Flip facts that decide the code. `scale` is off by default: a size change is animated as width and
height (layout), so pass `scale: true` only where a box changes size, and never on text (letters
stretch). Elements are matched by `data-flip-id`, so two different elements can be one "shared element".

## Filter and sort a grid

**For** a collection people narrow down or re-order: work, products, a menu, looks. **Not for** a grid
that never changes, or a quiet site (there the grid simply changes). **Budget:** a state change on a
cinematic site; Flip adds about 10 KB gzipped.

```js
const items = [...list.querySelectorAll(".item")];
const change = (mutate) => {
  const state = animate ? Flip.getState(items) : null;
  mutate();                                                     // hide/show (hidden attribute) or re-order
  if (state) Flip.from(state, {
    duration: 0.42, ease: "power2.inOut", absoluteOnLeave: true,
    onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.3, delay: 0.12, ease: "expo.out" }),
    onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.96, duration: 0.2, ease: "expo.in" }),
  });
  status.textContent = `Showing ${items.filter((i) => !i.hidden).length} of ${items.length}`;
};
filterButton.onclick = () => change(() => items.forEach((i) => { i.hidden = i.dataset.kind !== "still"; }));
sortButton.onclick = () => change(() => list.append(...items.slice().sort(byName)));
```

- `absoluteOnLeave: true` lifts only the leaving cards out of the grid while they fade, so the others
  slide into their places without the grid jumping. Filter by the `hidden` attribute (and
  `.item[hidden] { display: none }`), so hidden cards leave the accessibility tree too.
- **Controls:** buttons with `aria-pressed` in a `role="group"` with a label; a `role="status"` line
  announces the count. Render the controls with `hidden` and show them from the script.
- **Reduced motion:** the grid changes at once. **No JavaScript:** no controls, every item listed.
- **React:** `const { contextSafe } = useGSAP({ scope })`; wrap the click handler in `contextSafe`, and
  take the state before `setState`, then `Flip.from` in a `useLayoutEffect` after the re-render.
- **Verified in the lab: yes.** 13 cards moving and 10 fading mid-way; "Still" left exactly 3 with the
  count updated; nothing left transformed or absolute; seven clicks 60 ms apart still ended right.

## Grid and list

**For** a collection people may want as cards or as rows. **Not for** a collection that only has one
sensible form. **Budget:** as above.

The cards change shape, so Flip moves the pieces inside them instead of the cards: words keep their
size in both views (no stretched letters), and only a rule line is scaled.

```js
const pieces = (sel) => items.filter((i) => !i.hidden).map((i) => i.querySelector(sel));
const words = Flip.getState([".item__name", ".item__text", ".item__meta"].flatMap(pieces));
const rules = Flip.getState(pieces(".item__rule"));
list.classList.toggle("is-list");
Flip.from(words, { duration: 0.42, ease: "power2.inOut" });
Flip.from(rules, { duration: 0.42, ease: "power2.inOut", scale: true });
```
```css
.item__name, .item__text, .item__meta { width: max-content; max-width: 100%; }   /* as wide as their words in both views */
.item__rule { position: absolute; inset: 0 0 auto; height: 1px; transform-origin: 0 50%; }
```

- If a piece wraps in one view and not the other, its box changes size and Flip would resize it: keep
  the pieces on one line, or let them fade instead of fly.
- **Verified in the lab: yes.** Mid-way the names and lines of text were moving with `scaleX` exactly 1;
  the rules were at `scaleX` 0.45 growing to 1; the list ended one look per row.

## A card that opens into a dialog

**For** cards whose details deserve a closer look (a project, a plan, a person). **Not for** cards that
link to their own page (link to it), or details people need to compare (show them in place).
**Budget:** a state change.

The card's surface and title and the dialog's share `data-flip-id`s: the dialog's grow out of the card,
then the details fade in. Closing sends them back.

```js
const pair = (card) => {
  const surface = card.querySelector(".card__surface"), title = card.querySelector(".card__title");
  surface.dataset.flipId = dSurface.dataset.flipId = "surface";
  title.dataset.flipId = dTitle.dataset.flipId = "title";
  return [surface, title];
};
const open = (card) => {
  const [surface, title] = pair(card);
  dTitle.textContent = title.textContent;
  dBody.replaceChildren(...[...card.querySelector(".card__more").children].map((n) => n.cloneNode(true)));
  const state = animate ? Flip.getState([surface, title]) : null;
  dialog.showModal();                                           // focus moves to the dialog's Close button
  card.classList.add("is-lifted");                              // card surface + title: visibility hidden
  if (state) anim = gsap.timeline()
    .add(Flip.from(state, { targets: [dSurface, dTitle], duration: 0.5, ease: "power2.inOut", scale: true }))
    .from([...dBody.children, dClose], { opacity: 0, y: 8, duration: 0.3, stagger: 0.05, ease: "expo.out" }, "-=0.15");
};
const close = (card) => {
  const [surface, title] = pair(card);
  const state = animate ? Flip.getState([dSurface, dTitle]) : null;   // mid-flight if still opening
  anim?.kill();
  dialog.close();
  card.classList.remove("is-lifted");
  if (state) { card.classList.add("is-landing"); anim = Flip.from(state, { targets: [surface, title], duration: 0.42,
    ease: "power2.inOut", scale: true, onComplete: () => card.classList.remove("is-landing") }); }
  card.querySelector(".card__open").focus();
};
dialog.addEventListener("cancel", (e) => { e.preventDefault(); close(current); });   // Escape
dialog.addEventListener("click", (e) => { if (e.target === dialog) close(current); }); // the backdrop
```

- Make the surface a separate, empty element (`position: absolute; inset: 0`, background only, no
  border): scaling an empty box looks right, scaling text or a 1px border does not. The title gets
  `width: fit-content` so it scales evenly.
- `.is-landing { z-index: 2 }` keeps the returning surface above the other cards.
- **No CSS transition on anything GSAP moves.** A Close button with `transition: transform` (for its
  press) ended 8 px low after its entrance (measured). `base.css`'s `.btn` no longer has it; on a site's
  own buttons, take `transform` out of the transition list.
- **No JavaScript:** each card shows its details in place (`.js .card__more { display: none }` only with
  the script). **Reduced motion:** the dialog opens and closes at once. **Access:** a real `<dialog>`
  with `showModal()` (focus moves in and is trapped, Escape works), `aria-labelledby` on the title, focus
  back on the card's button after closing; a `::after` on the button stretches its click area over the card.
- **Verified in the lab: yes.** Surface and title at scale 0.46 / 0.66 mid-way, settled at 1 with the
  details shown; focus on Close, then back on the card; Escape, Enter on Close and a backdrop click all
  closed it; closing while still opening landed the card cleanly.
