<p align="center">
  <img src="https://res.cloudinary.com/amanupadhyay1211/image/upload/f_auto,q_auto,w_600/v1795801456/Creative_Blue_Bird_Designer_Sticker_1_lczjjq.png" alt="DesignKaro mascot: a cheerful cartoon bowerbird designer in yellow sneakers, holding a fan of colour swatches, a yellow pencil and a set-square beside a website layout card, in front of its twig bower decorated with blue flowers and blue bottle caps" width="260">
</p>

# DesignKaro 🎨

**Your personal UI/UX designer, inside Claude Code.** Tell it what your website is for and it designs
the pages for you. Point it at a website you already have and it audits it, polishes it or redesigns it.
Either way, the result looks classy, professional and made by a person, never like the generic page
every AI tool produces.

*"Design karo" is Hinglish for "design it".* DesignKaro is part of the same family as ClipKaro (clips
your videos) and PostKaro (posts them). Its mascot is a bowerbird: in nature, the bowerbird is the bird
that designs, building a little stage of twigs and arranging blue flowers and found treasures on it until
it looks just right.

> 💡 **Use it smartly:** [BE-SMART-USER.md](BE-SMART-USER.md) shows what material matters most, what to
> type for each situation, which look and motion level fits, and what you can do for free without
> Claude. New to all this? Start with the [user guide](docs/user-guide.md).

## See it

**A typical AI-made page, and the same page after DesignKaro.** Same business, same order form, same
data sent. The purple gradient, the slogan and the made-up numbers are gone. The first screen now says
what the business is, where it is, and when it roasts.

| Before: a typical AI-made page | After DesignKaro |
|---|---|
| ![Before: a purple gradient, a gradient headline saying Elevate Your Coffee Experience, two equal buttons](docs/images/redesign-before.webp) | ![After: warm paper, a headline saying where and when the coffee is roasted, roast days, delivery and shipping set as facts beside it](docs/images/redesign-after.webp) |

**Sites made with DesignKaro while testing it** (all fictional businesses):

