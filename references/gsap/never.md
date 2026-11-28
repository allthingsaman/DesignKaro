# Patterns that look AI-made: never

Each is what a generator reaches for, or what a template ships. The reason is what it costs the
visitor; the instead is the recipe to use. `dk check` catches the ones marked with a check ID.

## Never, and why

1. **The same fade-up on every section.** When everything moves, nothing is emphasised, and every
   section makes the reader wait. Instead: one reveal family on one kind of element (`scroll.md` batch
   reveals, or `text.md` for statements). (M8 for AOS.)
2. **Headlines revealed letter by letter.** Letters are not how people read; the word only exists at the
   end, and it is the most generated look there is. Instead: lines or, for a short line, words (`text.md`).
3. **ScrambleText or typewriter headings.** They hide the words while people try to read them. Instead:
   set the heading still; ScrambleText only on one technical label (`text.md`). (M8.)
4. **Scroll-linked parallax on pictures.** A template tell that makes some people feel sick and moves
   the picture away from where its caption is. Instead: a still picture, or one CSS clip reveal on the
   lead photograph (`motion.md`). (M11.)
5. **Zooming the hero picture on scroll.** Decoration that crops the client's photograph while people
   look at it. Instead: show it whole.
6. **A horizontal pinned gallery for three cards.** The visitor gives up their scroll wheel for content
   that fits on one screen. Instead: a grid; horizontal sections only for long sideways content, with a
   skip link (`scroll.md`).
7. **Pinning content that is not a sequence.** The page stops and nothing changes: that is waiting.
   Instead: pin only real steps, one section per site, one screen per step (`scroll.md`).
8. **Reveals that replay every time** (`toggleActions: "play reverse play reverse"`). Content vanishes
   when you scroll back to it. Instead: `once: true`.
9. **Elastic, bounce and back eases on interface elements.** Toys wobble; tools settle. Instead:
   `expo.out` in, `power2.in` out, `none` when scrubbed. (M7.)
10. **Durations over a second** (except a scrubbed section or a journey the visitor starts). The visitor
    waits for the page. Instead: 0.12 / 0.22 / 0.42 s, 0.6 to 0.8 s for a reveal with its stagger.
11. **Counting up invented or rounded numbers** ("10,000+ happy clients"). It is a claim; animating it
    makes it louder. Instead: a real figure with its source (`numbers.md`). (C4.)
12. **Magnetic everything, custom cursors, cursor followers.** They take the cursor away from its owner.
    Instead: one main button leaning at most 6 px, or nothing (`interaction.md`). (M12.)
13. **Smooth-scroll takeovers** (ScrollSmoother, Locomotive Scroll). They move the whole page with
    transforms, break `position: sticky` and fight the visitor's own scrolling. Instead: native
    scrolling; Lenis only if truly wanted, synced (`../gsap.md`). (M8.)
14. **Content that flashes in after load.** The page paints, hides the headline, then reveals it. Instead:
    the flash-free hero (`intros.md`).
15. **A loader before the page** ("Loading 87%") or an intro that locks scrolling. Instead: the page
    itself, fast; a hero reveal under a second.
16. **Endless loops**: rotating badges, floating blobs, marquees without a pause control. Motion that
    never ends pulls the eye from the content forever. Instead: things end. (M9.)
17. **The whole page cascading in on load** (every element staggered). The last element arrives seconds
    late. Instead: only the hero moves in the first screen.
18. **Scroll-drawn decorative squiggles and blobs.** A drawing that explains nothing. Instead: draw only
    real diagrams, routes and signatures (`svg.md`).
19. **Text flipping in 3D** (`rotationX` on split lines or letters). A gimmick that makes text unreadable
    mid-way. Instead: a masked rise.
20. **Animating width, height, top, left or margins.** The page lays itself out again every frame and
    stutters. Instead: `x`, `y`, `scale`, `opacity`, or Flip with `scale: true` on empty boxes (M2).
21. **Reduced motion as `duration: 0`.** The effects still run, so content still hides, flashes and jumps.
    Instead: nothing runs under reduced motion; the CSS end state shows (`../gsap.md`). (M3.)
22. **Hiding content with a top-level `gsap.from()` or `gsap.set()`.** A blocked CDN or a script error
    leaves the page blank. Instead: hide only under `.motion`, added by the motion script. (M4.)
