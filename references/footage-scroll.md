# Scrubbed footage

The site owner's own video plays as the visitor scrolls: a drone pass over the property, a walk
through the venue, the product turning in the hand. Scroll down and the camera moves forward, scroll
up and it moves back, stop and it holds. The text for each part sits beside the footage on wide
screens and over it on phones. DesignKaro's engine (`assets/footage-scroll.js` with
`assets/footage-scroll.css`) is the one sanctioned JavaScript scroll story; it is light, needs no
libraries, and the page is complete without it.

## 1. When to use it

- **Real footage that IS the product or the place, first:** a property, a venue, a hotel, a
  restaurant's room, a product, a trip, a craft being done. The footage is the proof.
- **No footage?** Offer photographs (`imagery.md`) and no scroll story. Generate footage only when
  the owner asks for it, or has none and chooses it over photographs: section 8. Generated scenes are
  never passed off as the real place.
- **Never** stock video, abstract loops, or the isometric clay-miniature look unless the owner asks
  for it by name (it is the look of every generated scroll site).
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

### Still frames instead of a video

A part (or a join) can be a set of still pictures instead of a clip: every frame is a WebP file and
the engine draws the one the scroll asks for on a canvas. There is no video seek to wait for, so it
scrubs evenly on phones, where seeking a video is slow and uneven (iPhones above all).

| | Video clip (`encode`) | Still frames (`frames`) |
|---|---|---|
| Smoothness | good on computers; uneven on some phones | the same everywhere |
| Size | small: 8 MB budget for 12 s of 1080p | larger: 12 MB budget, about 10 s at 24 fps |
| Best for | long parts, slow footage, many parts | short parts, fast moves, a hero part, phones first |

```
node <skill-dir>/scripts/dk.mjs footage frames drone.mp4 --out site/media --name 01 --from 0 --to 8 --phone --phone-src drone-portrait.mp4
```

- **Desktop set** `<out>/<name>/0001.webp …`: at most 1600 wide (`--width`), 24 frames a second
  (`--fps`, never more than the source), WebP `--quality 72`. **Phone set** `<out>/<name>-phone/`
  (with `--phone`): at most 720 wide. Never enlarged; cuts are frame-exact like `encode`.
- The colours are converted for WebP (which browsers decode as BT.601), so frames and video clips of
  the same take match at a handover.
- The first frame is the poster: point `data-poster` and the `<img>` at `<name>/0001.webp`, so the
  poster and the first frame are one download.
- **Budgets:** 12 MB and 40 KB a frame on average for the desktop set, 6 MB and 25 KB for the phone
  set, at most 600 frames; the tool warns above them. Over budget: shorten the part, `--fps 20`,
  lower `--quality` or `--width`, or use a clip for this part.
- A rerun to the same folder replaces the frames and removes any left past the new end.
- The command prints the attributes: `data-frames`, `data-frames-phone`, `data-count`, `data-fps`,
  `data-poster`, `data-poster-phone` (and `data-count-phone` if the two sets differ). A part can
  have both `data-src` and `data-frames`: the frames win, and if they fail to load the video plays. Mixing is fine: frames for the hero part,
  clips for the rest.
- `dk footage demo --frames` makes the test page with frames instead of clips.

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
| Hold | `data-hold` on a part or the section | `0` | Viewport heights of scroll where the footage stands still in the middle of the part, while its text is up (it replaces the dwell). Try `0.5`; at most 0.8 of the part. The footage eases into and out of the stop and moves faster at the part's ends, so a join beside a held part is shorter. |
| Focus point | `data-focus`, `data-focus-phone` on a part | `--footage-position` | The point of the picture kept in view when the screen crops it, as in `object-position` (`"60% 35%"`). A join glides from one part's point to the next. Set it whenever the subject is not in the centre. |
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
   clips are loaded (`frames` shows how many still frames each set has loaded); `running` turns
   false when nothing moves.
8. `dk shots` checks the stage: if the footage never moves across the section's scroll (R23), or
   the stage scrolls away instead of staying in place, it says so, with four pictures down the
   section's scroll. `--stops 30,33,36` adds pictures at chosen points of the page (in percent), to
   catch a hold or a text panel fully in view.

### The hand-over at the end (the apron)