| A writer's site (quiet, editorial) | A developer tool (dark, technical) |
|---|---|
| ![A writer's site: a large serif headline, a reading-first page and a newsletter band](docs/images/writer.webp) | ![A developer tool's page: install commands and a real sample of the tool's output instead of an illustration](docs/images/devtool.webp) |

| A film festival (cinematic: the programme plays as you scroll) |
|---|
| ![A film festival site, scrolled: the dates set huge on a dark page, then the programme holds still and changes session by session while a playhead steps along a time ruler, from day one to day two](docs/images/conference.gif) |

**Scroll stories from its lab of tested animations** (recorded in a real browser while the page scrolls):

| A route drawn by the scroll | A sideways section with a focus line |
|---|---|
| ![A train line drawn as the page scrolls: the train rides the end of the line and the count goes from 1 of 7 to 7 of 7 stations exactly as it reaches each one](docs/images/route.gif) | ![Seven steps sliding sideways while the section holds still: the step nearest the middle is at full strength, the others dimmer, and a counter reads Step 1 of 7 to Step 7 of 7](docs/images/focus.gif) |

**Any language:** the same AI-made page, served by a Python Flask app and redesigned inside its own
Jinja templates. Every route and form field stayed the same.

| Flask app, before | Same Flask app, after |
|---|---|
| ![The Flask café page before: a purple gradient and a centred slogan](docs/images/flask-before.webp) | ![The Flask café page after: parchment paper, the price list and the order form on the first screen](docs/images/flask-after.webp) |

👉 **[Everything it can do](docs/what-it-can-do.md):** real, well-known websites of each kind it can make
(cinematic, classy, product, bold), and what it can't do.

## What it does

**New website.** You describe the business ("a family bakery in Pune, warm and homely, people should
come in or call to order cakes"). DesignKaro asks a few short questions (or decides for you if you say
"go ahead"), picks a look that fits, plans the pages, builds them, checks them in a real browser on a
desktop and a phone, fixes what it finds, and hands you the site with a list of the photos and facts it
still needs from you.

**Existing website.** Point it at a folder or a running site:
- **Audit:** a short, ranked list of what makes the site look generated, broken or careless, with fixes.
- **Improve:** fixes those things inside your site's own code and style.
- **Redesign:** a new look, keeping your content, pages and everything that works.
- **Extend:** a new page or section that matches the rest of the site.

**Any website, whatever it is written in.** If it has a page in a browser, DesignKaro can design it:
plain HTML, React and Next.js, Vue, Svelte, Angular, Astro, Python (Django, Flask, FastAPI, Streamlit),
Ruby on Rails, PHP (Laravel, WordPress), Java (Spring), .NET, Go, Elixir, Shopify and more. It reads
their templates, changes things in the system your site already uses, and can hand the look to an app
as Flutter, Jetpack Compose, SwiftUI or Android colours and sizes.

**App screens too:** dashboards, admin panels and tools get their own rules (tables, charts, loading
and empty states), not a landing page squeezed into an app.

## Why the sites don't look AI-made

AI-made sites are built from the same defaults: the Inter font, a purple-to-blue gradient, a centred
headline with two buttons, three cards with icons, fake testimonials, "Unlock seamless…", glowing blobs,
everything fading in as you scroll. DesignKaro:

- **bans those defaults** and checks for them automatically (`dk check`, 92 checks, plus 27 more in a
  real browser with `dk shots`), including the newer 2026 defaults: cream paper with a serif and a
  terracotta accent, near-black with one acid-green accent, and the fonts every AI tool now reaches for;
- **uses your real material:** your photos, your product, your words, your real numbers; anything
  missing becomes a clearly marked slot, never something invented;
- **starts from a curated look** (55 of them, below) with a real colour palette, a font pairing and its
  own way with pictures, instead of the same default every time;
- **deals a different page shape for each site** (which sections, in what order, which hero, menu and
  footer), so two sites never come out as the same template in different colours;
- **builds each kind of site around what real sites of that kind are built around:** a restaurant
  around its menu and hours, a portfolio around the work, a creator around the videos;
- **treats motion as a budget:** still, quiet (the default) or cinematic, never animation everywhere;
- **checks the result in a real browser:** sideways scrolling, contrast, phones, reduced motion, pages
  without JavaScript, broken images, tiny tap targets, and scroll stories (a pinned section that never
  moves, a dark page that flashes white, a page that will not scroll).

## The looks

55 looks in 11 families. `dk looks list` shows them all, `dk looks show <look>` shows one in full, and
DesignKaro suggests three that fit your description.

| Family | Looks | Good for |
|---|---|---|
| Quiet and editorial | Ivory, Monograph, Almanac, Atelier, Magazine, Newsprint | luxury, writers, magazines, reference, makers |
| Warm and hand-made | Clay, Field, Loom, Solstice, Vellum | cafés, bakeries, farms, textiles, heritage trades |
| Calm and caring | Linen, Dose, Refract, Ribbon | therapy, clinics, care apps, skincare, sleep |
| Trust and public service | Ledger, Ink | law, finance, consulting, civic and library sites |
| The work first | Gallery, Grid, Studio, Terrazzo | architects, photographers, design studios |
| Products and apps | Meridian, Bloom, Coral, Furrow | SaaS, apps, creative tools, billing, farm software |
| Technical and exact | Graphite, Blueprint, Rim, Vantage, Wayfind | developer tools, engineering, telemetry, transit |
| Bold and loud | Signal, Broadside, Formwork, Manifesto, Overprint, Piste, Sport | events, campaigns, venues, sport |
| Playful and printed | Arcade, Carnival, Halftone, Hum, Pasteup, Riso, Squeeze, Sticker, Werkstatt | games, kids, drinks, merch, zines |
| Dark and moody | Reel, Night, Darkroom, Dusk, Hedgerow, Kiln, Midnight, Spore | creators, cinema, bars, photography, studios |
| Indian | Saffron (Hindi and English together) | Indian restaurants, sweets, weddings, festivals |

Every look's colours pass accessibility contrast (checked by the tests). If your brand has its own
colours and fonts, DesignKaro builds a custom look from them.

## Install

You need [Claude Code](https://claude.com/claude-code) and [Node.js 22 or newer](https://nodejs.org).
For the browser checks, Chrome, Edge, Chromium or Brave. For the scroll-video feature only, ffmpeg.
Nothing else: no `npm install`.

**Mac and Linux:**
```bash
git clone https://github.com/allthingsaman/DesignKaro.git ~/.claude/skills/designkaro
```

**Windows** (PowerShell):
```powershell
git clone https://github.com/allthingsaman/DesignKaro.git "$env:USERPROFILE\.claude\skills\designkaro"
```

Then start Claude Code in any folder. To check everything is found:
```bash
node ~/.claude/skills/designkaro/scripts/dk.mjs doctor
```

## Use it

Just ask in Claude Code:

- *"Design a website for my bakery in Pune. We bake sourdough and cakes to order. Photos are in ./photos."*
- *"Make a portfolio site for my architecture studio, quiet and minimal."*
- *"I'm a GTA streamer, make me a site with my latest videos and my stream schedule."*
- *"Audit the design of https://example.com"*
- *"Improve the design of this site, it looks too AI-generated"* (inside the project folder)
- *"Redesign ./my-site with the Night look, keep all the content"*
- *"Add a pricing page that matches the rest of the site"*
- *"Make it cinematic, with the headline revealing line by line"*

Or name it: `/designkaro a landing page for my podcast`.

DesignKaro shows you its plan first (the look, the pages, what each page shows) and builds unless you
asked to see the plan only. At the end you get the site, the check results, the screenshots in
`.designkaro/shots/`, and a list of the photos and facts to send.

## The `dk` tool

Claude runs these for you; you can run them too (`node ~/.claude/skills/designkaro/scripts/dk.mjs …`):

| Command | What it does |
|---|---|
| `dk looks list` / `show <look>` / `suggest "<your site>"` | browse the looks, or get three that fit |
| `dk init --look clay --out css` | write the look's `tokens.css` and `base.css` into a project |
| `dk looks contrast css/tokens.css` | check a palette's contrast |
| `dk check <folder>` | find what makes a site look AI-made, broken or careless ([every check](docs/checks.md)) |
| `dk shots <folder or url>` | screenshots on desktop, phone, reduced motion and without JavaScript, blurred "squint" views, plus browser checks (`--dark` for the dark version, `--share` for the 1200 × 630 share picture) |
| `dk deal --kind "<your site>"` | deal a page shape, hero, menu and footer not used for your recent sites |
| `dk tokens <look> --format <f>` | the look as SCSS, Less, Tailwind, JSON, Figma tokens, Flutter, Compose, SwiftUI or Android |
| `dk gsap recipes` / `dk gsap add` | list the tested animation recipes, or add the pinned GSAP files to a site |
| `dk slots <folder>` | list the photos, facts and links the site still needs from you |
| `dk footage encode <video>` | prepare your own video for a scroll-scrubbed section (`dk footage plan` when you have none yet) |
| `dk footage frames <video>` | the same footage as still frames, for parts that must scrub smoothly on phones |
| `dk doctor` | see what is installed and what works |

## What it never does

- invent numbers, reviews, testimonials, client logos or people;
- use fake avatars or stock photos hotlinked from the web;
- hide content that people with JavaScript off or motion turned off would miss;
- delete pages or rewrite large parts of your site without your yes;
- say a check passed that it did not run.

## More

- [BE-SMART-USER.md](BE-SMART-USER.md): use it smartly (and save your Claude usage)
- [docs/user-guide.md](docs/user-guide.md): step by step, for beginners
- [docs/checks.md](docs/checks.md): every check, in plain words
- [docs/architecture.md](docs/architecture.md): how DesignKaro is built
- [docs/what-it-can-do.md](docs/what-it-can-do.md): everything it can do, with real-world examples
- [docs/images/make-gifs.mjs](docs/images/make-gifs.mjs): records the moving pictures above again (`node docs/images/make-gifs.mjs`; needs ffmpeg)
- [examples/](examples/): sample sites made while testing it, including a Python (Flask) redesign, plus a lab of tested animations (all fictional)
- [CREDITS.md](CREDITS.md): what inspired it
- Tests: `npm test` (or `node --test "tests/*.test.mjs"`)

MIT licence.
