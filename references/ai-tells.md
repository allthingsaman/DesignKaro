# AI tells, and what a designer does instead

Read on every build and every audit. A site looks AI-made when it is assembled from defaults; one tell
alone is weak evidence, three together and every visitor feels it. Each line names the default and
the designed alternative. `dk check` finds most of § 1 to § 6 by itself (the check ID is in brackets);
the rest needs your eye on the screenshots.

## 1. The never list (the floor)

- **Purple, violet or indigo blending into blue, cyan or pink** (T2). Instead: one colour from the
  look, used as a signal on less than a tenth of the page.
- **Gradient text** (T3). Instead: one ink colour; emphasis comes from size and weight.
- **Glass cards**: frosted, blurred, translucent panels (T5). Instead: a plain surface one step off the
  page colour, or a hairline rule.
- **Glow and blobs**: neon shadows, blurred colour orbs, aurora washes, spotlight gradients behind the
  hero (T4, T6). Instead: depth from scale and spacing; a real photograph if the hero needs a picture.
- **Emoji as icons** (C3): 🚀 Fast · 🎨 Beautiful · 💪 Powerful. Instead: no icons, or one honest icon
  family used only where an icon helps someone find something.
- **Eyebrow labels**: tiny spaced capitals above every heading ("OUR SERVICES") (F8). Instead: let the
  heading do its job; a section can be named by its content.
- **Invented proof** (C2, C4): "10,000+ happy customers", "99.9% uptime", star ratings, testimonials
  from "Sarah K.", logo walls of companies that never said yes. Instead: real numbers with a source,
  quotes with full names and permission, or nothing. A missing fact is a marked slot.
- **Fake faces** (I3): random avatars, AI portraits, stock people. Instead: the real team, or no faces.

## 1a. Calibration: the new defaults (2026)

Anti-AI advice itself became a default: by 2026 every model reaches for the same "tasteful" escapes.
Treat these as tells too, unless the business's real material asks for exactly this:
- **Warm cream paper + a high-contrast serif + a terracotta accent** (about `#F4F1EA`, `#D97757`): the
  most generated "classy" look of 2026.
- **Near-black + one acid-green or vermilion accent**, with mono labels.
- **Broadsheet hairlines with zero radius** on everything, newspaper columns for a product.
- **Flat ink with black boxes and heavy condensed display type** used for any brand.
- **The SaaS card kit**: soft shadow cards, pill badges, a gradient-free "clean" grid of features.
- **The 2026 default faces**: Fraunces, Playfair, Cormorant, Lora, Crimson, Newsreader, Syne, Space
  Grotesk, Space Mono, IBM Plex, Inter as display, DM Sans/Serif, Outfit, Plus Jakarta Sans, Instrument
  Sans/Serif, Geist.

The cure is not a new default but a reason: the plan names the default for this kind of site, then says
what this business's real material changes about it (SKILL.md § 4). **A subject association is never the
reason** ("books → serif", "tech → mono", "café → cream and terracotta").

## 2. Layout tells

- **The generated landing page**: centred hero with headline, subline and two buttons → logo strip →
  three icon cards → alternating image/text rows → testimonial carousel → pricing cards → FAQ →
  gradient CTA band → four-column footer. Instead: build the page around what this business's real
  sites are built around (`pages.md`): the menu, the work, the lineup, the product doing its job.
- **Three (or four) look-alike cards with icon, heading and two lines** (L4). Instead: show the real
  thing (a screenshot, a table, one large example), or a list with real detail.
- **Everything centred** (L3). Instead: left-aligned reading, with one centred moment if any.
- **Uniform rhythm**: every section the same height, same padding, same split. Instead: vary scale on
  purpose: one big moment, then a quiet list, then a full-bleed picture.
- **Cards inside cards** (L6), and a border, a shadow and a radius on everything. Instead: one surface
  per level; most content sits on the page itself.
- **The bento grid of random tiles** with icons and two-word captions. Instead: a grid only when the
  content is a true set of equal things (rooms, dishes, projects), each with its picture.
- **Section after section of "headline + paragraph"** with nothing to look at. Instead: every section
  has mass: a picture, a table, a real list, a working control, or a statement set big.
- **A hero that says nothing visual**: big headline on an empty wash. Instead: the hero shows the
  strongest real thing the business has.
- **The stat strip**: three or four big numbers over one-word labels, even with real numbers. Instead:
  each number inside the sentence it proves.
- **Image and text split, three times in a row.** Instead: change the composition every section.
- **A first screen with no hard fact.** Instead: one fact a visitor came for (today's hours, a starting
  price, the date and city) and, where it exists, the action in its working form (the booking date and
  party size, the menu itself), not a link to it.

## 3. Type tells

- **Inter, Roboto, Poppins, Montserrat, Space Grotesk, DM Sans, Plus Jakarta, Geist, Outfit; Playfair
  or Instrument Serif as the "elegant" face** (F2). Instead: the look's pairing, chosen for this
  business; or the brand's own fonts.
- **The default size ladder** (12/14/16/18/24/30/36/48/60/72) and **one weight jump** (400 to 700).
  Instead: a modular scale from `dk init` and contrast by extremes: a light display beside a regular
  body, or a heavy display beside a light body.
- **Huge bold headings everywhere** with tight negative tracking. Instead: one display size per page
  used once or twice; section heads a step or two down.
