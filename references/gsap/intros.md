# Page intro recipes

Plugins: core, SplitText. Lab: `examples/gsap-lab/intro.html`.

## The flash-free hero

**For** the first screen of a cinematic page: the one hero headline rising line by line, then the lines
after it settling in. **Not for** quiet or still sites (their hero is simply there), or a second
element in the same screen. **Budget:** the page's main reveal; nothing else in the first screen moves.

The browser paints before deferred scripts run, so a headline that GSAP hides and reveals would show,
vanish and replay. Hold only the headline back, briefly, from the `<head>`:

```html
<script>
  // Hide the hero headline until the motion script has split it; never under reduced motion, never over 2 s.
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.documentElement.classList.add("motion-wait");
    setTimeout(() => document.documentElement.classList.remove("motion-wait"), 2000);
  }
</script>
```
```css
html.motion-wait .hero__title { visibility: hidden; }
.hero__title { text-wrap: wrap; }   /* break the lines with <br> at the natural pauses instead of balance */
```
```js
(() => {
  const root = document.documentElement;
  const release = () => root.classList.remove("motion-wait");
  const { gsap, SplitText } = window;
  if (!gsap || !SplitText) { release(); return; }              // a blocked CDN: show the headline now
  gsap.registerPlugin(SplitText);
  let intro = root.classList.contains("motion-wait");          // false: the 2 s hold already showed it
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    root.classList.add("motion");
    if (intro) {
      intro = false;                                            // once per visit, even if the setting flips
      gsap.from("[data-hero-after]", { autoAlpha: 0, y: 12, duration: 0.6, stagger: 0.08, delay: 0.35, ease: "expo.out" });
      SplitText.create(".hero__title", {
        type: "lines", mask: "lines", linesClass: "line", autoSplit: true,
        onSplit: (self) => {
          const rise = gsap.from(self.lines, { yPercent: 115, duration: 0.7, stagger: 0.08, ease: "expo.out", lazy: false });
          release();                                            // the lines sit below their masks now
          return rise;
        },
      });
    } else release();
    return () => root.classList.remove("motion");
  });
  if (!root.classList.contains("motion")) release();           // reduced motion: nothing to wait for
})();
```

- `lazy: false` renders the lines below their masks in the same frame as the release, so there is no
  frame where the headline shows unsplit. Add the descender room from `text.md`.
- If GSAP arrives after the 2 s hold, the headline is already on screen: skip the intro, never replay it.
- **React / Next:** the `<head>` script goes in the root layout (`<Script strategy="beforeInteractive">`
  or an inline script in `app/layout`); the reveal goes in `useGSAP(…, { scope })` in the hero. SSR
  renders the headline whole, so a hydration delay is covered by the same 2 s hold.
- **Reduced motion / no JavaScript:** nothing is held and nothing moves.
- **Access:** the headline keeps its text in `aria-label` while split; `visibility: hidden` lasts at most
  2 s and never applies under reduced motion.
- **Verified in the lab: yes.** In time: first painted at 153 ms already split with every line below its
  mask, settled by 763 ms, no frame of plain text. CDN delayed 2.6 s: shown at 2,012 ms by the hold,
  never hidden or replayed. CDN blocked: shown at 109 ms. Phone width: re-split into 3 lines, nothing cut.
