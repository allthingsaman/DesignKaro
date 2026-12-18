# Credits

DesignKaro is written for this project, and it brings together the best of several open works. Thank
you to their authors. Where material was adapted, its licence notice is kept below, as the licences ask.

- **Hallmark** (MIT, Hallmark contributors): the idea of a hard floor against the defaults models fall
  into, dealing a different direction per build so sites do not converge, a checker that names AI tells,
  one idea per screen, real material over invented proof. DesignKaro's looks adapted from Hallmark's
  themes, its page shapes adapted from Hallmark's macrostructures, and several checks and review points
  adapted from Hallmark's gates say so in their own files ("Origin: adapted from Hallmark…").
- **scroll-world** by cyw (MIT): scroll-scrubbed video as a page's story, and the engineering behind it:
  seek coalescing, keeping the poster until the first seek on iOS, priming video on the first touch,
  ignoring height-only resizes on phones, encode settings for fast seeking, checking joins between clips
  on both sides, style-consistent generation of a set of shots. DesignKaro's engine is a new
  implementation.
- **ai-studio-skill** by Scrolltide (the skill under MIT; its library builds are all rights reserved, and
  none of them is used here): ideas for scroll pages, taken as ideas only. Checking a page at points down
  its scroll and at chosen stops, catching a pinned stage that never moves, a dark page's light canvas
  and a scroll left locked; still frames on a canvas instead of seeking a video, loaded coarse to fine;
  holds and focus points; handing a pinned stage over with a block of the next section's colour; a focus
  line for a sideways strip; a counter that reads the same timeline as the line it describes; a name set
  edge to edge by measuring it. DesignKaro's checks, engine code and recipes are its own.
- **claudedesignskills** by the Claude Skills Project (MIT): its library guides helped map what not to
  do, and a few engineering details (spring damping ratio, `will-change` timing, ScrollTrigger hygiene,
  Lottie and canvas budgets).
- **GSAP** by GreenSock (Webflow): DesignKaro's GSAP guide follows GSAP's documentation and GreenSock's
  official agent guidance. GreenSock's gsap-skills (github.com/greensock/gsap-skills, MIT) is included
  unchanged in `references/vendor/gsap-skills/` with its LICENSE. Sites load GSAP itself from a CDN or npm
  under GreenSock's standard licence; `dk gsap add` downloads it with its licence headers intact.
- **Fonts** in the looks are from Google Fonts (SIL Open Font License) and Fontshare (ITF Free Font
  License); they are loaded by the sites, not shipped here.

---

## Licence notices

### Hallmark

```
MIT License

Copyright (c) 2026 Hallmark contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### scroll-world

```
MIT License

Copyright (c) 2026 cyw

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### gsap-skills (included in references/vendor/gsap-skills/)

MIT License

Copyright (c) 2026 GreenSock

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
