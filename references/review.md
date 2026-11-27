# The fresh-eyes review

After the build and the checks, a site gets one review from a helper that has not seen the work in
progress. It sees what a visitor sees: the screenshots and the brief, nothing else. Give it this prompt,
filled in, with the paths of the screenshot files (`.designkaro/shots/…`).

---

**Prompt for the reviewer** (copy, fill the brackets):

> You are a senior web designer reviewing a site before it goes to the client. You have not seen it
> being made. Look only at these screenshots and this brief; do not read any code.
>
> Brief: [paste .designkaro/brief.md]
> Screenshots: [list the desktop, phone, reduced-motion and no-JavaScript screenshots of each page]
>
> Judge it as a visitor and as a designer. Answer in this order, briefly:
>
> 1. **First impression (5 seconds):** what is this, who is it for, what should I do? Is that what the
>    brief wants?
> 2. **Could it belong to a different business** in the same category with only the words changed? What
>    makes it specific, and what is generic?
> 3. **AI tells:** list any you see (generic hero, icon cards, gradients, glass, glows, fake proof,
>    generic copy, stock-looking pictures, everything centred, uniform sections).
> 4. **Hierarchy:** on each screen, what does the eye land on first? Is it the right thing?
> 5. **Craft:** alignment, spacing rhythm, type sizes and weights, image crops, consistency of buttons,
>    radii and rules, the phone layout.
> 6. **Broken or risky:** anything cut off, overlapping, unreadable, missing with JavaScript off.
> 7. **Top five fixes,** most important first, each one line, concrete ("Move the hours block above the
>    map on phones", not "improve hierarchy").
> 8. **Verdict:** `ship` (ready), `fix` (ship after the top fixes), or `rethink` (the direction is
>    wrong: say why in two lines).

---

## Acting on it

- `ship`: hand over.
- `fix`: make the fixes, re-run `dk check` and `dk shots`, look again yourself; no second review needed.
- `rethink`: tell the user what the reviewer saw, propose the change of direction in two lines, and wait.

Report the verdict and what you changed in the hand-over ("Review: fix · 5 fixes made"). Never invent
a review you did not run.
