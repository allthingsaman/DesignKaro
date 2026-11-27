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

It works with plain HTML sites and with frameworks (Next.js, React, Astro, Vue, Svelte, Tailwind,
WordPress themes), always changing things in the system your site already uses.

## Why the sites don't look AI-made

AI-made sites are built from the same defaults: the Inter font, a purple-to-blue gradient, a centred
headline with two buttons, three cards with icons, fake testimonials, "Unlock seamless…", glowing blobs,
everything fading in as you scroll. DesignKaro:

- **bans those defaults** and checks for them automatically (`dk check`, 61 checks, plus 12 more in a real browser with `dk shots`);
- **uses your real material:** your photos, your product, your words, your real numbers; anything
  missing becomes a clearly marked slot, never something invented;
- **starts from a curated look** (13 of them, below) with a real colour palette, a font pairing and its
  own way with pictures, instead of the same default every time;
- **builds each kind of site around what real sites of that kind are built around:** a restaurant
  around its menu and hours, a portfolio around the work, a creator around the videos;
- **treats motion as a budget:** still, quiet (the default) or cinematic, never animation everywhere;
- **checks the result in a real browser:** sideways scrolling, contrast, phones, reduced motion, pages
  without JavaScript, broken images, tiny tap targets.

## The looks

| Look | Feel | Good for |
|---|---|---|
| Ivory | quiet luxury | fashion, jewellery, boutique hotels, weddings |
| Ledger | trustworthy and exact | law, finance, consulting, B2B services |
| Gallery | the work first | architects, photographers, studios, portfolios |
| Clay | warm and hand-made | cafés, bakeries, crafts, small shops |
| Monograph | reading first | writers, magazines, newsletters, research |
| Graphite | dark and technical | developer tools, APIs, infrastructure |
| Meridian | bright modern product | SaaS, apps, startups |
| Saffron | warm Indian hospitality, Hindi and English | Indian restaurants, sweets, weddings, festivals |
| Field | grounded and outdoors | nonprofits, farms, travel, sustainability |
| Linen | soft and calm | therapy, clinics, wellness, beauty |
| Signal | bold poster | agencies, events, music, campaigns |
| Reel | made for creators | streamers, YouTubers, gamers, video editors |
| Night | dark luxury and culture | cinema, bars, premium products |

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
| `dk shots <folder or url>` | screenshots on desktop, phone, reduced motion and without JavaScript, plus browser checks (`--dark` for the dark version) |
| `dk slots <folder>` | list the photos, facts and links the site still needs from you |
| `dk footage encode <video>` | prepare your own video for a scroll-scrubbed section |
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
- [examples/](examples/): four sample sites made while testing it (all fictional)
- [CREDITS.md](CREDITS.md): what inspired it
- Tests: `npm test` (or `node --test "tests/*.test.mjs"`)

MIT licence.
