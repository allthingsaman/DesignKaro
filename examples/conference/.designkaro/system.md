---
look: night
motion: cinematic
stack: html
tokens: css/tokens.css
---
# Design system: Frame & Motion 2027

## Look
Night: warm black paper, warm white type, brass signal and hairlines, Gloock for headings and numerals,
Hanken Grotesk for text. Dark only (the look has no light version; a film audience expects the dark).
Changes from the look: none.

## Type
- Headings: Gloock 400. The h1 is the one display line (`--step-6`, three lines broken by hand at the
  natural pauses, `text-wrap: wrap` so SplitText's lines match the `<br>`s). type.md keeps `--step-6`
  for 1 to 5 words; this headline has 7, kept at `--step-6` on purpose: the client asked for a big
  headline, and each of its three lines is two or three words. Section heads are h2 at `--step-4`
  (`--step-3` for "Programme" while it is pinned); the time of the current session at `--step-6` (one
  word, the programme's display moment), its title at `--step-4`; the closing email at `--step-4`.
- Text: Hanken Grotesk 400, `--step-0` (17px), measure `--measure`. 500 for names and buttons.
- Numbers: Gloock lining numerals for times, dates and prices, tabular in the programme list and the
  ticket table.

## Colour
- Page `--bg` throughout. Brass (`--accent`) for the one main button per screen, the programme's
  playhead and current marker, hover on links. Brass hairlines (`--line-2`) under the hero and between
  programme days; quiet hairlines (`--line`) between rows.
- Band (`--band`, a deep cinema-curtain red) behind the tickets section only.

## Layout
- Container 80rem; 12 columns from 60rem, one column under 40rem.
- Header: wordmark "Frame & Motion" in Gloock left, links Programme · Venue, one "Get tickets" button
  (it jumps to the tickets on this page). Not sticky. Phones: wordmark and button on the first row, the
  links on a second.
- Footer: name, dates, venue, email; no social links, no copyright line until the organiser's legal
  name is known.

## Components
- Hero: a title card. The headline in three lines, then a brass hairline, then the date set big
  beside the venue and the main button, then the speakers set like a film's billing block (role small,
  name below).
- Programme (`.programme`): one ordered list per day, each session a `.shot` (time · title · speaker
  and role). Without motion it is a ruled call sheet, the two days side by side from 60rem. With
  motion, on 40rem and wider, it becomes the sequence (see Motion): the time on 4 of 12 columns at
  `--step-6`, the title at `--step-4` on the other 8; under 60rem the time sits above the title. The
  hidden sessions are faded with opacity only (not visibility), so screen readers still read them all.
- Tickets: a real `<table>` on the band, plans as rows (ticket · includes · price · buy); under 48rem
  each row becomes a small block and the column heads are dropped. The buy links are slots until the
  ticket shop exists, so all three stay quiet buttons; no plan is marked as recommended. What the
  Student and Standard tickets include is a slot ("To be confirmed").
- Venue: h2 is the hall's name, then the area (`--step-2`), the station line, a map-link slot; a photo
  slot (3:2) on 7 of 12 columns beside it.
- Write to us: the email set at `--step-4` as the closing card, broken after the @ on phones (`<wbr>`).
- Slots: `data-slot` with a description of what belongs there.

## Motion
Cinematic, GSAP 3.15.1 from cdnjs (core, ScrollTrigger, SplitText), all in `js/motion.js` inside
`gsap.matchMedia()` with `prefers-reduced-motion: no-preference`:
1. The hero headline rises line by line behind a mask (SplitText, 0.64 s a line, 0.08 s apart), then
   the date block and the billing block settle in (opacity and 12px). An inline script in `<head>` holds
   the headline back (`html.motion-wait`, 2 s at most) so it is not drawn, hidden and drawn again while
   GSAP loads; if GSAP takes longer, the headline simply stays as it is.
2. The programme is the one scroll story, from 40rem: the section pins; one session at a time fills
   the viewer (time huge, title, speaker) while a brass playhead steps along an edit-style time ruler
   with a marker at each session's start time (start times only: end times are not known, so no
   blocks with invented lengths). Scrubbed; one screen of scroll per session; snapping with
   `labelsDirectional` and `inertia: false`, so one wheel notch, one Space or one Page Down moves exactly
   one session (tested). Under 40rem: the plain list.
3. Section heads (h2: Tickets, Dockyard Hall) rise behind a mask once when they enter.
Nothing else moves. Hover and focus states only. base.css's smooth scrolling for in-page links is
turned off while motion runs (`html.motion:focus-within`), because it fights ScrollTrigger's snapping.

## Voice
Plain and exact, like a call sheet. Uses the organisers' own words ("two days about motion design and
filmmaking"). No exclamation marks.

## Pages
- index.html: header · hero (title card) · programme (sequence) · tickets · venue · write to us · footer

## Launch layer
index.html has a description, og:title, og:description, og:image (with og:image:alt), og:type and
twitter:card. The share image is `share.png` (1200 × 630, from `dk shots --share`); its address is
`https://[domain]/share.png` until the site has a domain. `favicon.svg` is a high-contrast F drawn as
shapes on the brass accent (no web font needed). theme-color is the page, #100c0a.
