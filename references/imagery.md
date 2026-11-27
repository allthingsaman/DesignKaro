# Pictures

What a page shows decides whether it looks real. Generated sites show stock, blobs and floating devices;
designed sites show the business.

## 1. Real material first, in this order

1. **The user's own photographs and video**: the place, the work, the product, the people.
2. **Screenshots of the real product** when there is one: run the app or open the site, then take them
   with `dk shots <url>` (its desktop and phone captures are full resolution) and crop to the part that
   matters.
3. **The product built for real in the page** when it cannot be captured: a working sample of the
   menu, the schedule, the calculator, the interface, clearly the real design, marked as a sample
   where its data is invented.
4. **A marked slot** for anything missing: `<figure data-slot="Photo of the dining room at night, 4:5,
   at least 1600 × 2000 px" style="aspect-ratio: 4 / 5"></figure>`. The slot says what belongs there,
   its shape and size. A missing link or fact inside text is an inline slot (`<a data-slot="web address
   of this piece">title</a>`, shown with a dashed underline). `dk slots` lists every slot for the hand-over.

Never: stock-photo sites hotlinked, fake people (random avatars, AI faces), AI-generated "photos" of the
business presented as real, illustration packs, 3D blobs, isometric scenes, device mock-ups with
invented dashboards.

## 2. Direction and treatment

- **One subject per frame, cropped with intent:** tight on the thing that matters, the subject's weight
  leaning toward the text beside it.
- **Vary ratio and size:** 4:5 beside text, 3:2 or 16:9 across, 21:9 for landscapes, 1:1 only in true
  sets. Equal grids only for equal things (three dishes, four rooms).
- **One treatment for the site:** the look's grade (warm, cool, black and white, high contrast). Apply
  it with consistent photography or a single CSS filter used everywhere, never different filters per
  image.
- **Text and pictures:** set text beside or below photos; on a photo only where the area is calm, with
  enough contrast measured on the actual pixels (never a dark gradient scrim slapped on everything).
- **Captions** on portfolio, editorial and venue sites: what, where, when, credit.
- **People:** real people of the business, photographed as themselves, in one consistent light and
  crop. No faces is better than fake faces.

## 3. Icons

- Often none: a list with words is clearer than icons with words.
- When they help someone find something (contact methods, file types, controls): one family (for
  example Lucide or Phosphor, inline SVG), one stroke width, one size step, `aria-hidden="true"` next to
  a visible label, `currentColor` fill or stroke.
- Never emoji as icons, never icons as decoration in feature cards, never three icon sets.

## 4. Logos

The real logo file (SVG preferred), with its clear space. No logo given: the name set in the display
face as a wordmark. Client and partner logos only when the user confirms permission.

## 5. Video

- Poster image first (the same frame), `muted`, `playsinline`, `preload="metadata"`, a visible pause
  control when it plays by itself, no sound by default.
- Size: about 1 to 2 MB per 10 seconds of hero video (H.264 MP4, plus WebM/AV1 if you can); 720p is
  plenty for a background.
- Under reduced motion: the poster only (no autoplay).
- Scroll-scrubbed footage has its own guide: `footage-scroll.md`.

## 6. Files and loading

- Formats: AVIF or WebP for photos (JPEG fallback through `<picture>` if needed), SVG for logos and
  icons, PNG only for screenshots with flat colour.
- Sizes: export at the largest displayed size × 2, compressed; hero photo under 300 to 500 KB; most
  images under 200 KB. `srcset` and `sizes` for photos that change size across screens.
- Every `<img>` has `width` and `height` (or CSS `aspect-ratio`), `alt` text that says what the picture
  shows (empty `alt=""` for decoration), `decoding="async"`.
- The hero image: never `loading="lazy"`; add `fetchpriority="high"`. Everything below: `loading="lazy"`.
- A different crop for phones: `<picture>` with a portrait source for `(max-width: 40rem)`.

## 7. Alt text

Describe what the picture shows that matters here ("Sourdough loaves cooling on the counter at 7 am"),
not "image of bread". Screenshots: what the screen shows and why it matters. Decorative: `alt=""`.
