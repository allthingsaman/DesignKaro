# Page transitions

A short, calm transition between pages makes a multi-page site feel like one place. Browsers now do
this themselves with **View Transitions**; no library is needed (never Barba or similar).

Support (November 2026): same-page and cross-page transitions work in Chrome, Edge, Safari and Firefox
recent versions. Where they do not, the page simply changes as usual. That is the right fallback.

## Multi-page sites (plain HTML, Astro, server-rendered)

Add to the CSS of every page:

```css
@media (prefers-reduced-motion: no-preference) {
  @view-transition { navigation: auto; }
  ::view-transition-old(root) { animation: 160ms var(--ease-in) both page-out; }
  ::view-transition-new(root) { animation: 240ms var(--ease-out) both page-in; }
  @keyframes page-out { to { opacity: 0; } }
  @keyframes page-in { from { opacity: 0; } }
}
```

That is a quiet cross-fade: the right default for the **quiet** level. Keep the header still by giving it
its own name so it does not fade with the page:

```css
.site-header { view-transition-name: site-header; }
```

## One shared element (cinematic level)

A project thumbnail on the index growing into the hero image of the project page:

```css
/* index page: only the clicked item gets the name (set it in the click handler) */
/* project page: */
.project-hero img { view-transition-name: project-image; }
::view-transition-group(project-image) { animation-duration: 420ms; animation-timing-function: var(--ease-heavy); }
```
```js
// index page: name the clicked thumbnail just before the browser leaves the page
document.querySelectorAll('.work-item a').forEach((a) => a.addEventListener('click', () => {
  a.querySelector('img').style.viewTransitionName = 'project-image';
}));
```
Names must be unique on a page: only one element at a time may carry `project-image`.

## Single-page apps (React, Vue, Svelte routers)

Wrap the DOM update in `document.startViewTransition(() => updateTheDom())` when available and motion
is allowed; frameworks have helpers (Next.js and React's `<ViewTransition>` where enabled, SvelteKit's
`onNavigate`, Astro's `<ClientRouter />`). Keep the same CSS as above.

After every client-side page change:
1. Update `document.title` and the meta description.
2. Move focus to the new page's `h1` (give it `tabindex="-1"`), or to `main`.
3. Announce the change for screen readers (a visually hidden `role="status"` region with the page title).
4. Restore scroll to the top (or to the saved position on back/forward).
5. Run the page's scripts again (reveals, counters) and clean up the old page's (GSAP `mm.revert()`).
6. Send the analytics page view if the site has analytics.

## Direction

For back/forward, a slight slide (8 to 16px) in the direction of travel is enough. Cross-document
transitions can read the navigation type through `pageswap`/`pagereveal` events and set
`types` (`viewTransition.types.add('back')`), then style `:active-view-transition-type(back)`.

## Never

Full-screen wipes, slides of the whole page across the screen, 0.8-second transitions, blur-and-scale
"depth" effects, a logo animation between every page, or anything that delays the next page's content.
