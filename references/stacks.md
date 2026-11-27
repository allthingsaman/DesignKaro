# Choosing the stack for a new site

The stack should be the simplest thing that does the job and that the user can keep running.

## Default: plain HTML, CSS and a little JavaScript

For brochure sites, restaurants, portfolios, events, landing pages, personal sites: plain files, no build
step, hosted anywhere (GitHub Pages, Netlify, Cloudflare Pages, any web host).

```
site/
  index.html  menu.html  visit.html        one file per page
  css/tokens.css  css/base.css  css/site.css
  js/site.js                               menu button, reveal, small things (type="module" or defer)
  media/                                   photos, video, logo
  .designkaro/brief.md  system.md
```

- The header and footer are repeated in each page, identical (`dk check` S2 compares them).
- Page-to-page transitions with CSS View Transitions (`page-transitions.md`).
- Forms: point `action` at the user's form service (Formspree, Netlify Forms, their own backend), or
  leave it to fill and say so.

## When to use a framework

- **The project already has one:** use it (`existing-site.md`).
- **Many pages from content** (a blog, docs, a catalogue): Astro (Markdown or a CMS; ships no JavaScript
  by default) or the user's choice.
- **An app with logins and data:** the user's framework (Next.js, SvelteKit, Nuxt, Rails…); DesignKaro
  designs the marketing pages and the interface, the user's code handles the rest.
- Do not add React, a CSS framework or a component library to a five-page brochure site.

## Tailwind

If the project uses Tailwind (or the user asks for it), keep DesignKaro's tokens as the source and map
them into Tailwind so utilities and tokens agree. `dk init --tailwind` prints a v4 `@theme inline` block:

```css
@import "tailwindcss";
@import "./tokens.css";
@theme inline {
  --color-bg: var(--bg);  --color-text: var(--text);  --color-accent: var(--accent);  /* … */
  --font-display: var(--font-display);  --font-body: var(--font-body);
}
```

Then write `bg-bg text-text`, `bg-accent text-on-accent`, `font-display`. Do not use Tailwind's default
palette colours (`indigo-500`, `purple-600`…) anywhere: they are where the AI look comes from.

## Hosting notes for the hand-over

- Static sites: any static host. Mention one free option (GitHub Pages or Cloudflare Pages) in a line.
- Videos over a few MB: a host that serves byte ranges (most do), or a video platform for long videos.
- Fonts from Google Fonts or self-hosted (`type.md` § Loading).