When the last part ends, the stage scrolls up and the next section comes in under it. If the
footage ends dark and the next section is light, a hard line crosses the screen. Make the colour
under the stage the next section's colour: set `background` on the `.footage` section to the next
section's background, and end the last part on a frame close to it (a fade to the sky, a wall, the
table). For a pinned GSAP chapter, the same rule: its last layer carries a block of the next
section's colour below it, so the chapter climbs away and the page carries on with no seam.

## 7. What not to do

- No generated scene shown as the real place or product, no stock, no loops that are not the
  business.
- No second scroll story on the same site, no smooth-scroll library on top of it, no scroll hijacking.
- No particles, glows, gradients over the footage, progress dots, "01 / 05" counters, small capitals
  labels above the headings, or a "scroll to explore" cue: the footage moving is the cue.
- No text burned into the video: the words live in the HTML, where they can be read, translated and
  found.
- No clip over its budget, no 4K on the page, no sound.
- No cropping a wide clip for phones when a portrait take exists or can be shot.
- Never hide the text until the script runs: the plain HTML must read well on its own.

## 8. When there is no footage: generating it

Real footage first, always. Generate footage only when the owner asks for it, or has none and chooses
it over photographs. Start with `node <skill-dir>/scripts/dk.mjs footage plan --parts 4 --style "…"`
(add `--phone` for the portrait version, `--legs` for the sequential chain below): it writes
`.designkaro/footage-plan.md`, a form to fill in with the owner before anything is generated.

### Honesty

- Generated scenes are never presented as the real place or product. For a property, venue, hotel or
  product people will visit or buy, say so on the page ("Illustrative footage") and keep every claim
  in the text true. Never generate the owner's real rooms, views or products and let them pass as
  filmed.
- Generated footage suits a concept, a process, a mood, the story of the business, or a product that
  does not exist yet (shown as a concept).

### Art direction

- **Brand-true or photoreal first:** the brand's own palette, materials and light; architectural
  photography language for spaces, product photography for objects, documentary light for craft.
- **The isometric clay miniature only when the owner asks for it.** It is what every generated scroll
  site looks like and it reads as AI at a glance. Same for glossy toys and neon night scenes.
- Write **one style preamble** of two to four sentences: the medium (photograph, film still), the
  light, the palette by name, the materials, the lens, then "No text, no letters, no numbers, no
  logos, no people." Paste it **byte for byte** into every still and every clip prompt; never retype
  it. Avoid people: faces and hands drift from frame to frame.
- Compose every still with the subject in the centre: the stage crops with `object-fit: cover`.

### Cohesion

- **One image model and one image source** for every still of the site, **one video model** for every
  clip. Each model has its own colour, grain and motion; mixing them shows as a pop at the seam even
  when the frames hand over exactly.
- Make each start still in the clip's own shape (16:9 for the wide chain, 9:16 for the phone chain).
- Approve one still first and pass it as the style reference for the others, **except photoreal
  rooms**: a reference image clones the same room. There, cohesion comes from the preamble alone.
- Lay every still side by side (one contact sheet) and review the set before any video: same angle
  family, palette, light and time of day. Regenerate the odd one out. Video costs far more than
  stills; never animate a set that is not approved.

### Camera grammar and the handover

Inside one clip the camera is free: an orbit, a crane, a push in that eases back are all fine.
**Across a join it never reverses**: that reads as a rewind. Pick the move from the concept:

| Concept | The move inside each part |
|---|---|
| Luxury, a product | a slow half orbit around the hero object, then on past it |
| Property, hospitality | a steadicam glide through doorways; a gentle crane up in tall rooms |
| Industrial, a process | a low lateral track along the line, foreground sliding past |
| Travel, outdoors | a rise and reveal over the land, then a slow descent toward the next place |
| Craft, food, detail | push in close to the work, ease back, carry on |

The **handover contract**, in every clip prompt word for word: each part **ends** by settling into a
slow, steady forward drift toward the next scene (its last second), and the next part or join
**begins** by continuing that same drift. A prompt shape that keeps it:

```text
Single continuous camera move, no cuts. Continue the same slow, steady forward glide. [THE MOVE].
The camera moves into [SCENE] toward [FOCAL POINT]. In the final second, settle into a slow, steady
forward glide toward [THE NEXT SCENE]. [STYLE PREAMBLE] Smooth, slow, subtle parallax. No text.
```

Look at every clip's last frame before going on: it should look like a frame from a calm forward
glide (no sideways blur, no half-finished orbit). If not, generate that clip again.

