# What DesignKaro can do

DesignKaro is a website designer that lives inside Claude Code. You tell it what you need in plain words,
and it does what a good design studio would do: it picks a direction that fits the business, plans the
pages, builds them, opens them in a real browser on a laptop and a phone, fixes what is wrong, and
hands the site over with a list of what it still needs from you.

It does three jobs:

1. **A new website** from a description ("a family bakery in Pune, people should come in or call to
   order cakes").
2. **A website you already have:** audit it, polish it, give it a new look, or add a page. It works in
   your site's own code, whatever language it is written in.
3. **App screens:** dashboards, admin panels and tools, with their own rules for tables, charts and
   empty or loading screens.

Its one aim: the result looks classy, professional and made by a person, never like the generic page
every AI tool produces.

---

## The kinds of websites it can make, with real examples

These are real, well-known websites, chosen to show each kind of site. DesignKaro doesn't copy them. It
works the same way they do: the same decisions, made for your business with your own photos and words.

### 1. Classy and quiet, like [Aesop](https://www.aesop.com)

**What makes it classy:**
- an off-white page, charcoal text and small, confident type;
- square corners and lots of space;
- carefully chosen product photographs, and nothing shouting.

Luxury is shown by what is left out.

**What DesignKaro does the same way:**
- The quiet looks (Ivory, Linen, Gallery, Atelier) start from a real paper colour, one restrained
  accent, a font pairing and generous spacing.
- The checks catch what cheapens a page: too many colours, a heavy shadow, a gradient, a stock photo,
  a button shouting in every section.

**Good for:** fashion, jewellery, skincare, boutique hotels, architects, therapists, consultants.

### 2. Cinematic, like the [AirPods Pro page](https://www.apple.com/airpods-pro/) Apple made famous

**What "cinematic" means:**
- **The page plays like a film as you scroll.** The product turns and opens as your scroll moves through
  footage, frame by frame.
- **Some sections hold still while their steps change.**
- **Headlines appear line by line.**

Apple's team rendered about 1,600 still frames for that page.

**What DesignKaro does the same way:**
- **Your footage plays with the scroll.** You film your product, your kitchen or your venue.
  `dk footage encode` prepares the video, and DesignKaro's own engine plays it forward and back as the
  visitor scrolls. For the smoothest scrubbing on phones, `dk footage frames` turns a part into still
  frames that the engine draws one by one, and a part can stand still while its text is read.
- **Pinned chapters, line-by-line text and sideways galleries** come from a book of animation recipes.
  Each recipe has been tested in a real browser.

**Where DesignKaro is stricter than the famous original:**
- Critics complained that the original page took over the scroll and felt sluggish.
- DesignKaro never takes over scrolling.
- With "reduce motion" switched on, visitors see still pictures; without JavaScript, they get the full
  text.
- Only one scroll story is allowed per site.

**Good for:** product launches, films, venues, events, creators, premium food and drink.

### 3. Product and developer tools, like [Linear](https://linear.app)

**What makes it work:**
- a dark page with carefully controlled contrast;
- the real product shown as the picture;
- one idea per screen, and a lot left out on purpose.

**What DesignKaro does the same way:**
- Graphite and the other technical looks put a real screenshot or a real code sample where most AI
  pages put a glowing illustration.
- `dk check` flags the copies of this style that have become an AI cliché: a purple glow on near-black,
  a single acid-green accent, fake dashboards with made-up numbers.

**Good for:** software, apps, developer tools, APIs, data products.

![A developer tool's page made with DesignKaro: the install commands and a real sample of the tool's output instead of an illustration](images/devtool.webp)

### 4. Bold and playful brands, like [Graza](https://www.graza.co)

**What makes it fun without looking cheap:**
- a confident colour pair (peach paper and a sharp lime);
- a strong typeface;
- photographs with a sense of humour (olive oil on ice cream).

**What DesignKaro does the same way:** the playful and bold looks (Squeeze, Sticker, Carnival, Signal,
Halftone, Riso and more) give a site real character from a printed-poster tradition. It never uses the
lazy kind of "fun": bouncing buttons, confetti, emoji everywhere.

**Good for:** food and drink brands, shops, kids' products, events, music, campaigns.

### 5. Local businesses that get the basics right

A café, a clinic, a plumber, a coaching class, a salon. The best small-business sites aren't famous; they
are just clear.

**What DesignKaro gets right on them:**
- The first screen says what the business is and where.
- It shows one fact visitors came for: today's hours, a starting price or the next batch.
- The main action works right there: the number to tap, the booking form, the menu itself.
- On phones there is a bottom bar with Call, Directions or Book.

**The redesign example:** the same café page as a typical AI-made site, and after DesignKaro.

| Before (a typical AI-made page) | After DesignKaro |
|---|---|
| ![The AI-made café page: a purple gradient, a gradient headline saying Elevate Your Coffee Experience, two equal buttons](images/redesign-before.webp) | ![The redesigned café page: warm paper, a headline saying where and when the coffee is roasted, roast days, delivery and shipping set as facts beside it](images/redesign-after.webp) |

The order form still sends exactly the same data. Made-up numbers and reviews were taken out.

### 6. Writers, publications and documents

A writer's site, a newsletter, a research group, a long report. It is built for reading:
- a real reading width;
- a serif made for long text;
- an index of pieces set like a table of contents;
- footnotes done properly.

![A writer's site made with DesignKaro](images/writer.webp)

### 7. App screens and dashboards

Admin panels, internal tools and data-heavy pages follow different rules from a marketing page. There
is no hero:
- Tables have aligned numbers and headers that stay on screen.
- Charts are labelled directly.
- Every data area has four states: loading, empty, error and full.
- Status colours always come with a word, not only a colour.

---

## The three motion levels

Every site gets one motion level, chosen from the business, not from what looks impressive.

| Level | What moves | Right for |
|---|---|---|
| **Still** | Nothing, except colour on hover. | Law firms, documents, writers, clinics: anywhere calm means trust. |
| **Quiet** (the usual choice) | Small things with a purpose: photos fade in once, a menu slides open, buttons respond. | Most businesses. |
| **Cinematic** | The page tells a story as you scroll: pinned chapters, footage that plays with the scroll, headlines revealed line by line, a sideways gallery. | Launches, films, venues, events, creators, premium products. |

Whatever the level:
- Nothing moves for visitors who switch on "reduce motion".
- With JavaScript off, every word is still there.

The cinematic level uses GSAP, the animation library used on many award-winning sites. It is built only
from DesignKaro's tested recipes, so it avoids the usual bugs: a section that traps slow scrollers, text
cut off by its mask, a headline that flashes before it animates.

![The cinematic conference example, scrolled: the dates set huge on a dark page, then the programme holds still and changes session by session while a playhead steps along a time ruler](images/conference.gif)

*The cinematic example, a fictional film festival, recorded as it scrolls. The programme holds still and
changes session by session; with motion turned off, it is a plain list.*

Two more scroll stories from its lab of tested animations:

![A train line drawn as the page scrolls: the train rides the end of the line and the station count goes up exactly as it reaches each station](images/route.gif)

*A route drawn by the scroll. The line, the train and the count follow one timeline, so scrolling back
takes all three back together.*

![Seven steps sliding sideways while the section holds still: the step on the focus line is at full strength and the rest are dimmer](images/focus.gif)

*A sideways section with a focus line. The step nearest the middle is at full strength, the others dim
with their distance from it, and a counter names the step on the line.*

---

## On a website you already have

Start Claude Code in your site's folder and say what you want:

| You say | What happens |
|---|---|
| "Audit the design of this site" | A short, ranked list: what is broken, what looks AI-made, what is inconsistent, each with where it is and the fix. Then the three changes that would help most. Nothing is changed. |
| "Improve the design" | It fixes those problems inside your site's own code and keeps your look. |
| "Redesign it, keep the content" | A new look; your pages, words, links and forms stay. |
| "Add a page like the rest" | A new page in your site's existing style. |

**Any language.** It reads and changes:
- plain HTML, React and Next.js, Vue, Svelte, Angular, Astro;
- Python (Django, Flask, FastAPI, Streamlit);
- Ruby on Rails, PHP (Laravel, WordPress), Java (Spring), .NET, Go, Elixir and Shopify themes.

If your site runs in a browser, it takes screenshots of the real thing (`http://localhost:…`). For an app
(Flutter, Android, iOS), it hands over the colours and sizes in that app's own format.

**Proof: a Python (Flask) site, redesigned in its own templates.** The same AI-made café page, served by
Flask with Jinja templates. DesignKaro redesigned it inside those templates. Every route, loop and form
field name stayed the same, and the check went from 42 problems and 110 warnings to 0
([examples/flask-redesign](../examples/flask-redesign/)).

| Before (Flask, AI-made) | After DesignKaro (same Flask app) |
|---|---|
| ![The Flask café page before: purple gradient and a centred slogan](images/flask-before.webp) | ![The Flask café page after: parchment paper, the price list and the order form on the first screen](images/flask-after.webp) |

**What it never breaks:**
- form field names and where forms send;
- page addresses and links;
- analytics, test hooks and search-engine settings;
- legal wording.

Before any big change it shows a plan: what changes, which files, the riskiest change, and how to undo
it. Then it waits for your yes.

**What you see at the end:**
- before and after screenshots of the same pages;
- the check counts (for example "14 problems → 0, 3 warnings explained");
- a fresh-eyes review by a separate helper that only sees the screenshots, like a visitor would.

---

## What it knows without searching the internet

- **55 looks** in 11 families (quiet and editorial, warm and hand-made, calm and caring, trust, the work
  first, products, technical, bold, playful, dark, Indian). Each has its colours, a font pairing, its
  way with pictures and what it never does.
- **19 page shapes** and `dk deal`. It deals a different page structure for each site (which sections,
  in what order, which hero, menu and footer), so your sites never come out as one template.
- **22 kinds of site:** what visitors of each kind need, from restaurants to coaching classes to real
  estate.
- **119 automatic checks:** 92 read the code, 27 run in a real browser. They catch AI defaults, broken
  basics, contrast, phones, overlapping text, motion safety and careless copy, and whether people who
  visited before will get your new files.
- **Guides** for type, colour, dark mode, photos, words, buttons and forms, menus and dialogs, phones,
  dashboards, charts, brands, launch details (share pictures, icons, page descriptions) and every
  common programming stack.
- **A tested animation recipe book** for the cinematic level.

---

## What it can't do (yet)

- **Take your photographs.** It never invents photos, reviews, numbers or client logos. Missing
  material becomes a clearly marked empty box, and you get a list of what to send.
- **Build 3D worlds.** Award sites built as interactive 3D games (a car you drive around a portfolio,
  say) need 3D artists and custom engines. DesignKaro can show a real 3D model of a product; it doesn't
  build worlds.
- **Make your footage.** The cinematic scroll needs your video or renders. `dk footage plan` writes
  the shot list if you want to film or generate it.
- **Host the site.** It builds the files; putting them online is a separate step (the user guide says
  how).
- **Test on every real device.** It tests in Chrome on a laptop size and a phone size. Safari, Firefox
  and real iPhones are still worth a look before launch.

---

## Try it on your own site

For example, on a local web app such as a posting dashboard:

1. Start the app so its page opens in the browser.
2. Open Claude Code in the app's folder and say: *"Use DesignKaro to audit the design of this app. It
   runs at http://localhost:PORT."*
3. Read the audit. It treats an app screen as an app: tables, states, controls, not a landing page.
4. Then say: *"Apply the fixes that matter most"* (Improve), or *"Give it a new look, keep everything
   working"* (Redesign).
5. It shows a plan, waits for your yes, makes the changes in small steps, and ends with before and after
   screenshots.
