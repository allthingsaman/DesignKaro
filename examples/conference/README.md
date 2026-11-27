# Conference: Frame & Motion 2027 (DesignKaro example)

A fictional demo made with DesignKaro: the conference, its speakers, venue, prices and email are invented for this example.
Open `index.html` in a browser; the fonts and GSAP load from the web, so the motion needs a connection.

## The request

> Website for our conference, Frame & Motion 2027: two days about motion design and filmmaking, 13 and
> 14 March 2027, at Dockyard Hall, Mumbai. I want it cinematic: the big headline should reveal line by
> line, and the programme should feel like a sequence you scroll through. Programme day 1: 10:00
> Opening · 10:30 'Cutting on the beat' (Anya Rao, film editor) · 12:00 'Type that moves' (Kabir Shah,
> motion designer) · 14:30 'Making the title sequence for Lal Mitti' (Ira Menon, director) · 16:30
> Screening night. Day 2: 10:00 'Colour in the edit' (Dev Malhotra, colourist) · 11:30 'Rigging for
> small studios' (Sana Q., animator) · 14:00 Workshops (limited seats) · 17:00 Closing. Tickets:
> Student ₹2,500 · Standard ₹4,500 · Two days + workshop ₹7,500. Venue: Dockyard Hall, Mazgaon,
> Mumbai; 10 minutes from Dockyard Road station. Contact: hello@framemotion.in. No photos yet; we have
> a logo later. Pages: one page is enough.

Then: "go ahead".

## The look

**Night** (warm black, warm white type, brass hairlines and signal, Gloock with Hanken Grotesk), motion
**cinematic**: the look's own level, and what the request asked for. Chosen because the material is a
film audience's and there are no photos yet, so the page is carried by type set like a film's titles.

- **Hero:** a title card. "Two days about motion design and filmmaking." rises line by line behind a
  mask (GSAP SplitText), then the date, the venue and the speakers set like the billing block at the
  foot of a film poster.
- **Signature:** the programme as an edit. On screens 40rem and wider the section pins; each scroll
  step brings one session into the "viewer" (the start time huge, the title, the speaker) while a brass
  playhead moves along a time ruler with a marker at each start time, Day 1 and Day 2 as two tracks.
  Start times only, because end times were not given. Phones, reduced motion and no JavaScript get the
  same programme as a ruled call sheet.
- **Tickets** on the one deep-red band, as a table; the buy links and what the Student and Standard
  tickets include are marked slots until the organisers send them.

GSAP 3.15.1 loads from cdnjs (core, ScrollTrigger, SplitText). The brief and the design system are in
`.designkaro/brief.md` and `.designkaro/system.md`.
