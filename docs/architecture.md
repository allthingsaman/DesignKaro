# How DesignKaro is built

DesignKaro is a Claude Code skill: `SKILL.md` at the root is what Claude reads first, `references/`
holds the design knowledge it loads when needed, and `scripts/` holds one command-line tool, `dk.mjs`,
that Claude (or a person) runs. Everything is plain Node.js (version 22 or newer) with **no npm
dependencies**: no `npm install` is ever needed. A browser (Chrome, Edge, Chromium or Brave) is used for
screenshots, and ffmpeg for the footage tools; both are optional and found automatically.

```
SKILL.md                 the designer's brief to Claude: modes, flow, the floor, what to load
README.md                for people: what it does, install, how to use it
references/              design knowledge, one topic per file, loaded only when needed
references/shapes/       one file per page shape (sections, hero, nav, footer, phone); dealt by dk deal
references/stacks.md     every language and framework: where templates, styles, tokens and fonts live
references/gsap/         tested GSAP recipes (scroll, text, layout, SVG, interaction, menus), each verified in examples/gsap-lab
references/vendor/       GreenSock's own gsap-skills (MIT), unchanged, for API detail
looks/looks.json         the curated looks: tokens, fonts, character (read by dk.mjs and by Claude)
looks/cards/             one short card per look: when to use it, its signature, what to avoid
assets/base.css          the shared base stylesheet `dk init` copies into a project
assets/footage-scroll.js the scroll-scrubbed footage engine (with footage-scroll.css)
scripts/dk.mjs           the command-line tool; each command lives in scripts/lib/
tests/                   node:test tests (run: npm test, or node --test "tests/*.test.mjs")
docs/                    checks.md (every check), this file
examples/                sample sites made with DesignKaro, used as test cases
```

## dk.mjs commands and their modules

`scripts/dk.mjs` parses the first word and calls `run(args)` from the module; each `run` returns an
exit code (0 fine, 1 FAIL found or error, 2 bad usage). Shared helpers live in `scripts/lib/util.mjs`
(argument parsing, colours in the terminal only when stdout is a TTY, walking folders with the skip
list from `docs/checks.md`).

