# Interaction recipes

Plugins: core, Draggable, InertiaPlugin, Observer (only what a page uses). Lab:
`examples/gsap-lab/interaction.html` and `deck.html`. Everything here works with a mouse, a finger and
the keyboard, and still works with reduced motion, only without the glide.

**Testing note:** headless Chrome has no mouse, so `(hover: hover) and (pointer: fine)` never matches
there; the lab's checks stand in a mouse by rewriting those two media features before the page loads.

## A carousel you can throw (Draggable + Inertia)

**For** a row of cards on a cinematic site where dragging with a mouse feels natural (looks, products,
episodes). **Not for** touch screens (the browser's own sideways scrolling already glides), or as a way
to hide content people need: everything in the row must also be reachable with the buttons and keys.
**Budget:** a state change.

```html
<div class="carousel__buttons" hidden>
  <button type="button" data-dir="-1" aria-label="Previous look">…</button>
  <button type="button" data-dir="1" aria-label="Next look">…</button>
</div>
<div class="carousel__viewport" tabindex="0" role="region" aria-label="Looks, a sideways list" aria-describedby="hint">
  <ul class="carousel__track" role="list"><li class="carousel__card">…</li></ul>
</div>
```
```css
/* The default is the browser's own scroller: phones, reduced motion, no JavaScript. */
.carousel__viewport { overflow-x: auto; scroll-snap-type: x mandatory; overscroll-behavior-x: contain; }
.carousel__track { display: flex; gap: var(--space-l); width: max-content; }
.carousel__card { scroll-snap-align: start; }
.carousel__viewport.is-draggable { overflow: clip; scroll-snap-type: none; cursor: grab; }
```
```js
const maxX = () => Math.min(0, viewport.clientWidth - track.scrollWidth);
const stops = () => [...new Set(cards.map((c) => Math.round(Math.max(maxX(), -c.offsetLeft))))];
let drag = null, heading = null;                                 // heading: the card a button is moving to
const index = () => heading ?? nearest(stops(), drag ? gsap.getProperty(track, "x") : -viewport.scrollLeft);
const go = (i) => {
  const s = stops(); i = gsap.utils.clamp(0, s.length - 1, i);
  if (drag) { heading = i; gsap.to(track, { x: s[i], duration: 0.42, ease: "expo.out", overwrite: true,
    onUpdate: () => drag.update(), onComplete: () => { heading = null; } }); }
  else viewport.scrollTo({ left: -s[i], behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
};
buttons.hidden = false;
buttons.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) go(index() + Number(b.dataset.dir)); });
viewport.addEventListener("keydown", (e) => {
  const to = { ArrowRight: index() + 1, ArrowLeft: index() - 1, Home: 0, End: stops().length - 1 }[e.key];
  if (to !== undefined) { e.preventDefault(); go(to); }
});
gsap.matchMedia().add("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)", () => {
  viewport.scrollLeft = 0;
  viewport.classList.add("is-draggable");
  [drag] = Draggable.create(track, {
    type: "x", inertia: true, edgeResistance: 0.85, bounds: { minX: maxX(), maxX: 0 },
    snap: { x: (x) => gsap.utils.snap(stops(), x) },               // a throw always rests on a card
    onPress: () => { heading = null; gsap.killTweensOf(track); },
  });
  const onResize = () => { drag.applyBounds({ minX: maxX(), maxX: 0 }); gsap.set(track, { x: gsap.utils.snap(stops(), gsap.getProperty(track, "x")) }); drag.update(); };
  addEventListener("resize", onResize);
  return () => { removeEventListener("resize", onResize); drag.kill(); drag = null; gsap.set(track, { clearProps: "transform" }); viewport.classList.remove("is-draggable"); };
});
// nearest(list, x): the index of the value in list closest to x.
```

- `heading` makes quick presses add up (three clicks = three cards) instead of each one reading a
  position mid-glide. Disable Previous / Next at the ends.
- Keep links and buttons out of the cards, or set `dragClickables: false` (the default) and test that a
  drag starting on a link does not follow it.
- **Reduced motion / touch / no JavaScript:** the native scroller with snap points; with JavaScript the
  buttons jump (reduced motion) or scroll smoothly (touch).
- **Access:** the row is a labelled, focusable region; Left/Right/Home/End move one card; the buttons
  have names. **React:** `useGSAP` with scope; keep `drag` in a ref.
- **Verified in the lab: yes.** A quick throw kept gliding after release (−497 px at 40 ms, −1,282 px at
  290 ms) and rested exactly on a card; a slow drag settled on the nearest card; nine quick Previous
  clicks reached the first card; Arrow Right ×2, End and Home moved 1, 1, to the last, to the first;
  dragging past the start sprang back. Touch and reduced motion kept the native scroller.

## A before and after divider (Draggable)

**For** comparing two versions of the same picture or layout: a redesign, a restored photo, a colour
grade. **Not for** two different things (show them side by side). **Budget:** none; nothing moves on its
own. No Inertia: a divider should stop exactly where it is let go.

```html
<figure class="compare">
  <div class="compare__side compare__side--before">…</div>
  <div class="compare__side compare__side--after">…</div>
  <input class="compare__range" type="range" min="0" max="100" value="50" aria-label="Divider: percent showing the before side" hidden>
  <div class="compare__handle" aria-hidden="true" hidden><span class="compare__grip">…</span></div>
</figure>
```
```css
.compare.is-compare { --pos: 50%; }
.compare.is-compare .compare__side { grid-area: 1 / 1; }
.compare.is-compare .compare__side--after { clip-path: inset(0 0 0 var(--pos)); }
.compare__range { position: absolute; inset: 0 0 auto; width: 100%; height: 1px; opacity: 0; pointer-events: none; }
.compare__range:focus-visible + .compare__handle .compare__grip { outline: 2px solid var(--focus); outline-offset: 3px; }
```
```js
// The range input is the control: keyboard, screen readers, and it works even if GSAP never loads.
const show = (pct) => { compare.style.setProperty("--pos", pct + "%"); gsap.set(handle, { x: (pct / 100) * side.offsetWidth }); dragger?.update(); };
compare.classList.add("is-compare"); range.hidden = handle.hidden = false;
range.addEventListener("input", () => show(Number(range.value)));
const [dragger] = Draggable.create(handle, {
  type: "x", bounds: { minX: 0, maxX: side.offsetWidth },
  onPress() { this.applyBounds({ minX: 0, maxX: side.offsetWidth }); },
  onDrag() { range.value = String(Math.round((this.x / side.offsetWidth) * 100)); compare.style.setProperty("--pos", (this.x / side.offsetWidth) * 100 + "%"); },
  onRelease() { range.focus({ preventScroll: true }); },          // the keyboard can carry on from here
});
show(50);
```

- Set it up outside the reduced-motion condition: dragging is the visitor's own movement, not animation.
- **No JavaScript:** before above after, each labelled. **Access:** the range gives arrow keys (1%),
  Page Up/Down (10%), Home/End, and a value screen readers announce; the grip shows the focus ring.
- **Verified in the lab: yes.** Dragged from 50% to 25%: range 25, clip `inset(0 0 0 25%)`, handle at
  300 of 1,200 px; then Right ×2 (27), Page Up (37), End (100, handle at the edge), Home (0); Tab reached it
  with the ring on the grip.

## Observer for full-screen slides

**For** content that truly is a set of slides: a talk, a story told one screen at a time, a product
tour with a fixed number of screens. **Never** on a normal page: turning the wheel into "next slide"
there is scroll hijacking (`ai-tells.md`). **Budget:** the whole page is the one scroll story.

```js
mm.add("(prefers-reduced-motion: no-preference)", () => {
  root.classList.add("motion", "is-deck");                       // CSS: fixed slides, body overflow hidden
  let index = 0, busy = false, ready = true;
  gsap.set(slides, { autoAlpha: 0 }); gsap.set(slides[0], { autoAlpha: 1 });
  const go = (i) => {
    if (busy || i < 0 || i >= slides.length || i === index) return;
    busy = true;
    const dir = i > index ? 1 : -1, from = slides[index], to = slides[i];
    index = i; announce(i);                                       // "Slide 3 of 6: …" in an aria-live region, and the counter
    gsap.timeline({ onComplete: () => { busy = false; } })
      .to(from, { autoAlpha: 0, y: -24 * dir, duration: 0.24, ease: "power2.in" })
      .fromTo(to, { autoAlpha: 0, y: 24 * dir }, { autoAlpha: 1, y: 0, duration: 0.42, ease: "expo.out" }, 0.12);
  };
  const step = (d) => { if (ready) { ready = false; go(index + d); } };   // one move per gesture
  const observer = Observer.create({
    target: window, type: "wheel,touch,pointer", wheelSpeed: -1, tolerance: 10, preventDefault: true,
    onUp: () => step(1), onDown: () => step(-1),                  // wheelSpeed -1: wheel down / swipe up = next
    onStop: () => { ready = true; }, onStopDelay: 0.2,            // a trackpad glide is one gesture
    ignore: ".deck-bar",
  });
  // + keys: Arrow Down / Page Down / Space next, Arrow Up / Page Up / Shift+Space back, Home, End;
  // + Previous / Next buttons; + "Show as one page" (asPage = true; mm.revert()).
  return () => { observer.kill(); root.classList.remove("motion", "is-deck"); };
});
```

- **One move per gesture.** A trackpad glide sends wheel events for a second or more; a fixed cooldown
  after the change was not enough (25 quick events moved two slides, measured). `onStop` with 0.2 s ends
  the gesture; the next one may move again.
- Hidden slides use `autoAlpha` on purpose: in deck mode only the current slide should be reachable.
  The live region, the counter, the buttons and "Show as one page" keep everyone oriented.
- **Reduced motion / no JavaScript:** the slides are an ordinary long page that scrolls.
- **Verified in the lab: yes.** One wheel notch = one slide and the page did not scroll; a 25-event glide
  moved exactly one; keys, buttons, a mouse drag upwards and touch swipes up and down all worked; the
  live region read "Slide 3 of 6: Reduced motion means still."; "Show as one page" left a normal page at
  the same slide.

## One subtle pointer effect (quickTo)

**For** the one main button of a playful or creator look: it leans at most 6 px toward a mouse pointer.
**Never** more than one per site, never for touch, never a cursor that follows the pointer
(`dk check` M12; allow it on the listener line with the reason). **Budget:** a hover state.

```js
mm.add("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)", () => {
  const xTo = gsap.quickTo(btn, "x", { duration: 0.4, ease: "power3.out" });
  const yTo = gsap.quickTo(btn, "y", { duration: 0.4, ease: "power3.out" });
  const lean = (e) => { const r = btn.getBoundingClientRect();
    xTo(gsap.utils.clamp(-6, 6, (e.clientX - r.left - r.width / 2) * 0.2));
    yTo(gsap.utils.clamp(-6, 6, (e.clientY - r.top - r.height / 2) * 0.2)); };
  const settle = () => { xTo(0); yTo(0); };
  btn.addEventListener("pointermove", lean); btn.addEventListener("pointerleave", settle);
  return () => { btn.removeEventListener("pointermove", lean); btn.removeEventListener("pointerleave", settle); gsap.set(btn, { clearProps: "transform" }); };
});
```

- `quickTo` reuses one tween; never create a new tween on every `pointermove`.
- If the button has a CSS `transition: transform` (for its press), take `transform` out of it (see
  `layout.md`): CSS and GSAP must never move the same property.
- **Verified in the lab: yes.** Leaned x 6, y 3.7 px with the pointer at its corner (clamped at 6),
  back to 0 when the pointer left; no effect on touch or with reduced motion.
