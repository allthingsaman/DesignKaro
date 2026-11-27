# Scrubbed footage

The site owner's own video plays as the visitor scrolls: a drone pass over the property, a walk
through the venue, the product turning in the hand. Scroll down and the camera moves forward, scroll
up and it moves back, stop and it holds. The text for each part sits beside the footage on wide
screens and over it on phones. DesignKaro's engine (`assets/footage-scroll.js` with
`assets/footage-scroll.css`) is the one sanctioned JavaScript scroll story; it is light, needs no
libraries, and the page is complete without it.

## 1. When to use it

- **Only with real footage that IS the product or the place:** a property, a venue, a hotel, a
  restaurant's room, a product, a trip, a craft being done. The footage is the proof.
- **Never** with AI-generated "worlds", flythroughs of renders, isometric clay scenes, abstract
  loops or stock video. If there is no footage, use photographs (`imagery.md`) and no scroll story.
- **One per site**, and it is the site's scroll story (`motion.md`: cinematic level; it also stays on
  phones, unlike a pinned GSAP chapter). Nothing else on the page is pinned or scrubbed.
- Three to six parts. Each part is one idea with a short heading and one or two sentences.

## 2. Shooting or briefing the footage

Tell the owner (or their videographer) exactly this:

- **One continuous move per part:** forward, sideways or around, at a steady speed. No cuts inside a
  part, no zooms, no shaky hand-held starts.
- **Steady drift at the start and end of every part:** the camera is already moving when the part
  begins and still moving when it ends. Never start or stop dead.
- **Never reverse across a join:** the camera keeps going the same way from one part into the next.
  Best of all, shoot the whole story as **one take** and cut parts and joins from it (below).
- **Same lens, same light, same time of day** for all parts. Lock exposure and white balance.
- **A portrait version for phones,** shot upright or framed natively in the editor with the subject
  centred. Never rely on the engine cropping a wide clip to a tall screen.
- 24 to 30 frames a second is plenty. 1080p is the most the page uses; 4K is fine to hand over.
- Export SDR (not HDR, not Dolby Vision): iPhones record HDR by default.

## 3. Encoding

```
node <skill-dir>/scripts/dk.mjs footage encode drone.mp4 --out site/media --name 01 --from 0 --to 12.4 --phone --phone-src drone-portrait.mp4
node <skill-dir>/scripts/dk.mjs footage encode drone.mp4 --out site/media --name 01-02 --from 12.4 --to 14.2 --phone --phone-src drone-portrait.mp4
node <skill-dir>/scripts/dk.mjs footage encode drone.mp4 --out site/media --name 02 --from 14.2 --to 25 --phone --phone-src drone-portrait.mp4
```

- **Desktop clip** `<name>.mp4`: H.264, no sound, a keyframe every 8 frames (fast seeking), the file
  index at the front, at most 1920 × 1080, never enlarged. `--crf 20` by default (higher = smaller).
- **Phone clip** `<name>-phone.mp4` (with `--phone`): at most 720 wide, a keyframe every 4 frames,
  `--crf` + 3. Pass the portrait take with `--phone-src`; it is cut with the same `--from`/`--to`, so
  export it from the same take with the same timing. Without it the phone clip is the wide clip made
  smaller, and the tool warns that a phone held upright will crop its sides.
- **Posters:** `<name>.webp` is the first frame (the page shows it until the video paints, and it is
  what reduced motion and no-JavaScript visitors see). `<name>-last.webp` is the exact last frame
  the page shows when the part ends, lossless: the frame a join must start on, and what to compare a
  seam against. The page never loads it: keep the `-last.webp` files out of the published folder
  (they can be 1 to 2 MB each for 1080p footage).
- **Cuts are frame-exact** and the `--to` frame is kept, so when the next piece starts `--from` the
  same time, the join starts on the exact last frame of the part before it.
- The command prints the `data-*` attributes to paste, including `data-duration`.
- **Budgets:** 8 MB per desktop clip, 4 MB per phone clip; the tool warns above them. Over budget:
  shorten the part, raise `--crf`, or `--fps 30`. A whole story should stay under about 25 MB.
- ffmpeg is needed (`dk doctor` checks). `dk footage demo` makes a test page with synthetic clips.

## 4. The HTML pattern

The HTML carries everything: the headings, the text and a poster picture per part. With JavaScript off
or reduced motion on, the section is a calm stack of pictures and text. Copy `footage-scroll.js` and
`footage-scroll.css` from `<skill-dir>/assets/` into the site.

