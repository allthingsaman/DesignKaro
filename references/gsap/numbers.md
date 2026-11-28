# Number recipes

Plugins: core, ScrollTrigger. Lab: `examples/gsap-lab/numbers.html`.

## A real figure counting up

**For** a true number with a source, shown big: a measurement, a record, a total the client can prove.
**Never** for invented, rounded-up or "10,000+" numbers (`ai-tells.md`, `dk check` C4), and never more
than a few on a page. **Budget:** a section reveal (0.9 s, once).

```html
<p class="figure__value">
  <span class="visually-hidden">29,97,92,458 metres per second</span>
  <span class="figure__num" data-count="299792458" data-locale="en-IN" aria-hidden="true">29,97,92,458</span>
  <span class="figure__unit" aria-hidden="true">m/s</span>
</p>
<figcaption>… Source: <a href="…">who measured it</a>.</figcaption>
```
```css
.figure__num { display: inline-block; text-align: end; font-variant-numeric: tabular-nums; min-width: calc(var(--chars, 0) * 1ch); }
```
```js
gsap.utils.toArray("[data-count]").forEach((el) => {
  const end = Number(el.dataset.count), decimals = Number(el.dataset.decimals || 0);
  const fmt = new Intl.NumberFormat(el.dataset.locale || undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  const final = el.textContent;
  el.style.setProperty("--chars", String(final.length));         // the width of the final number, from the start
  const n = { v: 0 };
  el.textContent = fmt.format(0);
  gsap.to(n, {
    v: end, duration: 0.9, ease: "power2.out", snap: { v: 1 / 10 ** decimals },
    onUpdate: () => { el.textContent = fmt.format(n.v); },
    onComplete: () => { el.textContent = final; },                // exactly what the page said
    scrollTrigger: { trigger: el, start: "top 85%", once: true },
  });
});
```

- The final value is in the HTML, so the page is right without JavaScript, and the count ends on the
  exact text the page had (not on a re-formatted number).
- Format with `Intl.NumberFormat` in the page's language: `en-IN` groups as 29,97,92,458; `en-GB` as
  299,792,458. Keep the decimals the source gives (`data-decimals="2"` for 8,848.86).
- A monospace or tabular face plus the fixed width keeps the unit and the rest of the line still.
- **Reduced motion / no JavaScript:** the final figure. **Access:** a visually hidden copy with the unit
  in words; the counting copy is `aria-hidden`, so screen readers never hear the digits run.
- **React:** `useGSAP` with scope; render the final value in JSX and let the effect replay it.
- **Verified in the lab: yes.** Waited at 0 below the fold; counted in Indian grouping (6,12,35,918 ·
  10,16,20,882 · …); ended exactly on 29,97,92,458 and 8,848.86; width and unit position stayed within
  0.1 px the whole time; two decimals all the way; did not replay on a second visit to the section.
