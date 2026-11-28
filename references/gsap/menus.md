# Menu and drawer recipes

Plugins: core only. Lab: `examples/gsap-lab/menus.html`. A plain CSS transition is enough for a simple
dropdown; use this recipe for a drawer with several moving parts that must reverse cleanly when the
visitor changes their mind half way.

## A drawer that reverses cleanly, with focus handled

**For** a site's menu on small screens, a filter panel, a cart drawer. **Not for** a menu that fits in
the header (show the links). **Budget:** a state change.

```html
<button class="menu-button" type="button" aria-expanded="false" aria-controls="site-menu" hidden><span class="menu-button__label">Menu</span></button>
<nav class="site-menu" id="site-menu" aria-label="Main">
  <div class="site-menu__scrim" aria-hidden="true"></div>
  <div class="site-menu__panel"><ul role="list"><li><a href="…">…</a></li></ul></div>
</nav>
```
```js
root.classList.add("js-menu");                                   // CSS turns the nav into a fixed drawer
button.hidden = false; menu.hidden = true;
let tl = null;
gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
  // Forward: expo.out, as things arrive. Backward: power2.in from wherever it is, 1.5 times as fast.
  tl = gsap.timeline({ paused: true, defaults: { duration: 0.42, ease: "expo.out", easeReverse: "power2.in" },
    onReverseComplete: () => { menu.hidden = true; } })
    .from(scrim, { opacity: 0, duration: 0.3 })
    .from(panel, { xPercent: 6, opacity: 0 }, 0)
    .from(panel.querySelectorAll("li"), { x: 16, opacity: 0, duration: 0.32, stagger: 0.03 }, 0.06);   // all in by 0.6 s
  return () => { tl.kill(); tl = null; };
});
const behind = [main, footer, wordmark, skipLink];
const open = () => {
  menu.hidden = false; button.setAttribute("aria-expanded", "true"); label.textContent = "Close";
  behind.forEach((el) => (el.inert = true));                     // nothing behind can be reached or clicked
  tl?.timeScale(1).play();
  panel.querySelector("a").focus();
};
const close = () => {
  button.setAttribute("aria-expanded", "false"); label.textContent = "Menu";
  behind.forEach((el) => (el.inert = false));
  if (tl && tl.progress() > 0) tl.timeScale(1.5).reverse(); else menu.hidden = true;
  button.focus();
};
button.addEventListener("click", () => (button.getAttribute("aria-expanded") === "true" ? close() : open()));
scrim.addEventListener("click", close);
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && button.getAttribute("aria-expanded") === "true") close(); });
// + Tab from the last link goes to the button, Tab from the button to the first link (and Shift+Tab back).
```

- **`easeReverse`** (in GSAP 3.15.1, a tween or timeline-default property) gives the way back its own ease. When the visitor closes half way, the
  panel turns from exactly where it is and starts leaving gently; with a plain `reverse()` it snaps
  straight back along the opening curve (measured below).
- Exits faster than entrances: `timeScale(1.5)` makes the close two thirds of the open.
- Toggle visibility with the `hidden` attribute (set back in `onReverseComplete`), not `autoAlpha`, so
  focus can move into the panel in the same moment it opens.
- **No JavaScript:** no button; the links sit in the header. **Reduced motion:** opens and closes at
  once; focus handling is the same. **Access:** `aria-expanded` and `aria-controls` on the button, the
  label changes to "Close", `inert` on everything behind, focus to the first link and back to the
  button, Escape and a click outside close it.
- **React:** keep `tl` in a ref built inside `useGSAP`; call `play()` / `reverse()` from handlers wrapped
  in `contextSafe`; drive `inert` and `hidden` from state.
- **Verified in the lab: yes.** Open: expanded, "Close", page behind inert, focus on the first link, all
  links in by 680 ms; Tab cycled last link → button → first link and back; Escape closed it in 394 ms
  with focus on Menu. Interrupted 90 ms after opening (at opacity 0.81), the panel's first three frames
  back moved 0, 0.013 and 0; without `easeReverse` they moved 0.115, 0.171 and 0.241.
