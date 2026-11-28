# Launch: what a finished site carries besides its pages

A site can look finished and still feel half-made: a blank tab icon, a link that shares as a grey box, the
same description on every page. These are cheap to get right and visitors notice them. Load this before
the hand-over of a new site, and in audits.

## Every page's `<head>`

```html
<title>Menu · Sunrise Bakery, Kothrud</title>                         <!-- page, then the business -->
<meta name="description" content="Sourdough, croissants and cakes to order, baked every morning in Kothrud, Pune.">
<link rel="canonical" href="https://[the site's domain]/menu.html">    <!-- a slot until the domain is known -->
<meta property="og:title" content="Menu · Sunrise Bakery">
<meta property="og:description" content="Sourdough, croissants and cakes to order, baked every morning in Kothrud.">
<meta property="og:image" content="https://[domain]/media/share.png">  <!-- 1200 × 630 -->
<meta property="og:image:alt" content="The bakery counter at 8 am, loaves on the shelves">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">             <!-- 180 × 180 -->
<meta name="theme-color" content="[from dk init]">
```

- **Titles:** the page first, then the business; unique per page; under about 60 characters.
- **Descriptions:** one plain sentence per page (under about 155 characters) saying what that page holds,
  in the site's voice. Never the same description on two pages (`dk check` A10).
- **Share image** (`og:image`, 1200 × 630): the hero's strongest real picture, or the name set in the
  display face on the look's paper. `dk shots --share` crops one from the hero. Always with `og:image:alt`.
- **Icons:** an SVG favicon (the logo's mark, or the first letter in the display face on the accent), a
  32 px PNG fallback, a 180 px `apple-touch-icon` with its own background (iOS fills transparency with black).
- **Canonical URL and domain:** slots until the owner gives the domain; listed at hand-over.
- **Language:** `<html lang="en">` (or `hi`, `mr`…), and `translate="no"` on the brand name so browser
  translation does not translate it.

## Also

- **A 404 page** in the site's look: one line, links home and to the main pages.
- **`robots.txt` and `sitemap.xml`** for sites with more than a few pages (optional for a one-page site).
- **A web app manifest** only for sites people will add to their home screen.
- **Structured data** (JSON-LD) where it helps visitors find the business: `LocalBusiness` with real
  hours and address, `Event` with real dates, `Product` with real prices. Only real values, like the page.
- **Analytics and cookie notices:** only what the owner asks for; a consent banner only where the law
  needs one, never a wall over the page.

## Existing sites

Audits check these too: missing or duplicate descriptions, no share image, a default framework favicon,
"React App" or "Create Next App" left as the title, a stale copyright year in the footer.
