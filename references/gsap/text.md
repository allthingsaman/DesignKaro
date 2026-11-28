# Text recipes

Plugins: core, ScrollTrigger, SplitText (ScrambleTextPlugin only for the third recipe). Every snippet
runs inside the one entry point in `../gsap.md`: `mm.add("(prefers-reduced-motion: no-preference)", () => { … })`,
which also adds `.motion` to `<html>`. Lab: `examples/gsap-lab/text.html` (the hero headline is in
`intros.md`).

## Masked line reveal

**For** one statement or a section's lead line at display size, revealed once when it comes into view.
**Not for** body text, every heading on the page, or anything in the first screen (that is the hero,
`intros.md`). **Budget:** the page's section reveal; one kind of element per page.

```js
gsap.utils.toArray("[data-lines]").forEach((el) => {
  SplitText.create(el, {
    type: "lines", mask: "lines", linesClass: "line", autoSplit: true,
    onSplit: (self) => gsap.from(self.lines, {
      yPercent: 115, duration: 0.7, stagger: 0.08, ease: "expo.out",
      scrollTrigger: { trigger: el, start: "top 85%", once: true },
    }),
  });
});
```
```css
/* The mask is one line box tall; at display leading it cuts g, y, p. Room below, same spacing. */
.line-mask, .word-mask { padding-bottom: 0.15em; margin-bottom: -0.15em; }
[data-lines] { text-wrap: wrap; }   /* not balance: SplitText measures the lines the browser draws */
```

- Return the tween from `onSplit`: with `autoSplit` SplitText re-splits when fonts load or the width
  changes and keeps the animation in step. `yPercent: 115`, not 100, because the mask reaches 0.15em lower.
- The mask's negative margin collapses out of the paragraph: the paragraph box is 0.15em taller when
  split, but what follows starts at exactly the same place (measured).
- **React:** `useGSAP(() => { SplitText.create(ref.current, {…}) }, { scope: ref })`; the context reverts
  the split on unmount.
- **Reduced motion / no JavaScript:** plain text, never split.
- **Access:** SplitText's default `aria: "auto"` puts the whole sentence in `aria-label` and hides the
  pieces, so it is read once. Do not split text that holds links (they would be hidden); use
  `aria: "none"` and a visually hidden copy if you must.
- **Verified in the lab: yes.** Lines wait 61.8 px below their masks, rise 80 ms apart, settle at 0; every
  line ends inside its mask with 7 px to spare; the next element does not move.

## Masked word reveal

**For** a short line of twelve words or fewer, set large (a slogan, a closing line). **Not for** longer
text (go line by line) and never letter by letter. **Budget:** the same as the line reveal; use one of
the two on a page, not both on the same kind of element.

```js
gsap.utils.toArray("[data-words]").forEach((el) => {
  SplitText.create(el, {
    type: "words", mask: "words", wordsClass: "word",
    onSplit: (self) => gsap.from(self.words, {
      yPercent: 115, duration: 0.6, stagger: { amount: 0.4 }, ease: "expo.out",   // 0.4 s in all, any length
      scrollTrigger: { trigger: el, start: "top 85%", once: true },
    }),
  });
});
```

- `stagger: { amount }` keeps the whole reveal under half a second whatever the word count.
- `autoSplit` is only needed for lines; word masks are inline-blocks that wrap by themselves.
- An italic face can overhang its mask on the right: add `padding-right: 0.05em` to `.word-mask`.
- **Reduced motion / no JavaScript:** plain text. **Access:** as above (`aria-label`, pieces hidden).
- **Verified in the lab: yes.** Eight words rise in reading order; descenders of g, y, p, q, j intact
  (9 px of room in the last frame); line height unchanged.

## ScrambleText on one technical label

**For** a technical product only: one short status label in a monospace face, once (a build status, a
version tag). **Never** on a headline, a name, a sentence or a number people must read (`ai-tells.md`).
`dk check` M8 warns about the plugin: allow it with the reason on the `<script>` line and in the JS.

```html
<dd class="mono"><span class="visually-hidden">verified in the lab</span><span data-scramble aria-hidden="true">verified in the lab</span></dd>
```
```js
const label = document.querySelector("[data-scramble]");
gsap.to(label, {
  duration: 0.9, ease: "none",
  scrambleText: { text: "{original}", chars: "0123456789abcdef", revealDelay: 0.3, speed: 0.5 },
  scrollTrigger: { trigger: label, start: "top 90%", once: true },
});
```

- `text: "{original}"` scrambles and settles back on the words already in the HTML, so the final text
  is always right. Keep it under a second.
- **Access:** screen readers read the hidden copy; the scrambling copy is `aria-hidden`, so they never
  hear random characters. `white-space: pre` on the label stops the line from reflowing while it runs.
- **Reduced motion / no JavaScript:** the label reads normally from the start.
- **Verified in the lab: yes.** Original text before, scrambled at 450 ms ("veribba4c4786531891"), the
  original text again by 1.2 s.