| Command | Module | What it does |
|---|---|---|
| `dk looks [list\|show <slug>\|suggest "<words>"\|tokens <slug>\|contrast <file>]` | `lib/looks.mjs` | Lists the looks, shows one, suggests three for a brief (avoids looks used recently on this computer, kept in `~/.designkaro/history.json`), prints a look's tokens without writing anything, checks a palette's contrast. |
| `dk init --look <slug> [--out <dir>] [--custom] [--tailwind]` | `lib/init.mjs` | Writes `tokens.css` (the look's tokens, light and dark) and `base.css` (from `assets/base.css`) into the project, prints the font `<link>` tags and records the look in the history. `--tailwind` also prints a Tailwind v4 `@theme` block mapping the tokens. |
| `dk check <paths> [options]` | `lib/check/index.mjs` + `lib/check/rules/*.mjs` | The static checks in `docs/checks.md` (groups T, F, M, L, A, C, I, S). `lib/check/templates.mjs` first blanks template syntax (Jinja/Django, Twig, Liquid, Handlebars, Go, ERB, EJS, JSP, PHP, Blade, Razor, Angular, HEEx, Thymeleaf, Smarty), keeping lengths and line numbers, so server templates and components in any language are read like HTML. |
| `dk shots <file\|folder\|url> [--out <dir>] [--pages a.html,b.html\|'#/,#/queue'] [--dark] [--share] [--compare <before shots folder>] [--returning] [--cookie name=value]… [--header 'Name: value']…` | `lib/shots.mjs` (uses `lib/browser.mjs`, `lib/serve.mjs`, `lib/assets.mjs`, `lib/secrets.mjs`) | Screenshots (plus screen-sized pieces of long pages, and blurred grey "squint" views of the first screen) and the R checks; `--dark` asks for the dark colour scheme; `--share` saves a 1200 × 630 `share.png` from the hero and prints the share tags the page lacks. Saves each page's CSS and JS (address, sha256, cache headers) as `assets.json` (`lib/assets.mjs`: R19, and R18 with `--compare` against an earlier run); `--returning` reloads each page normally and notes what came from the browser's saved copy. `#/routes` of single-page apps get their own folders; `--cookie` and `--header` get past a login or key, and `lib/secrets.mjs` hides their values and keys in addresses (`?k=•••`) in all output. Works on any running site, whatever it is written in. |
| `dk deal [--kind <k>] [--material photo\|product\|words] [--job <j>] [--look <slug>] [--seed <n>] [--json]` | `lib/deal.mjs` | Deals a page shape, hero posture, nav, footer, first section and two compositions to leave out, fitted to the kind of site and stepping away from recent deals on this computer (`~/.designkaro/deals.json`). |
| `dk tokens <look\|tokens.css\|folder> --format <f> [--both] [--out <path>] [--prefix <p>]` | `lib/tokens.mjs` | Reads a look or a site's own `tokens.css` and writes it as CSS, SCSS, Less, Tailwind 3 or 4, JSON, DTCG, a Tokens Studio file (Figma), Flutter, Jetpack Compose, SwiftUI or Android resources. |
| `dk slots <paths> [--json]` | `lib/slots.mjs` | Lists every `data-slot` (material still to give) with file and line. |
| `dk footage encode <video> [--out <dir>] [--phone]` | `lib/footage.mjs` | ffmpeg recipes for scroll-scrubbed video, plus poster frames. |
| `dk footage seams <file\|url>` | `lib/footage.mjs` (uses `lib/browser.mjs`) | Screenshots on both sides of each join and a similarity score. |
| `dk footage demo [--out <dir>]` | `lib/footage.mjs` | Makes test clips with ffmpeg and a demo page for the engine. |
| `dk footage plan [--parts 4] [--style "…"] [--phone] [--legs] [--out <file>]` | `lib/footage.mjs` | A fill-in plan for generating footage when the owner has none (`.designkaro/footage-plan.md`): one style line, start and end frames, joins. |
| `dk gsap recipes [--json]` · `dk gsap add [--plugins ScrollTrigger,SplitText] [--out js/vendor] [--dry-run]` | `lib/gsap.mjs` | Lists the tested GSAP recipes in `references/gsap/`; `add` downloads the pinned GSAP core and plugins from cdnjs into a project (licence headers kept) and prints the `<script>` tags in order. |
| `dk doctor` | `lib/doctor.mjs` | Node version, browser found, ffmpeg found, what works. |

## Browser access without dependencies (`lib/browser.mjs`)

Finds a Chromium-family browser (`CHROME_PATH` first, then the standard install paths of Chrome, Edge,
Chromium and Brave on Windows, macOS and Linux), starts it headless with `--remote-debugging-port=0` and
a temporary profile, reads the port from `DevToolsActivePort`, and talks the Chrome DevTools Protocol
over Node's built-in `WebSocket`. It exposes a small page API:

```js
const browser = await launch();            // throws a plain-words error when no browser is found
const page = await browser.newPage({ width: 1440, height: 900, reducedMotion: false, javaScript: true });
await page.goto(url);                      // waits for load and a quiet network (500 ms, 10 s cap)
await page.evaluate(fn | string, ...args); // returns JSON-able values
await page.scrollTo(y);
await page.screenshot(path, { fullPage, clip }); // clip: { x, y, width, height, scale }
await page.click(x, y);                    // a real mouse click
await page.press('Tab', { shift: true });  // a real key press (Tab, Enter, Escape)
page.consoleErrors; page.failedRequests;   // collected since goto
await browser.close();                     // always kills the process and removes the profile

browser.cookies = [{ name, value }];       // set for the address of every goto (host only, path /)
browser.headers = { 'X-Key': '…' };        // sent with every request of every new page
browser.recordAssets = true;               // pages keep each CSS and JS response, body hashed on arrival
await page.assets();                       // { page, assets: [{ url, type, status, headers, sha256, size, cache }] }
await page.reload();                       // a normal reload (F5), waited for like goto
```

Every page gets its own browser context (no shared cache, cookies or storage), so each run is a first
visit; `page.reload()` in the same page is how `--returning` sees a second one. A `goto` to an address
with a `#/route` waits a little longer for a single-page app to draw it, and a change of fragment alone
(no new document) does not wait for a load event that never comes.

`lib/serve.mjs` serves a local folder over `http://127.0.0.1:<random port>` so pages with fonts,
modules and fetches work the same as on a real host (file:// does not).

## The footage engine contract (`assets/footage-scroll.js`)

Plain script, no dependencies, works without a build step. The page's HTML carries the content (each
section's heading, text and a poster `<img>`), so the page is complete without JavaScript; the engine
enhances it:

```html
<section class="footage" data-footage>
  <div class="footage__stage"><!-- the engine puts the videos here --></div>
  <article class="footage__part" data-src="media/01.mp4" data-src-phone="media/01-phone.mp4"
           data-poster="media/01.webp" data-poster-phone="media/01-phone.webp" data-scroll="1.6">
    <h2>…</h2><p>…</p>
  </article>
  <!-- more parts; an optional <div data-join data-src="media/01-02.mp4"> between parts is a join clip -->
</section>
<script src="footage-scroll.js" defer></script>
```

`window.FootageScroll.mount(element, options)` returns an instance; every `[data-footage]` element is
mounted automatically on `DOMContentLoaded`. Each instance exposes, for checks and tests:

```js
instance.seams()      // [{ index, from, to, scrollY, fadeEnd, kind: 'join' | 'cut' }]: where one clip hands
                      // over to the next; at scrollY the outgoing clip shows its last frame, by fadeEnd the
                      // incoming one has fully faded in. 'cut' is a deliberate dissolve between two parts.
instance.state()      // { segment, time, ready, reducedMotion, phone, loaded, opacity, live, running,
                      //   playhead, target, fade, settled }
instance.element      // the mounted section
instance.destroy()
```

Optional attributes: on a part or join `data-duration`, `data-linger`; on the section `data-fade`,
`data-seam`, `data-linger`, `data-layout="over"`, `data-skip-label`. A `.footage__text` wrapper in each
part is optional (the engine adds one). `FootageScroll._math` exposes the pure maths for the tests.
`dk footage encode` also takes `--phone-src`, `--name`, `--from`, `--to`, `--fps` and `--crf`.

Tested in headless Chrome (desktop and phone emulation, reduced motion, no JavaScript, servers with
and without byte ranges); not yet on a real iPhone, Safari or Firefox.

`window.FootageScroll.instances` lists the mounted instances. Under `prefers-reduced-motion: reduce` the
engine never loads video: the posters and text stay as in the HTML.
