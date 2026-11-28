# Page shapes

A shape is the structure of a page: which sections it has, in what order, how the hero sits, which
navigation and footer belong with it, and how it behaves on a phone. Generated sites all share one
shape (centred hero, logo strip, three cards, testimonials, pricing, FAQ, a coloured band). Real
sites do not, and two sites DesignKaro makes for two different briefs must differ in shape, not
only in colour.

## Look, shape and pages.md

Three decisions, each with its own file, made in this order:

1. **What the visitors need** (`pages.md`): the kind of site decides the sections that must exist
   (the menu, the programme, the work, the price), where the main action lives and how the page ends.
2. **The shape** (this file and `shapes/`): how those sections are ordered and posed: the hero
   posture, the first section, the nav and footer, the rhythm.
3. **The look** (`looks.md`): the material that dresses it: paper, ink, type, pictures, motion.

The look never decides the layout, and the shape never invents content: a shape orders what
`pages.md` asks for and the brief supplies. The same look in two shapes makes two different sites;
the same shape in two looks does too.

## Picking a shape

1. **Read the material** (`brief.md` § The material inventory) and name its strongest kind:
   **photo** (six or more good photographs of the real thing), **product** (real screens or the
   product built live), or **words** (text, facts, prices, a list). This is the `--material`.
2. **Find the kind of site** in `pages.md`; its `Shapes:` line lists the shapes that suit it, best
   first.
3. **Deal:** `node <skill-dir>/scripts/dk.mjs deal --kind "<kind>" --material <m> --job <job> --look <slug>`
   gives one shape with a hero posture, nav, footer, first section, where the action sits and two
   compositions to leave out, each with a reason. It steps away from what recent sites on this
   computer were dealt.
4. **Take the deal unless the material refuses a pick.** A swap is fine when the brief clearly
   wants it; say it in one line of the plan ("Shape · Letter, swapped from Catalogue: they have no
   photos of the range yet").
5. **Open only that shape's file** and build from it. Write the shape, hero, nav and footer in
   `.designkaro/system.md` (§ Layout) and in the plan block (`**Shape** · Photographic, because…`).

Whatever the shape, the first screen keeps `layout.md` § 3: the h1 names what the business is and
where, one hard fact the visitor came for is visible, and the action is there in its working form
(the booking, add to cart, the number to tap). A shape whose hero is a statement, a quote or a
greeting sets that larger, with the h1 beside it.

The hard rules, which `dk deal` keeps by itself:

- A **photo shape needs photographs** (Photographic, Portfolio grid; Split studio and Feature stack
  need photos or screens). One or two missing frames can be slots; a whole set cannot.
- A **words-only brief never gets a photo-led hero** (Picture or Video) or a Product hero.
- **Special shapes need their material**, and are dealt only for kinds that list them: Stat-led
  (real figures with sources), Quote-led (a real quote with a full name), Type specimen (the
  typeface), Map or diagram (a real place or system), Ecosystem index (twenty or more real items),
  Component playground (a real library). Without the material, deal again with another `--seed`.
- A **still look** (Ledger, Monograph, Linen) never gets Feature stack, the one shape built on a
  scroll effect.

## The shapes

| Shape | The page is | Material | Suits |
|---|---|---|---|
| [Photographic](shapes/photographic.md) | big photographs every other screen, words as short notes | photo | restaurants, stays, venues, fashion, photographers |
| [Long document](shapes/long-document.md) | a well-set essay with headings growing out of the text | words, photo | writers, founders' stories, consultants, case studies |
| [Marquee hero](shapes/marquee-hero.md) | one huge statement or picture, then something else | any | directors, designers, events, launches, creators |
| [Stat-led](shapes/stat-led.md) | one real figure and what it means, then its backing | any (special) | nonprofits, research, measured B2B results |
| [Workbench](shapes/workbench.md) | a guided tour of real product screens | product | SaaS, developer tools, apps |
| [Conversational FAQ](shapes/conversational-faq.md) | the real questions in order, answered plainly | any | clinics, law, schools, products that meet doubt |
| [Manifesto](shapes/manifesto.md) | large claims, one per screen, then one action | words, photo | causes, campaigns, communities, studios' beliefs |
| [Quote-led](shapes/quote-led.md) | a real quote as the headline | any (special) | services, agencies, musicians with press, schools |
| [Catalogue](shapes/catalogue.md) | an equal grid of the things, with names and prices | any | shops, makers, menus, font and template stores |
| [Letter](shapes/letter.md) | a short first-person note with a signature | words, photo | personal sites, founders, homestays, appeals |
| [Index first](shapes/index-first.md) | a list of the work or pieces from the first screen | any | writers, studios, podcasts, what's on, archives |
| [Narrative workflow](shapes/narrative-workflow.md) | numbered real stages, each with one object | any | workflow products, makers, first visits, engagements |
| [Split studio](shapes/split-studio.md) | pairs of words and proof, proof keeping its side | photo, product | feature pages, studios, rooms, treatments |
| [Feature stack](shapes/feature-stack.md) | a held heading beside scrolling real pictures | photo, product | rich products, premium objects, retreats |
| [Type specimen](shapes/type-specimen.md) | the typeface set at every size and in every script | words (special) | foundries, a typeface, a design system's own face |
| [Portfolio grid](shapes/portfolio-grid.md) | a grid of project pictures, each a link | photo, product | architects, photographers, studios, video editors |
| [Map or diagram](shapes/map-diagram.md) | one large drawn plan or system organising the page | any (special) | festival sites, campuses, routes, areas served, infrastructure |
| [Ecosystem index](shapes/ecosystem-index.md) | rails and grids of a lot of real content | photo, product (special) | creators with series, publications, marketplaces |
| [Component playground](shapes/component-playground.md) | live previews with their code and Copy buttons | product (special) | design systems, component libraries |

Hero postures, navigation forms, footer forms and the section compositions the shapes name are
defined in `layout.md` (§ 3 to § 6).

## Left out of the source

The shapes are adapted from Hallmark's 21 page structures (MIT, Copyright (c) 2026 Hallmark
contributors). Two are not used:

- **Bento grid** (blocks of mixed sizes in an irregular grid): today it is the default generated
  SaaS page, and `ai-tells.md` § 2 names "the bento grid of random tiles" as a tell. A true set of
  equal things is a Grid (`layout.md` § 4); several real features are better shown in Workbench,
  Split studio or Feature stack.
- **Specimen** (large serif, marginal notes, hairline rules, a typographic link): a duplicate of
  Type specimen for foundries, and for everything else its character is a look's job (Monograph,
  Ivory), not a structure. Its one structural idea, notes in a narrow margin column, lives on in
  Type specimen and Long document.

## Mixing shapes in one site

- The deal is for the **home page**. Other pages take the shape their content asks for: a
  restaurant's home can be Photographic, its menu page a Catalogue or a table, its story page a
  Letter. The header, footer, look and components stay the same on every page (`system.md`).
- A section borrowed from another shape is fine (a Conversational FAQ block near the price on a
  Workbench page); a home page built from four shapes at once is not a shape.
- When no shape fits, design the structure the content needs, describe it in one line in
  `system.md` ("a season page: the date, the menu of the season, the booking"), and keep the floor.
