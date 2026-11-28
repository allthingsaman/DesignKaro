# The fresh-eyes review

After the build and the checks, a site gets one review from a helper that has not seen the work in
progress. It sees what a visitor sees: the screenshots and the brief, nothing else. Give it this prompt,
filled in, with the paths of the screenshot files (`.designkaro/shots/…`). Do not give it the `dk check`
output: a list of findings anchors the eye and the review stops being fresh.

## Before the review: your own pass by eye

`dk check` and `dk shots` catch what a script can see. These are the things only an eye catches. Walk
them yourself with the screenshots open (desktop, phone, squint) and fix what fails before you call the
reviewer.

**The page and its sections**
- The hero has no more than two things on the centre line; four things stacked down the middle is the
  default. At 1280 × 800 the headline, the sentence, the action and the picture's focus are all visible,
  with no dead band of empty space before the fold; at 1920 the container holds.
- About 80 words per 900px screen. No more than two blocks of text before the first button.
- The order of sections could not sit under another business's name (hero, three features, action band,
  footer could). The page ends on what the visitor came to do, not a stock email sign-up.
- Sections are separated in different ways (space, a rule, a change of paper) and the gaps vary on
  purpose; every section has mass (no narrow column alone on a wide canvas: give it a picture, a wider
  body or a statement, never more words). A section head reads as a head (about 40px at 1440).
- Each fact said once, where it does work: not the price in the hero, every card, the FAQ and the footer.
  The allowed repeats: the first screen's one hard fact may come again in its full table, and the
  practical facts (hours, address, phone) again in the footer.

**Type and text**
- A heading is one weight, one style, one colour; an italic display only when the look declares it.
- Small tracked capitals on nav, tags and table heads: use the text face a step smaller, in sentence case.
- Twice the space above a heading as below it. Display heads `text-wrap: balance`, paragraphs `pretty`;
  no lone word on a head's last line or a paragraph's last line at 375 and 1280.
- Button labels and main nav links never wrap. Curly quotes and apostrophes, a real ellipsis (…).
- Three weights at most in running use; a third face carries one role only.

**Colour, surfaces and pictures**
- The accent stays a signal, about 5% of a screen, unless the look is a loud one.
- One filled button style per page, never two filled buttons side by side; one container recipe and one
  radius per nesting level; the pill radius only on controls, tags and badges.
- No styled-div "product UI" as proof, no CSS-drawn objects, scenes or people where a photograph or the
  real product belongs, no tinted block standing in for a photograph, no grid background with nothing on
  it. One device frame at most, with real content in it. If the product runs, capture it.
- No decoration text (rotated labels, scroll cues, BETA pills, "01 / 4" counters, weather or time
  strips), no rows of dots counting what a number could say, no icon in a coloured coin over every head.
- Below the hero, photographs do not cover most of the page: keep the strongest and set them big. No long
  row of empty slots (six blank portraits): set the set in type until the photos come.

**Controls and finish**
- Hover: one signal per element, on the container; nothing that is not a control reacts to the pointer.
- Inputs as tall as their button; no border-width jump between states; the focus ring is an outline, not
  a border; a helper or error line keeps its height so the form does not jump.
- No celebratory toast for something the visitor already sees happen.
- `::selection`, `caret-color` and `scrollbar-color` follow the palette. Underlines 2px or thinner.
- Tabular figures on display numbers and tables. A flex row of unequal heights is aligned on purpose; no
  lone item on a grid's last row under a full row.
- On the phone, nothing shown at 1440 disappears (navigation aside), and a table never opens with
  columns off screen.

---

**Prompt for the reviewer** (copy, fill the brackets):

> You are a senior web designer reviewing a site before it goes to the client. You have not seen it
> being made. Look only at these screenshots and this brief; do not read any code.
>
> Brief: [paste .designkaro/brief.md]
> Screenshots: [list the desktop, phone, reduced-motion and no-JavaScript screenshots of each page]
>
> Boxes with a dashed outline or a [bracketed note] are deliberate slots for material the owner has not
> sent yet (a photo, a link, a fact). Judge the layout around them; do not list them as defects.
>
> Judge it as a visitor and as a designer. Answer in this order, briefly:
>
> 1. **First impression (5 seconds):** what is this, who is it for, what should I do? Is that what the
>    brief wants? Does the first screen hold one hard fact a visitor came for (hours, a starting price,
>    the date and city) and, where it exists, the action in its working form?
> 2. **Could it belong to a different business** in the same category with only the words changed? What
>    makes it specific, and what is generic?
> 3. **AI tells:** list any you see (generic hero, icon cards, gradients, glass, glows, fake proof,
>    generic copy, stock-looking pictures, everything centred, uniform sections).
> 4. **Hierarchy:** on each screen, what does the eye land on first? Is it the right thing? Use the squint
>    shots (`*-squint.png`, blurred and grey) to judge this without reading the words.
> 5. **Craft:** alignment, spacing rhythm, type sizes and weights, image crops, consistency of buttons,
>    radii and rules, the phone layout.
> 6. **Broken or risky:** anything cut off, overlapping, unreadable, missing with JavaScript off.
> 7. **Two visitors.** Walk "a first-time visitor on a laptop" and "someone distracted, on a phone, one
>    thumb, in sunlight" through the main action. Name the exact element where each one hesitates or fails.
> 8. **Top five fixes,** most important first, each one line, concrete ("Move the hours block above the
>    map on phones", not "improve hierarchy"), each tagged P0 (broken: a visitor cannot do the main
>    thing), P1 (a visitor would contact support or give up), P2 (looks generic or careless), P3 (polish).
> 9. **Verdict:** `ship` (ready), `fix` (ship after the top fixes), or `rethink` (the direction is
>    wrong: say why in two lines). Never ship with an open P0 or P1.

---

## Acting on it

- `ship`: hand over.
- `fix`: make the fixes, re-run `dk check` and `dk shots`, look again yourself; no second review needed.
- `rethink`: tell the user what the reviewer saw, propose the change of direction in two lines, and wait.

Report the verdict and what you changed in the hand-over ("Review: fix · 5 fixes made"). Never invent
a review you did not run.