```html
<link rel="stylesheet" href="footage-scroll.css">

<section class="footage" data-footage aria-label="A walk through the house">
  <a class="footage__skip" href="#after-footage">Skip past the video</a>
  <div class="footage__stage"></div>

  <article class="footage__part" data-src="media/01.mp4" data-src-phone="media/01-phone.mp4"
           data-poster="media/01.webp" data-poster-phone="media/01-phone.webp" data-duration="12.400">
    <picture class="footage__poster">
      <source media="(max-width: 40rem), (orientation: portrait) and (pointer: coarse)"
              srcset="media/01-phone.webp" width="720" height="1280">
      <img src="media/01.webp" alt="The drive up to the house through the olive grove"
           width="1920" height="1080" fetchpriority="high">
    </picture>
    <div class="footage__text">
      <h2>The approach</h2>
      <p>Four hundred metres of gravel through the old grove, the house hidden until the last bend.</p>
    </div>
  </article>

  <div data-join aria-hidden="true" data-src="media/01-02.mp4" data-src-phone="media/01-02-phone.mp4"
       data-poster="media/01-02.webp" data-poster-phone="media/01-02-phone.webp" data-duration="1.800"></div>

  <article class="footage__part" ...>  <!-- the next part, the same shape; later posters loading="lazy" -->
  </article>
</section>
<div id="after-footage" tabindex="-1"></div>  <!-- or the id of the next section -->

<script src="footage-scroll.js" defer></script>
```

- The poster `media` query is the same one the engine uses to pick phone clips; keep them equal.
- Keep `data-duration` (the encode command prints it): with it the page lays out every join before
  any video has loaded; without it the page settles once each clip's length is known.
- `alt` says what the footage shows. The stage itself is hidden from screen readers; the poster
  pictures stay readable to them.
- A part without a join next to it dissolves into the next part. A join plays straight through.
- The text inside a part can hold a link or a button: it is focusable only while its part is visible,
  and a focused part always shows at full strength.
- Plain HTML, React, Vue, Astro: the same markup; in a component, call
  `FootageScroll.mount(el)` after it renders and `instance.destroy()` when it leaves.

## 5. Tuning

| What | Where | Default | Effect |
|---|---|---|---|
| Part length | `data-scroll` on a part | `1.5` | Viewport heights of scroll for the part. Longer = slower footage. |
| Dwell | `data-linger` on a part or the section | `0.3` | 0 to 1: the footage slows in the middle of the part, where its text sits, and moves a little faster at the edges. Keep it at 0.6 or less. |
| Join length | `data-scroll` on a join | worked out | Leave it out: the engine sets it so the footage moves at the same speed on both sides of the join. |
| Dissolve | `data-fade` on the section | `0.3` | Viewport heights over which a part fades into the next when there is no join. |
| Seam blend | `data-seam` on the section | `0.05` | The short blend at a join. |
| Layout | `data-layout="over"` on the section | beside | Full-bleed footage with the text on panels over it, also on wide screens. |
| Look | `--footage-text-width`, `--footage-radius`, `--footage-panel`, `--footage-position` | from the site's tokens | Set in the site's CSS; the defaults sit in `@layer footage`, so the site always wins. |

## 6. Checking it

1. `node <skill-dir>/scripts/dk.mjs footage seams <page>`: screenshots on both sides of every join and a
   similarity score. A low score means the join does not start on the last frame of the part before
   (re-cut it from the `-last.webp` frame) or the colours differ (same take, same export settings).
2. **By eye, on a real computer:** scroll slowly through every join, then flick fast past each one.
   No jump, no flash, no clip showing at the wrong moment, the text readable while it is in view.
3. **Phone:** in the browser's device mode with the CPU slowed 4×, and on a real phone if you can.
   The portrait clips load (state shows `phone: true`); scrubbing stays smooth; the address bar
   sliding in and out does not make the page jump.
4. **iOS Safari** (a real iPhone or the Simulator): the first frame is never blank, the first touch
   does not jump.
5. **Reduced motion on:** no video downloads at all (Network panel), just the posters and text.
6. **JavaScript off:** every heading, paragraph and poster is there and readable (`dk shots` checks it).
7. `FootageScroll.instances[0].state()` in the console shows the current part, its time and which
   clips are loaded; `running` turns false when nothing moves.

## 7. What not to do

- No AI-made or rendered footage, no stock, no loops that are not the business.
- No second scroll story on the same site, no smooth-scroll library on top of it, no scroll hijacking.
- No particles, glows, gradients over the footage, progress dots, "01 / 05" counters, small capitals
  labels above the headings, or a "scroll to explore" cue: the footage moving is the cue.
- No text burned into the video: the words live in the HTML, where they can be read, translated and
  found.
- No clip over its budget, no 4K on the page, no sound.
- No cropping a wide clip for phones when a portrait take exists or can be shot.
- Never hide the text until the script runs: the plain HTML must read well on its own.
