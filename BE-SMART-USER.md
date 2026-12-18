# Be a smart user: DesignKaro

How to get a site that looks made by a good studio, with the least back-and-forth and the least Claude
usage: what to give, what to type, which choices fit which situation, and what you can do yourself for
free.

**Two kinds of work happen.** Claude's designing and coding is what uses your Claude plan. DesignKaro's
own tool, `dk` (the looks, the checks, the screenshots, the list of missing material), runs on your
computer and uses none of it. So the smart moves are: give Claude everything at once, let it decide
fewer things twice, and run the free `dk` commands yourself whenever you just want to look or check.

---

## 1. The biggest lever: your material

A site looks real when it shows real things. Nothing DesignKaro does matters as much as what you give it.

| Give it | What changes |
|---|---|
| **Your own photos** (the place, the work, the product, the people) | The site is built around them. Without photos it is all type, and every picture place is a marked empty box. |
| **Your logo** (SVG if you have it) | Used as is. Without it, your name is set as a wordmark. |
| **Real numbers with where they come from** ("1,800 readers, November 2026") | They can appear. Without a source, DesignKaro leaves numbers out: it never invents them. |
| **Quotes with the person's full name** | A real quote, set well. It never writes reviews or testimonials. |
| **Your menu, price list, programme, opening hours** | These become the heart of the page (a restaurant is its menu; an event is its programme). |
| **Brand colours or fonts** | A custom look built from them, instead of one of the 13. |
| **Sites you like and dislike** | One line each helps more than a paragraph of adjectives. |

Put them in a folder (`photos/`, `logo.svg`, `menu.pdf`) and name the folder in your message.

---

## 2. What to write: one message, everything in it

Everything in **one message** saves a round of questions (and usage). English, Hindi or Hinglish.

| You want | Write | Benefit |
|---|---|---|
| A new site, no questions | "Make a website for (what it is). Go ahead." | DesignKaro decides and tells you what it chose. |
| The plan before any building | "…show me the plan first" | You change the look or the pages before any code is written: the cheapest moment to change your mind. |
| A particular feel | "quiet luxury" · "warm and homely" · "bold poster" · "calm" · "dark and cinematic" · "technical" | Narrows the look straight away. |
| A particular look | "use the Clay look" · "Saffron, with Hindi headings" | No choosing step. `dk looks list` shows them all. |
| Few pages first | "just the home page for now" | Less work per round; add pages once you like the home page. |
| More motion | "make it cinematic" · "headline reveals line by line" · "scroll should play our video" | GSAP motion, or the scroll-video engine with your own footage. |
| Less motion | "keep it still" · "no animations" | Nothing moves except hover and focus. |
| Your existing site checked | "audit the design of ./my-site" (or a URL) | A ranked list of problems and fixes. Changes nothing. |
| Your existing site improved | "improve the design of this site, it looks too AI-generated" | Fixes inside your own code and style. |
| A new look for your site | "redesign ./my-site with the Night look, keep all the content" | New look; content, pages and forms stay. |
| One more page | "add a pricing page like the rest of the site" | Built in the site's existing style. |
| One part only | "just redesign the pricing table" | Component mode: no plan, no other changes. |
| Things to keep | "don't touch the booking form" · "keep our logo colours" | Written into the plan and respected. |

---

## 3. Pick the look and the motion smartly

**Looks** (`dk looks list`, `dk looks show clay`): there are 55, in 11 families. DesignKaro suggests three
for your description and steps away from the ones it used for your last few sites, so your sites don't
all look alike. Let it suggest unless you know what you want. A few starting points (each family has
more; `dk looks list` shows them):

| Your site | Usually fits |
|---|---|
| Café, bakery, shop, crafts | Clay |
| Indian restaurant, sweets, wedding, festival (Hindi + English) | Saffron |
| Fashion, jewellery, boutique hotel, wedding | Ivory |
| Law, finance, consulting | Ledger |
| Architect, photographer, studio, portfolio | Gallery |
| Writer, newsletter, research | Monograph |
| Developer tool, API | Graphite |
| App, SaaS, startup | Meridian |
| Therapy, clinic, wellness, beauty | Linen |
| Event, agency, music, campaign | Signal |
| Streamer, YouTuber, gamer, video editor | Reel |
| Cinema, bar, premium product | Night |
| Nonprofit, farm, travel, outdoors | Field |

**Motion levels:**