### Two ways to chain the parts

- **Sequential legs** (`--legs`): part 1 starts from the approved still; every later part starts from
  the previous part's real last frame, `<name>-last.webp` from `dk footage encode` (lossless, exactly
  what the page shows at the seam). Give no end image: an end image of a wide shot makes the camera
  pull back. Seams are exact and the camera only ever moves forward, so there are no join clips; set
  `data-fade="0.05"` on the section (a short blend, not a dissolve) and give every part the same clip
  length, `data-scroll` and `data-linger`, so the speed matches at each seam. The cost: strictly one
  after another, and generating an early part again means generating every part after it again.
  **Use it for grounded and photoreal walkthroughs**, anything where the camera must only go forward.
- **Parts and joins**: every part starts from its own approved still, all at once; then each join
  clip starts on the exact last frame of the part before (`<name>-last.webp`) and ends on the first
  frame of the part after (its `<name>.webp`). Faster, and one part can be redone alone (only its two
  joins follow), but the model must take both a start and an end image, and the end lands close, not
  exact (the engine's seam blend covers a small miss; a different layout is a retake). The engine
  sets each join's length so the speed stays continuous. **Use it when parts must be redone
  independently, when time matters, or for a miniature "fly over to the next island" world**, where
  a pull up and out between parts is the charm (in a realistic world that reversal is a stutter).

### Qualifying a model: two cheap probes

Before a build, and again whenever the provider, the model or its options change, run two probes at
the cheapest resolution and length:

1. **Start frame:** a real approved still and a forward-glide prompt. Frame 0 of the result must
   match the still to codec noise, **about 30 dB PSNR or more**, and the camera must actually glide
   forward. Measure it (the size comes from `ffprobe` on the clip):
   `ffmpeg -i probe.mp4 -i still.png -lavfi "[0:v]select=eq(n\,0)[f];[1:v]scale=W:H[s];[f][s]psnr" -f null -`
2. **End frame** (joins only): start on one still, end on a different one. The last frame must land on
   the requested composition: same layout and props (a near miss around 27 dB is fine).

The known false pass: an endpoint that **silently ignores the image** when a prompt is present and
generates from the text alone. The clip can look right and match the style, but frame 0 is far below
30 dB, and it may be billed at the text-only price. Always measure frame 0; never judge from a
thumbnail. The opposite failure: image only, frame 0 matches, but the camera ignores the prompt.

### The cost gate

Prices change and differ by plan, so never quote one from memory.

1. Generate **one still and one clip** at the final settings. Read what they really cost (the balance
   before and after, or the cost the provider reports for the run).
2. Work out the whole site: stills (one per part; one in all for sequential legs), clips (one per part,
   plus parts − 1 joins), **about 15% more for retakes** (more for interiors: content filters flag
   innocent bedrooms, pools and spas), and **about double with a native phone version**.
3. Show the owner the table (the plan has it). **Warn when the total is above 70% of their balance.**
   Get a clear yes before spending.
4. A **draft pass** at the cheapest tier (lowest resolution of the same model) approves the journey
   and the seams before the final render. A run that stops for lack of credit keeps its finished
   clips; carry on after a top-up.

### Phone version, encoding and checks

- The phone version is a **second chain rendered natively in 9:16** from portrait stills (the scene
  recomposed for portrait, subject centred), chained from its own frames, never the wide clips'. It
  must be complete: one portrait part between cropped neighbours pops at both seams. If the budget
  cannot cover it, say so; the wide clip made smaller (`--phone` without `--phone-src`) is a stopgap
  the owner approves, never a silent default.
- Download every result at once (links expire) and keep the raw files. Encode each clip with
  `dk footage encode <raw> --name 01 --phone --phone-src <raw portrait>`; for sequential legs, encode
  each leg before generating the next, so its `-last.webp` exists.
- Then `dk footage seams` and your eyes. **Judge a seam by its composition:** a correct generated seam
  can read only 18 to 25 dB at full size, because fine detail shimmers from frame to frame; a wrong
  one shows a different layout or different props. The seams tool compares smaller frames against
  the footage's own motion, so trust its verdict, then look at the pair.
- A clip a content filter keeps refusing: generate it again, then reword it ("empty, unoccupied,
  architectural"), then, for one short join only, render it with another model from the same two
  frames (a slight change of look beats a gap), or leave that join out and let the parts dissolve.
