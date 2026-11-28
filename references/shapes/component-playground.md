# Component playground

Live previews with their code, block after block. Each block shows a real part working and lets the
visitor copy it. The page is a tool, not a pitch.

## Use it when

- **Kinds of site:** a design system's public site, a component library, a CSS framework, a snippet
  collection, an icon set, a chart library's gallery.
- **Material it needs:** the real library: components that render, their real code, and their
  install steps. `dk deal` only gives this shape for kinds that list it, and prints what it needs.
- **Not for:** marketing a product to people who will never read code; use Workbench there.

## Structure

1. **Header** · Side rail (the categories down the left, like docs), Search-led, or Edge; an
   "Install" link and the version.
2. **Hero** · one line on what it is and the install command in a code block with a Copy button; the
   first category starts on the first screen.
3. **The categories** · each a real `<h2>` ("Buttons", "Forms", "Tables"), then its examples: a live
   preview on the page's own paper, its code under it (or a tab to show it), a Copy button on every
   code block, and one line on when to use it.
4. **A switcher where it helps** · between frameworks or themes, light and dark; every state real,
   the first shown without script.
5. **The tokens** · a table of the design tokens (name, value, use) for the system's colours and
   sizes.
6. **Footer** · Sitemap of the categories, or a Colophon with the version, licence and repository.

## Hero, nav and footer

- **Hero:** Index (the categories begin on the first screen) or Product (one rich example as the
  first thing).
- **Nav:** Side rail, Search-led or Edge.
- **Footer:** Sitemap or Colophon.

## Rhythm and spacing

- A change of paper per category; hairlines between examples inside it.
- Previews get room: `--space-2xl` padding around each, the component at its real size.
- Code blocks in the monospace face only (the one place a third face is allowed), `--step--1`,
  scrolling sideways inside their box; tab labels and captions in the interface face.

## On phones

- The side rail becomes a "Contents" disclosure at the top; search stays one tap.
- Previews scale only if the component itself is responsive; otherwise they scroll inside their box.
- Copy buttons stay visible on every code block, 44px tall.

## AI tells it risks

- **A marketing hero ("Build beautiful UIs faster")** → what it is and the install line.
- **Fake previews (pictures of components)** → the real components rendering on the page.
- **A toast for "Copied!"** → the button label changes to "Copied" for two seconds.
- **Gradient-backed preview cards** → the system's own paper; the components carry the colour.

## Skeleton

```html
<header class="site-header site-header--rail">…name · v2.4 · <a href="#install">Install</a> · Buttons · Forms · Tables…</header>
<main id="main" class="container">
  <section class="hero">
    <h1>Sutra, the components of the Sutra apps</h1>
    <div class="code"><pre><code>npm install @sutra/ui</code></pre><button type="button" class="btn btn--quiet" data-copy>Copy</button></div>
  </section>
  <section class="section surface" aria-labelledby="buttons">
    <h2 id="buttons">Buttons</h2>
    <div class="example">
      <div class="preview"><button class="btn" type="button">Save changes</button></div>
      <div class="code"><pre><code>&lt;button class="btn"&gt;Save changes&lt;/button&gt;</code></pre><button type="button" class="btn btn--quiet" data-copy>Copy</button></div>
      <p>One main button per screen.</p>
    </div>
  </section>
  <section class="section"><h2>Tokens</h2><table>…name · value · use…</table></section>
</main>
```

```css
.example { border-top: var(--rule) solid var(--line); padding-block: var(--space-xl); display: grid; gap: var(--space-m); }
.preview { padding: var(--space-2xl); background: var(--bg); border-radius: var(--radius-2); }
.code { display: flex; gap: var(--space-s); align-items: start; }
.code pre { flex: 1; overflow-x: auto; font-family: var(--font-mono); font-size: var(--step--1); margin: 0; }
```

*Origin: adapted from Hallmark (MIT, Copyright (c) 2026 Hallmark contributors), macrostructure 21 "Component Playground".*
