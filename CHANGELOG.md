# Changelog

## 1.0.0 (November 2026)

The first version.

- **Two ways to work:** design a new website from a description, or audit, improve, redesign or extend
  an existing one inside its own code and style.
- **Thirteen looks** (Ivory, Ledger, Gallery, Clay, Monograph, Graphite, Meridian, Saffron, Field, Linen,
  Signal, Reel, Night), each with a palette that passes WCAG AA, a free font pairing, a type scale, its
  way with pictures and a motion level. Saffron sets Hindi and English together. Custom looks from a
  brand's own colours and fonts.
- **Design guides** for Claude: AI tells and what to do instead, the brief, the design-system file,
  pages by kind of site, layout, type (with Devanagari), colour, pictures, words, components and states,
  phones, motion levels, GSAP, page transitions, scroll-scrubbed footage, 3D, existing sites, stacks,
  and a fresh-eyes review.
- **`dk` tool** (Node 22+, no dependencies): `looks`, `init`, `check` (61 static checks for AI tells,
  access, motion safety, type, layout, copy and loading), `shots` (desktop, phone, reduced-motion,
  no-JavaScript and dark screenshots, screen-sized pieces, 12 browser checks), `slots` (the material still
  to give), `footage` (encode, joins check, demo), `doctor`.
- **Tested by building four example sites** the way a user would ask for them: a writer's site, a
  developer tool's page, a cinematic conference site, and a before/after redesign of a typical AI-made
  page (86 FAIL → 0, the order form sending exactly the same data).
- **Docs for people:** [BE-SMART-USER.md](BE-SMART-USER.md) (use it smartly), a beginner's
  [user guide](docs/user-guide.md), and a docs index. The bowerbird mascot.
- **Footage engine:** scroll-scrubbed video from the owner's own footage, complete without JavaScript,
  posters only under reduced motion, phone clips, smooth joins.
