# Mock-ups: two directions before building

When the direction is uncertain, a quick look at two directions costs half an hour and saves a
rebuild. A picture carries mass, spacing and where the eye lands at a glance, which a paragraph cannot.
Mock-ups are disposable: they decide a direction, and are never shipped.

## When

- The user cannot say what feel they want, or says "show me some options".
- Two looks fit the brief equally well and the choice changes the whole site.
- A redesign whose owner wants "something different" without saying what.
- A large site, where a wrong direction is expensive.

**Not** when the brief is clear, the user said "go ahead", the work is one component, or the site
already has a design system (`.designkaro/system.md`). Then plan and build (SKILL.md § 4).

## How many

**Two.** Three only when the brief truly forks (the owner is torn between a photo-led and a type-led
site, and a third reading is just as true). One is not a choice; four is a shopping trip.

## Make them differ on one axis

Two mock-ups that differ in everything teach nothing about the decision. Hold the content fixed and
vary one thing:
- **the look** (Field against Ledger: palette, faces, shape), with the same layout and content; or
- **the composition** (picture-led against type-led, asymmetric against centred), with the same look.

Before drawing either, name the default this kind of site gets (`ai-tells.md` § 1a) and set it aside:
both directions must pass the plan's "Not the default" line. If one of them is the safe default with
a twist, replace it. Go wide first: sketch three directions in two lines each (the idea, how the page
is built, how it looks), then mock up the two a design lead would argue for.

## Form A: quick static pages (the usual)

Only the first screen and the start of the next section, with the real content (the user's name,
headline, photos or slots), at desktop and phone size.

1. `node <skill-dir>/scripts/dk.mjs init --look field --out .designkaro/mockups/a` and the same with the
   second look into `…/b` (or one look twice for a composition test).
2. Write one `index.html` per folder: header, hero, the top of section two. Under 150 lines each, no
   script, no motion. Slots for missing pictures, as in the real build.
3. `node <skill-dir>/scripts/dk.mjs shots .designkaro/mockups/a` (and `b`). Look at `desktop-1.png` and
   `phone-1.png` of each.

`.designkaro/` is never uploaded with the site, so the mock-ups stay out of the build.

## Form B: a written moodboard (when building is overkill)

For each direction, in this shape:

```markdown
**A · The counter at 7 am**
- Idea · the morning counter is the site: the bakes set like the chalkboard, the counter photo big
- Look · warm paper, ink, the shop sign's green; Gambetta for headings, Switzer for text (from the sign's lettering)
- First screen · the counter photo across 8 of 12 columns, name and today's hours beside it, "See today's bakes"
- Signature · today's list set like the chalkboard, updated each morning
- Sites with this feel · (only real sites the user knows or named)
- Gives up · no room for a long story on the home page
```

Never describe a reference site you have not seen; name it only if the user gave it or you opened it.

## Presenting

Side by side (the two desktop screenshots, then the two phone screenshots), and under each the same
three answers, one line each:
1. **What a visitor sees first.**
2. **Why it fits this business** (which real material it is built on).
3. **What it gives up.**

Then one question: "A, B, or neither?" **Stop there.** Do not build past a direction the user has not
chosen; "I'll build A and we can adjust" turns the choice into decoration.

- **Neither:** ask which was closer on the axis you varied, change that axis, and show one more pair.
  Two rounds at most; after that, build the closer one and say so in one line.
- **"A, with B's colours":** fine. Write the mix into the plan and `system.md`.

## After the choice: check the build against the mock-up

A model reliably believes its build matches the picture when it does not. Before building below the
first screen, shoot the built page at the mock-up's size and compare, one line each:
- **Mass:** is the weight in the same place, at the same size?
- **Interval:** are the gaps between the big elements the same share of the height?
- **Entry:** does the eye land on the same element first?

Name the biggest difference, then fix it or say in one line why the build is right and the mock-up
was wrong. Both are fine; not noticing is not.

## AI-generated stills (optional)

Only when the user has an image tool (an image app or API key they named) and the direction depends on
a picture they do not have yet:
- **Prompt like a photographer:** one subject, the place, the light, the lens ("rye loaves on a floury
  steel counter, early window light from the left, 50mm, shallow depth; no text, no people facing the
  camera"). Look at every result: extra fingers, doubled objects and melted labels go back.
- **Label it on the mock-up:** "Mock-up · AI-generated picture, not a photo of the bakery".
- **Never shipped** as a real photograph of the business (`imagery.md` § 1): in the build it becomes a
  slot asking for the real photo.
- **Take its composition, not its taste.** Image generators add gradients, glass, glows and fake
  interfaces; none of that passes the floor, and "the mock-up had it" is never a reason.

For every region of the chosen mock-up, write how it will be built, one line each: **code** (type,
rules, tables, anything that reflows or reacts), **picture** (photographs, real materials, with a real
source), or **cut** (a region the mock-up invented that the content cannot fill). A region never moves
from picture to a CSS imitation without saying so.

*Origin: adapted from Hallmark (MIT, Copyright (c) 2026 Hallmark contributors), references/comp.md and
direction.md "Before the first line of code".*
