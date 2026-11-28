# DesignKaro user guide

**For everyone. No design or coding knowledge needed.** This guide explains, step by step and in simple
words, how to set up DesignKaro and get your first website, or make the one you have look better.

---

## What DesignKaro does

DesignKaro turns Claude Code into **your own website designer**. You talk to it in plain words, the way
you would talk to a designer you hired:

- **"Make me a website for…"** It asks a few short questions (or decides for you), chooses a look,
  shows you a plan, builds the pages, checks them on a computer screen and a phone, fixes what it finds,
  and gives you the finished site with a list of the photos and facts it still needs from you.
- **"Look at my website and…"** It audits a site you already have (a list of what to fix), improves it,
  gives it a whole new look while keeping your content, or adds a page that matches the rest.

What makes it different: AI-made websites all look the same (a purple-blue gradient, a big centred
headline, three cards with icons, made-up reviews). DesignKaro is built to avoid exactly that. It uses
your real photos and facts, a look chosen for your kind of business, and it checks every page for the
usual AI giveaways before you see it. It never invents a review, a number or a customer.

---

## What you need

| | |
|---|---|
| **A computer** | Windows, Mac or Linux. Any recent laptop is enough. |
| **Claude Code** | The AI that does the designing and coding. It needs a Claude plan that includes Claude Code (Pro or higher): [claude.com/claude-code](https://claude.com/claude-code). |
| **Node.js 22 or newer** | Free, from [nodejs.org](https://nodejs.org) (choose "LTS"). DesignKaro's checking tool runs on it. |
| **Chrome, Edge, Chromium or Brave** | For the screenshots and browser checks. Most computers already have one. |
| **ffmpeg** *(only for scroll-video)* | Only if you want a section where scrolling plays your own video. |

Nothing else to install: DesignKaro has no other parts to download.

---

## Install (once)

Open a terminal (on Windows: PowerShell) and paste one line.

**Mac and Linux:**
```bash
git clone https://github.com/allthingsaman/DesignKaro.git ~/.claude/skills/designkaro
```

**Windows:**
```powershell
git clone https://github.com/allthingsaman/DesignKaro.git "$env:USERPROFILE\.claude\skills\designkaro"
```

Check that everything is found:
```bash
node ~/.claude/skills/designkaro/scripts/dk.mjs doctor
```
(Windows: `node "$env:USERPROFILE\.claude\skills\designkaro\scripts\dk.mjs" doctor`)

It lists what works. "yes" next to `dk shots` means the browser was found. If it says no browser was found,
install Chrome, or tell it where yours is: set `CHROME_PATH` to the browser's program file.

**To update later:** `git -C ~/.claude/skills/designkaro pull`.

---

## Your first website, step by step

1. **Make a folder** for the site and put your material in it: photos in `photos/`, your logo, a menu or
   price list. Anything you have.
2. **Start Claude Code in that folder** (open a terminal there and type `claude`).
3. **Describe your site in one message.** For example:

   > Make a website for my bakery, Sunrise Bakery, in Kothrud, Pune. We bake sourdough, croissants and
   > cakes to order. People should come in or call to order a cake. Pages: home, menu, visit. Our photos
   > are in photos/ and the menu is menu.pdf. Warm and homely, like the paper menu on our counter.

   Or name the skill: `/designkaro a website for my bakery…`
4. **Answer its questions,** or say **"go ahead"** to let it decide. It tells you what it chose.
5. **Read the plan.** It shows the look, the pages and what each page shows, then starts building. Say
   so if anything is wrong: changing the plan now is the cheapest moment.
6. **Wait while it builds and checks.** It builds the home page first, takes screenshots, looks at
   them, fixes them, then does the other pages.
7. **Open your site:** double-click `index.html` in the folder to see it in your browser.

At the end it tells you:
- what it made and where,
- the look and why it chose it,
- **every place still waiting for your material** (a photo, a link, a price), with its size,
- the check results (for example "0 FAIL · 1 WARN, explained"),
- the one thing that would improve the site most.

---

## What you get

```
my-bakery/
  index.html  menu.html  visit.html     your pages
  css/tokens.css                        the look: all colours, fonts and sizes in one file
  css/base.css                          the basics every page needs (readable text, focus rings…)
  css/site.css                          this site's own design
  js/site.js                            small things (the phone menu), if needed
  photos/                               your pictures
  .designkaro/brief.md                  what the site is for (your answers)
  .designkaro/system.md                 every design decision, so later pages match
  .designkaro/shots/                    screenshots from the checks (not part of the website)
```

---

## Working on a website you already have

Start Claude Code in your site's folder (or have it running locally), then say one of these:

| You say | What happens |
|---|---|
| "Audit the design of this site" | A ranked list: what is broken, what looks AI-made, what is inconsistent, the three changes that would help most. Nothing is changed. |
| "Improve the design of this site" | It keeps your look and fixes the problems, in your own code. |
| "Redesign this site, keep the content" | A new look. Your text, pages, links and forms stay exactly as they were. |
| "Add a blog page like the rest of the site" | A new page in your site's existing style. |

Before big changes it shows you a plan (which files, what changes, what stays) and waits for your yes.
If your site isn't saved in git, it first copies it to `.designkaro/before/`, so you can always go back.
It works whatever your site is written in: plain HTML, React and Next.js, Vue, Svelte, Angular, Astro,
Python (Django, Flask, FastAPI), Ruby on Rails, PHP (Laravel, WordPress), Java, .NET, Go, Shopify and
more. It changes things in your site's own templates and styles, and keeps everything that makes the site
work: forms, links, analytics, search settings and legal wording. If your site has a page that runs in
the browser (`http://localhost:…`), start it first so DesignKaro can take screenshots of the real thing.
App screens and dashboards work too, with their own rules.

Claims the old site made up (customer counts, star ratings, reviews, "as seen in" logos) are taken out
unless you say they are real.

**Seeing the changes:** your browser keeps copies of a site's style and script files. DesignKaro makes
the site's file addresses change when the files change, so a normal reload shows the new design. Where it
can't (a hosted platform), it tells you; then press **Ctrl+Shift+R** (Cmd+Shift+R on a Mac) once.

---

## Adding your photos later

Every place waiting for a photo shows a dashed box with a label ("Photo of the counter, 4:5, at least
1600 × 2000"). To list them all:
```bash
node ~/.claude/skills/designkaro/scripts/dk.mjs slots .
```
To fill one, put your picture inside its box in the HTML:
```html
<figure data-slot="Photo of the counter, 4:5"><img src="photos/counter.jpg" alt="The counter at 8 am, fresh loaves on the shelves" width="1600" height="2000"></figure>
```
The dashed box disappears by itself. Or simply ask Claude: "here are the photos for the empty boxes".

---

## Changing colours and fonts

All colours and fonts are in `css/tokens.css`, near the top, with plain names (`--accent`, `--bg`,
`--font-display`). Change a value and every page follows. After changing colours, check they are still
readable:
```bash
node ~/.claude/skills/designkaro/scripts/dk.mjs looks contrast css/tokens.css
```

---

## Putting your site online

A DesignKaro site is a folder of files, so any web host works. Free and easy: **Cloudflare Pages** or
**Netlify** (drag your site folder onto their page) or **GitHub Pages**. Leave out the `.designkaro/`
folder: it holds design notes and screenshots, not the website. If your site has a form, it needs a form
service (Formspree, Netlify Forms, or your own); DesignKaro marks where its address goes.

---

## Questions and fixes

**It asked questions; I just want it to build.** Say "go ahead" (or add "go ahead" to your first message).

**I want to see the plan before it builds anything.** Add "show me the plan first".

**The site looks plain.** Almost always: no photos yet. Give it your real pictures. You can also ask for a
bolder look, or for "cinematic" motion.

**It didn't use my brand colours or fonts.** Give them in your message ("our colours are #1F4E3D and
cream; our font is Recoleta"): it builds a custom look from them.

**`dk doctor` says Node is too old.** Install the LTS version from [nodejs.org](https://nodejs.org).

**`dk shots` says no browser was found.** Install Chrome, or set `CHROME_PATH` to your browser's program file.

**A check says WARN and I agree with what's there.** DesignKaro either fixes it or writes down why it stays
(a short `dk-allow` note in the code). You can ask it to explain any check; all of them are in
[checks.md](checks.md).

**The fonts look different on my computer.** They load from Google Fonts: check your internet, or ask
DesignKaro to put the font files in the site itself ("self-host the fonts").

**How do I use DesignKaro well and save my Claude usage?** See [BE-SMART-USER.md](../BE-SMART-USER.md).