- **Long lines** of body text across the full width (F7). Instead: 55 to 75 characters.
- **Title Case For Every Heading**. Instead: sentence case, unless the look says otherwise.

## 4. Colour tells

- **Indigo/violet as the brand colour**, the "tech navy + gradient" palette, **cyan or magenta on
  near-black**. Instead: a palette that comes from the business: the stone of the building, the
  terracotta of the pots, the paper of the menu.
- **Pure black on pure white, or white on pure black** (T8). Instead: a tinted near-black and an
  off-white.
- **Many accents** (T7): every section its own colour. Instead: paper, ink, one signal, maybe one band
  colour.
- **Grey text that fails contrast** "to look elegant" (R3). Instead: secondary text at 4.5:1 or more.

## 5. Motion tells

- **Everything fades up as you scroll** (AOS and its cousins, M8). Instead: nothing moves, or one
  reveal on one kind of element (`motion.md`).
- **Parallax** (M11), **custom cursors and followers** (M12), **magnetic everything**, **tilt cards
  with glare**, **typewriter or scrambling headlines** (M8). Instead: stillness, and motion only where
  it explains something.
- **Bouncy, springy UI** (M7). Instead: settle with an ease-out; no overshoot on buttons and menus.
- **Scroll hijacking**: smooth-scroll libraries, long pinned sections where nothing but the camera
  moves, horizontal galleries pinned for three cards. Instead: native scroll; pin only a real sequence.
- **Endless loops** (M9): marquees of logos, pulsing dots, rotating 3D objects. Instead: things end, or
  pause on hover and focus.
- **A loader before the page** ("Loading 87%"). Instead: the page itself, fast.

## 5a. Surface tells

- **A one-sided accent bar** on a rounded box (a thick left border with a radius).
- **The ghost card**: a border and a wide soft shadow on the same element; or border + shadow + tinted
  background together. Declare elevation once: a border, or a shadow, or a surface step.
- **A hard offset shadow** (`4px 4px 0`) on anything that is not a deliberate poster look.
- **Tailwind's default palette as brand colours** (`#10b981` success green, `#3b82f6`, `#6366f1`).
- **The same hover on everything** (scale 1.05, or opacity 0.8, on every card and button).
- **Gradient or rotating borders**; stripe or grid backgrounds and noise grain with no subject behind them.

## 6. Copy tells

- **The vocabulary** (C1): unlock, elevate, seamless, revolutionise, supercharge, empower, unleash,
  cutting-edge, next-gen, effortless, streamline, leverage, "in today's fast-paced world", "take your X
  to the next level", "whether you're a… or a…". Instead: the plain, specific thing ("Fresh sourdough at
  7 every morning").
- **Generic calls to action** (C5): Get started, Learn more, Discover more. Instead: name the action:
  "Book a table", "See the menu", "Start a 14-day trial".
- **The triad**: "Fast. Simple. Powerful." Instead: one specific claim the business can prove.
- **Em-dash habits and exclamation marks** (C6, C7). Instead: short sentences and full stops.
- **Headlines about the visitor's dreams** ("Your journey starts here"). Instead: say what the business
  is and does, in its own voice.
- **The second generation** (lines that read like good copy, so they survive review): two-fragment
  headings ("Small batches. Big flavour."); number pairs ("Four projects, four very different problems");
  contrast frames ("not X but Y", "rather than", "without the") more than twice a page; negation runs ("No
  forms, no back-and-forth"); virtue words about yourself (honest, genuinely, thoughtful, carefully,
  intentional, quietly); a ", ensuring…" tail; "The result? …"; "Below, you'll find…"; dead metaphors
  (journey, ecosystem, landscape, nestled, "where X meets Y"); hedging ("may help"). `dk check` C8 caps them.
- **Invented specifics**: a batch number, "6:12 a.m.", "we reply within 2 hours", "a 14-day trial" that
  nobody gave. Every time, count, duration, year, response time or trial length comes from the brief, or
  it is a slot.

## 7. Picture tells

- **Stock photos**: handshakes, skylines, laptops on desks, diverse teams laughing at a screen.
- **3D blobs, isometric scenes, clay renders, abstract shapes**, "AI art" heroes.
- **Device mock-ups floating at an angle** with fake dashboards and invented numbers.
- **Illustration packs**: flat people with tiny heads and big limbs.
- Instead (`imagery.md`): the business's own photographs, real screenshots of the real product, the
  real place; a marked slot when you do not have them yet.

## 8. Detail tells (look at the screenshots)

- **Template chrome**: an arrow glued to every link ("Read more →"); a headline with two or three words in
  another colour or italic; 01 / 02 / 03 markers on things that are not a sequence; meta strings joined
  with " · "; "WORD — fragment" labels; mono type for prices and labels on a non-technical site.

- Icons from three different sets; mixed corner radii (L7); shadows on everything.
- Buttons with the same weight as links; two primary buttons side by side.
- Footers with four columns of links to pages that do not exist.
- "© 2024 Company Name. All rights reserved." with a placeholder name.
- Social icons linking to `#`.
- A dark-mode toggle nobody asked for.
- A newsletter box on a site with no newsletter.

## The test

Cover the logo. Could this page belong to a different business in the same category with only the
words changed? If yes, it is still generic: find the one real thing only this business has (its place,
its work, its product, its people, its numbers) and build the page around it.