| Level | What moves | Best for | Costs |
|---|---|---|---|
| **Still** | Only hover and focus | clinics, law, writing, tools used daily | the least |
| **Quiet** (most looks) | Plus one gentle reveal, at most one scroll effect | almost everything | little |
| **Cinematic** (ask for it) | Headline reveals, a pinned scroll story, page transitions, scroll video | creators, culture, luxury, launches | the most: more to build and to check |

Cinematic looks impressive but takes more work per page, and on a slow phone it is the first thing that
feels heavy. Choose it for a launch or a portfolio, not for a dentist.

---

## 4. Do it yourself, free (no Claude usage)

Run these in a terminal (`dk` is `node ~/.claude/skills/designkaro/scripts/dk.mjs`):

| You want | Run |
|---|---|
| See all the looks | `dk looks list` · `dk looks show night` |
| Three looks for an idea | `dk looks suggest "a podcast about cricket"` |
| Check a site for AI tells and mistakes | `dk check ./my-site` (existing site not made by DesignKaro: add `--existing`) |
| Screenshots on desktop and phone, plus browser checks | `dk shots ./my-site` (or a URL). Dark version: add `--dark` |
| The list of photos, links and facts still missing | `dk slots ./my-site` |
| Check your colours' contrast | `dk looks contrast ./my-site/css/tokens.css` (checks dark too) |
| The picture shown when someone shares your link | `dk shots ./my-site --share` (makes `share.png`, lists the tags) |
| Pictures of a scroll story at chosen points | `dk shots ./my-site --stops 30,50,70` (percent of the way down the page) |
| A page structure for a new idea | `dk deal --kind "yoga studio"` |
| Your look's colours and sizes for an app or Tailwind | `dk tokens clay --format tailwind4` (or `flutter`, `swiftui`, `compose`, `scss`…) |
| See if everything is installed | `dk doctor` |

**Small changes, no Claude needed:**
- **Colours and fonts:** they all live in `css/tokens.css`. Change a value there and the whole site
  follows. Then run `dk looks contrast` to check the colours still read well.
- **A missing photo:** find its box in the HTML (`dk slots` gives the file and line), put your
  `<img src="…" alt="…">` inside the `<figure data-slot>`, and the placeholder disappears by itself.
- **A missing link:** replace `data-slot="…"` on the `<a>` with `href="your link"`.
- **Wording:** edit the text in the HTML directly; run `dk check` after to catch any slip.

Ask Claude for what needs judgement: a new page, a new layout, a redesign, motion.

---

## 5. Getting the best design

- **Say who visits and what they should do.** "Regulars checking today's bakes, and people looking for
  directions" gives a better home page than "a nice bakery website".
- **Look at the screenshots** in `.designkaro/shots/` (DesignKaro looks too, but you know your business).
  Tell it what feels off in plain words: "the hero feels empty", "the menu is hard to read on a phone".
- **Fill the slots soon.** A site with its real photos looks twice as good. `dk slots` lists them with sizes.
- **One site, one look.** Mixing looks across pages breaks the "one place" feeling. Change the look for
  the whole site, through the tokens.
- **Keep the `.designkaro/` folder.** `brief.md` and `system.md` hold every decision, so later pages (in a
  new session, or by another tool) match the first ones.

---

## 6. Publishing your site

A plain DesignKaro site is a folder of files: any web host takes it. Free and simple:
**Cloudflare Pages** or **Netlify** (drag the folder in), or **GitHub Pages** (push the folder to a repo,
Settings → Pages). Upload the site folder **without** `.designkaro/` (it holds the design records and
screenshots, not the website). Forms need a form service (Formspree, Netlify Forms, or your own backend):
DesignKaro marks where the address goes.

---

## 7. Don't

- **Don't ask for fake reviews, numbers or client logos.** DesignKaro won't invent them; give the real
  ones or leave them out.
- **Don't let it rebuild a site that isn't in git without a copy.** It makes one in `.designkaro/before/`
  by itself; keep it until you're happy.
- **Don't add animation libraries "for polish"** on a quiet site. Polish is spacing, type and real
  pictures, not motion.
- **Don't publish with empty slots** if you can avoid it: a dashed box reads as unfinished.
- **Don't change colours outside `tokens.css`.** The checker will flag it, and the site stops being one system.

More: [README.md](README.md) (what it does), [docs/user-guide.md](docs/user-guide.md) (step by step,
for beginners), [docs/checks.md](docs/checks.md) (every check, in plain words).
