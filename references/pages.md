# Pages: what real sites of each kind are built around

Generated sites all share one skeleton (hero, logos, three cards, testimonials, pricing, FAQ, CTA band).
Real sites do not: each kind of business builds its pages around its own content and puts the visitor's
action where that visitor looks for it. Find the kind below, take its anatomy, pick a shape from its
`Shapes:` line (`shapes.md`; `dk deal` deals one), then design each section (`layout.md`). When the
business is a mix, take the kind its visitors would name first.

Five rules hold for every kind:

- **The nav carries the job's own word** (Book a table, Tickets, Shop, Listen, Start free), never
  "Get started".
- **The hero shows the thing itself:** the room, the food, the cover, the dates, the screen, the work.
- **The first screen holds one hard fact and the working action** (`layout.md` § 3): the h1 names what
  the business is and where (or for whom); one fact the visitor came for (today's hours, a starting
  price, the date and city); and where the action has a working form (booking date and party size,
  the menu itself, add to cart, the number to tap) it is there in that form, not a link to it. Each
  kind's "First screen" line says what that means for it.
- **Every time, count, price and promise comes from the owner.** "Replies within a day", "free
  delivery", "open 24/7", "since 1998" appear only if the brief says so; otherwise leave them out or
  use a slot.
- **Proof comes in the category's own form:** the menu for a restaurant, past editions for a festival,
  the work for a studio, real numbers with sources for a nonprofit. Never a generic band of figures.

**When the brief gives none of a section's content,** build it as a marked sample of the real thing
(dishes typical of the cuisine, an example issue, three products named plainly), listed at hand-over.
A sample shows the shape of the real thing; it never states a fact a visitor could take as true (a
price, a date, a name, a count, a review): those are slots. A section whose whole content would be
facts nobody gave (a line-up, tour dates) is one line and a slot, or it waits.

## What the visitor came to do

The job decides where the main action lives and how the page ends. These are the jobs `dk deal --job`
takes.

| Job | The action word | Where it lives | How the page ends |
|---|---|---|---|
| **book** | Book a table · Book a class · Book an appointment | a header button, and the booking times or form in the hero; again beside the menu, the rooms or the classes, never only at the foot | hours, address and the booking again |
| **buy** | Shop · Add to bag | the product with its price, options and one button (an offer), often as the hero; a slim buy bar once it scrolls away | the offer again, delivery and returns as plain facts, or new arrivals |
| **visit** | Visit · today's hours | today's hours and the address in the header or the hero | hours, address and directions, or what is on next |
| **subscribe** | Subscribe | the sign-up field in the hero, beside the latest issue or episode | a second field under the archive, or the archive itself; the one job whose close may be an email field |
| **hire** | Email us · Talk to us | a plain email or phone in the header and once after the work; no form needed | the contact details set large, per office if there are several |
| **try** | Start free · Download · Install | right under the headline, its terms in one line; for a developer tool the install command | the action again beside one last screen, or the price table |
| **attend** | Tickets | in the header from the first screen; the date and the place are the headline | tickets again, the questions, or the list for the next edition |
| **read** | Subscribe, quietly | the latest piece on the first screen; the subscribe field after the list | the archive by year or topic, or a short bio and the field |
| **watch** | Watch · Listen | the latest video, episode or release playable in the hero; the platforms as plain links | more of the catalogue, the schedule or dates, the media kit |
| **contact** | Call · Email · Enquire · Donate | the details in the header and set large at the close; the number to tap or a short form on the first screen | the details, then the form (when they will hear back only if the owner gave a response time) |

## Kinds of site

**Restaurant, café, bakery, bar** (`--kind restaurant`, job: book)
- First screen: the h1 names the place and where ("Bakery and café in Kothrud, Pune"); today's hours;
  the booking itself (date, time, party size) or the number to tap; for a café without bookings, the
  menu starts here.
- Visitors want: what is on today, prices, hours, where, how to book or order.
- Home: a photograph of the food or the room · today / this season (a short list, not cards) · the menu
  link or the menu itself · hours, address and a map link set big · booking or phone.
- Pages: Menu (set like the printed menu: sections, names, short lines, prices, dietary marks with a
  key; a switcher for lunch and dinner) · Visit (hours table, address, directions, parking,
  accessibility) · Book or Order · Private events (rooms with photos and capacities) · About (the
  people, the story in a few lines).
- Action lives: header button ("Book a table" / "Call"), the next free times or a booking picker
  (party, date, time) near the top, after the menu, in the footer with hours. A fine room may need
  almost nothing else: one photograph, the menu, the booking. On phones, one bottom action bar (Call ·
  Directions · Book, the ones that apply; `responsive.md`).
- Ends with: hours, address and the booking again, never a newsletter box.
- Shapes: Photographic · Catalogue · Long document · Letter · Marquee hero · Split studio

**Hotel, homestay, retreat** (`--kind stay`, job: book)
- First screen: the h1 names the place and where ("Six-room homestay in Munnar"); the price per night if
  given; the dates picker (check-in, check-out, guests).
- Visitors want: the rooms, the place around them, the price per night, dates, how to get there.
- Home: the place in one photograph · the rooms (each: photo, sleeps, price per night) · what is
  around (a walk, a view, food) · getting there · check dates.
- Pages: Rooms (one block each) · The place · Food · Getting there (with a drawn route if the way is
  tricky) · Book.
- Action lives: "Check dates" in the header and beside every room.
- Ends with: the booking, the address and how to reach it.
- Shapes: Photographic · Split studio · Letter · Long document · Feature stack · Map or diagram

**Real estate: agent or project** (`--kind real-estate`, job: contact)
- First screen: the h1 names the agent or project and the location ("2 and 3 BHK homes in Baner,
  Pune"); the starting price only if given; the phone to tap or "Book a site visit" as a short form.
- Visitors want: what is available, where, what it looks like, the size, the price, how to see it.
- Home: one real photograph of the project or a home · the listings or unit types as a grid (photo,
  location, size, price only if given) · the location with a map link and what is near · floor
  plans · enquire or book a site visit.
- Pages: Listings (filter by area, type and budget once there are many) · Listing or unit (photos
  big, size, price if given, floor plan, location, the registration number such as RERA in India,
  exactly as given) · About · Contact.
- Action lives: "Book a site visit" or "Enquire" in the header and beside every listing; the phone to
  tap.
- Ends with: the site office address with a map link, the phone and the enquiry.
- Never: renders passed off as photographs (label them "Artist's impression"), invented prices,
  "only 3 units left".
- Shapes: Photographic · Catalogue · Split studio · Map or diagram · Feature stack · Index first

**Shop, maker, small brand** (`--kind shop`, job: buy)
- First screen: the h1 names what they make and where; the lead product with its price, options and Add
  to cart.
- Visitors want: the things, the prices, how they are made, how to buy, delivery.
- Home: one hero product or collection photographed well · a catalogue grid with names and prices ·
  the product in use, close · how it is made (photos of the workshop) · delivery and returns in plain
  words · where to buy.
- Pages: Shop / Collection (grid: image, name, price, one line) · Product (big images, price, options,
  the one button, details as a list, care, delivery) · About the maker · Stockists · FAQ (real
  questions only).
- Action lives: the offer (picture, options, price, button), often as the hero; reviews only if given.
- Ends with: the offer again, delivery and the guarantee (only what the owner offers), or new
  arrivals. An email field belongs in the footer, not as the close.
- Shapes: Catalogue · Photographic · Split studio · Narrative workflow · Feature stack · Letter

**Portfolio: architect, photographer, designer, studio, artist** (`--kind portfolio`, job: hire)
- First screen: the h1 names the practice and the place ("Architects in Kochi"); the work itself; the
  email to tap.
- Visitors want: the work, quickly, then who made it and how to get in touch.
- Home: the work itself as the hero (one project or a strip of several) · a project index (title,
  place, year, type) · selected projects as large images with captions, one opened as a case · a
  short studio line · contact.
- Pages: Work (index or grid) · Project (images big, captions, a short text: brief, place, year, team,
  photographer credit) · Studio (people, approach in three short paragraphs, clients only if real) ·
  Contact (email set large, address, map link).
- Action lives: the email, everywhere. No "Let's work together!" banners.
- Ends with: the contact details, per office if there are several.
- Shapes: Portfolio grid · Index first · Photographic · Split studio · Marquee hero · Feature stack

**Professional services: law, finance, consulting, agency** (`--kind services`, job: contact)
- First screen: the h1 names the practice and the city ("Tax and company law in Pune"); the areas of
  work begin here; the phone or email to tap.
- Visitors want: are they right for my problem, are they trustworthy, how do I start.
- Home: what you do in one sentence and for whom · areas of work as a clear list (each with a line and
  a link) · how an engagement works (numbered, plain, only if real) · the people (real photos, names,
  roles) · one route to contact.
- Pages: each service or practice area · People (each person: photo, role, background, contact) ·
  Insights only if they publish · Contact (form with few fields, phone, address, hours).
- Proof: credentials, memberships, years, real named clients or cases only with permission.
- Action lives: the phone or email in the header; the contact after the areas of work.
- Ends with: the contact details first, the short form second (when they will hear back only if the
  owner gave a response time; otherwise leave it out).
- Shapes: Conversational FAQ · Long document · Split studio · Narrative workflow · Index first ·
  Quote-led · Stat-led · Letter

**Appointments: clinic, therapist, salon, studio classes** (`--kind appointments`, job: book)
- First screen: the h1 names the practice and the area; the next free slot or the booking form
  (treatment, date, time); the number to tap.
- Visitors want: what is offered, who does it, what it costs, when, how to book, what the first visit
  is like.
- Home: what is offered in plain words · the practitioners (real photos, names, qualifications) ·
  prices and times as a table · the first visit, step by step if real · the room or the place ·
  booking.
- Pages: Treatments or services (each: what, how long, price) · People · First visit · Book · Contact.
- Action lives: "Book an appointment" in the header and after the prices; for classes, the timetable
  as a table with the booking beside each class. On phones, one bottom action bar (Call · Directions ·
  Book).
- Ends with: the booking, the address, hours and the phone.
- Shapes: Conversational FAQ · Split studio · Narrative workflow · Letter · Long document ·
  Photographic · Quote-led

**Trades and home services: plumber, electrician, AC repair, movers, pest control** (`--kind trades`, job: contact)
- First screen: the h1 names the trade and the area ("AC repair and service in Pune"); the phone
  number set large as a tap-to-call link; the area served, or a starting price if given.
- Visitors want: can you come, how soon, to my area, roughly what it costs, can I trust you.
- Home: what you fix and where, with the phone beside it · the services as a list (a starting price
  only if given) · the area served (a list of areas, or a drawn map) · how a job goes (call, visit,
  quote, work, payment) only if real · photos of real work if there are any.
- Trust, set beside the phone and the form, strongest first: a licence or registration number a
  visitor can check, then a rating with a link to where it lives, then what the business says about
  itself (years, guarantee) exactly as the owner gave it.
- Pages: often one page; one page per service when there are several big ones (AC, wiring, solar).
- Action lives: the phone number is the action: a tap-to-call link in the header and on the first
  screen, a short callback form (name, phone, area, problem) second. Emergency hours only if real. On
  phones, one bottom action bar with Call (and WhatsApp if the owner uses it).
- Ends with: the phone number again, the area served and the hours.
- Shapes: Conversational FAQ · Narrative workflow · Split studio · Letter · Map or diagram

**Coaching institute, tuition, exam classes** (`--kind coaching`, job: contact)
- First screen: the h1 names the exams or classes and the city ("JEE and NEET coaching in Kota"); the
  next batch's start date if given; the enquiry form (course, name, phone) or the number to tap.
- Visitors (students and parents) want: which course for which exam or class, batch timings, where,
  the fees, the results, who teaches, how to enrol.
- Home: what you teach, for which exam, and where · the courses as a table (course · class or exam ·
  batch days and times · duration · fees only if given) · the teachers (real names, subjects, real
  photos or none) · results only if real and sourced (named students with their permission, the
  exam, the year) · the location · enquire.
- Pages: Courses (each: syllabus, batches, fees if given) · Results (with sources) · Teachers ·
  Admissions · Contact.
- Action lives: "Enquire" or "Call" in the header, on the first screen, and beside each batch in the
  course table.
- Ends with: the enquiry form, the phone, the address with a map link and the office hours.
- Never: invented toppers, "100% results", ranks without the exam, the year and the source.
- Shapes: Index first · Conversational FAQ · Catalogue · Narrative workflow · Stat-led · Quote-led ·
  Letter

**Product, SaaS, web app, developer tool** (`--kind product`, job: try)
- First screen: the h1 names the product class and the buyer ("Log search for teams running their own
  servers"); the starting price or trial terms if given; the sign-up or the install command itself.
- Visitors want: what it does, does it work for me, what it costs, how to try it.
- Home: the product doing its main job (real screenshot, short screen recording or a live sample) ·
  two or three things it does, each **shown** with a real crop of the interface as a named moment, not
  an icon tile · who uses it (only real) · pricing summary · start / try.
- Pages: Product or Features (by job, each shown) · Pricing (a table: plans as columns, features as
  rows, the differences highlighted, a monthly / yearly switch if real) · Docs / Changelog (developer
  tools: these are the real homepage for many visitors) · Customers (real stories) · Sign in.
- Developer tools: a real code sample or command in the hero; install in one line.
- Action lives: "Start free" (or the real wording) in the header and the hero, its terms in one line.
- Ends with: the hero's action again beside one last screen, or the code sample. Never a newsletter.
- Shapes: Workbench · Feature stack · Split studio · Narrative workflow · Marquee hero ·
  Conversational FAQ · Long document · Stat-led · Map or diagram · Quote-led

**App or game to download** (`--kind app`, job: try)
- First screen: the h1 names what the app or game is; the store buttons; the price, or "free", if given.
- Visitors want: what it looks like in use, what it costs, which platforms, how to get it.
- Home: the key art, trailer or main screen captured from the app · the store buttons right under the
  headline, one per real platform · features as named moments shown in screens · a before and after
  where the app changes something · platforms and what it needs.
- Pages: often one page; a Press kit and Support page for games.
- Action lives: the store or download buttons under the headline and beside the last screen.
- Ends with: the download again beside one last screen. Games are short: five or six blocks is a full
  page.
- Shapes: Marquee hero · Feature stack · Workbench · Photographic · Split studio · Conversational FAQ

**Event, conference, festival, workshop** (`--kind event`, job: attend)
- First screen: the h1 names the event, the city and the dates; the ticket choice, or "Tickets" with the
  starting price if given.
- Visitors want: when, where, who, what it costs, how to get a ticket.
- Home: the date and place set huge · the line-up or programme, names set large · tickets (prices,
  what is included) · venue and travel · past editions (real photos).
- Pages: Programme (a schedule table by day and time, filterable if long) · Speakers / Artists (photo,
  name, one line) · Tickets · Venue · FAQ.
- Action lives: "Get tickets" in the header and after the programme.
- Ends with: tickets again, the questions, or the list for the next edition. Between editions the whole
  page is the date, the place and the list.
- Shapes: Marquee hero · Index first · Photographic · Manifesto · Conversational FAQ · Map or diagram

**Venue, gallery, museum, place to visit** (`--kind venue`, job: visit)
- First screen: the h1 names the place and the city; today's hours; what is on now.
- Visitors want: is it open today, what is on, how to get there, what it costs.
- Home: what is on now as the lead picture · today's hours and the address near the top · what is
  coming as dated rows (a this week / next week switch) · for a shop or bookshop, the shelves · getting
  there.
- Pages: What's on · Visit (hours, prices, access, directions) · Hire the space · About.
- Action lives: today's hours and the address in the header or the hero; tickets only if they sell
  them. On phones, one bottom action bar (Directions · Call, and Tickets if they sell them).
- Ends with: visit information and the address, or the list for what is on next.
- Shapes: Photographic · Index first · Marquee hero · Map or diagram · Long document · Catalogue

**Writer, journalist, newsletter, publication, researcher** (`--kind writer`, job: read)
- First screen: the h1 names the writer and the subject; the latest piece; for a newsletter, the
  subscribe field itself.
- Visitors want: to read, to subscribe, to know who writes.
- Home: the latest or best pieces as a list (title, date, and one line only if the writer gave one) ·
  subscribe (one field) · a short bio · topics. A newsletter can show an example issue set as it
  arrives; the reader count only if given, set like a circulation figure under the masthead.
- Pages: Writing (index by year or topic) · Article (reading measure, footnotes, date, author, next
  piece) · About · Subscribe.
- Action lives: the latest piece first; subscribe after the list (in the hero for a newsletter, with
  `--job subscribe`).
- Ends with: the archive, or a second subscribe field under it.
- Motion: none. Type does the work.
- Shapes: Index first · Long document · Letter · Marquee hero · Manifesto · Ecosystem index

**Creator: streamer, YouTuber, gamer, podcaster, video editor** (`--kind creator`, job: watch)
- First screen: the h1 names the creator and what they make; the latest video, playable; the stream days
  if given.
- Visitors want: the latest video or stream, where to watch, when they are live, how to work with them.
- Home: the latest video playable in place (or the live stream when live) · a grid of real thumbnails
  with titles and dates · the stream schedule (days and times, time zone) · platforms (YouTube, Twitch,
  Instagram) as plain links · for brands: audience facts with their date and source, rates or a contact.
- Pages: Videos (grid, filter by series) · Schedule · Work with me / Media kit (real numbers with the
  date, past brand work only if real) · About · Contact.
- Action lives: the player in the hero; the platforms beside it; "Work with me" in the header.
- Ends with: more of the catalogue, the schedule, or the media kit.
- Never: invented subscriber counts, "as seen on" logos without permission, neon gaming clichés.
- Shapes: Ecosystem index · Portfolio grid · Marquee hero · Photographic · Index first · Split studio

**Band, musician, film** (`--kind music`, job: watch)
- First screen: the h1 names the act and its sound or city; the new release with its listen buttons; the
  next date if given.
- Visitors want: the new release, where to listen or watch, upcoming dates, how to book them.
- Home: the new release or the film with its listen, watch or order buttons side by side · its
  tracks or contents as a list · dates (tour, screenings) as rows with ticket links · earlier work as
  covers · a live photograph or the trailer.
- Pages: Music / Film · Dates · Press (real quotes with their source) · Contact or Booking.
- Action lives: the release with its buttons in the hero; the dates beside or right after it. Artist
  pages can be very short: one picture, the release, the dates.
- Ends with: the dates, more of the catalogue, or the list. With no release, the act leads (who plays,
  how it sounds in plain words, where it plays) and the page ends on the booking enquiry.
- Shapes: Photographic · Marquee hero · Index first · Letter · Quote-led · Catalogue

**Club, community, gym, class** (`--kind club`, job: book)
- First screen: the h1 names the club and the place; the next session or the timetable; "Book a first
  class" as a working form (class, date).
- Visitors want: what a session is like, when and where, what membership costs, how to start.
- Home: a session shown (their own photographs) · when and where as a timetable or a list of places ·
  membership options as rows with prices · first-visit guidance · join.
- Pages: Timetable · Membership · Your first visit · About · Contact.
- Action lives: "Book a first class" or "Join" in the hero and beside the timetable.
- Ends with: the first visit, the membership options, or a sign-up field.
- Shapes: Photographic · Narrative workflow · Index first · Conversational FAQ · Split studio · Letter

**Nonprofit, school, community, public project** (`--kind nonprofit`, job: contact)
- First screen: the h1 names the organisation, what it does and where; one sourced outcome; the way to
  help in its working form (the donate form, the volunteer sign-up).
- Visitors want: what you do, proof it matters, how to help or join.
- Home: the work in a photograph of the real place or people · what you do in plain words · real
  outcomes with sources · how to help (donate, volunteer, attend) as clear options · upcoming dates.
- Pages: Our work (programmes) · Impact (numbers with sources and dates) · Get involved · About
  (people, governance, reports) · News.
- Action lives: "How to help" in the header; the options set out after the outcomes.
- Ends with: the ways to help, then the registration details and contact.
- Shapes: Manifesto · Stat-led · Photographic · Long document · Narrative workflow · Quote-led ·
  Map or diagram · Letter

**Personal site, CV** (`--kind personal`, job: contact)
- First screen: the h1 names the person and what they do; the email to tap.
- Visitors want: who you are, what you do, proof, how to reach you.
- Home: name and what you do in one line · selected work or experience as a list · a few lines about
  you · contact. One page is often enough.
- Action lives: the email, in the header and at the end.
- Ends with: the email and the places to find you.
- Shapes: Letter · Index first · Long document · Marquee hero · Split studio · Conversational FAQ

**Type foundry, typeface** (`--kind foundry`, job: buy)
- First screen: the h1 is the face's name, set in the face; its weights and scripts as the fact; Buy.
- Visitors want: to see the face set, its weights and scripts, the licences and prices.
- Home: the face set large in itself · specimens at text and display sizes · a try-your-words field ·
  the family table with prices.
- Pages: each typeface · Licences · Trials · Information (the designer, the story).
- Action lives: "Buy the family" in the hero and under the family table.
- Ends with: the licence table and the buy action.
- Shapes: Type specimen · Catalogue · Index first · Long document

**Design system, component library** (`--kind design-system`, job: try)
- First screen: the h1 names the system; the install command with its Copy button; the version.
- Visitors want: to see the parts working, copy the code, find the tokens, install it.
- Home: what it is in one line and the install command · the categories as live previews with code ·
  the tokens · the changelog.
- Pages: each category · Tokens · Install · Changelog.
- Action lives: the install command with a Copy button in the hero.
- Ends with: the sitemap of the categories, the version and the licence.
- Shapes: Component playground · Index first · Workbench · Long document

**Marketplace, directory, content platform** (`--kind platform`, job: try)
- First screen: the h1 names what can be found and for whom; search, working; the number of items only
  if real.
- Visitors want: to browse what is there, find one thing, and join or sell.
- Home: search · featured, latest and by category as rails or grids of real items · how it works for
  buyers and sellers, briefly · join.
- Pages: Browse (with filters) · Item · Sell or List · About · Help.
- Action lives: search in the header; "Join" or "List your work" in the hero.
- Ends with: more to browse, then the sitemap.
- Shapes: Ecosystem index · Catalogue · Index first · Workbench · Split studio

## How pages end

In the order real sites use them:

1. **The hero's action again**, short: in the job's own form (the next free times, the buy box, the
   store buttons, the next date and the address), not a generic coloured band with "Get started".
2. **Practical details:** hours, address, contacts.
3. **More of the catalogue:** the archive, new arrivals, more work.
4. **A short trust tail:** a guarantee, press, awards the owner gave you.
5. **A mailing list,** only for things that recur (issues, editions, releases, events): about one close
   in five, never the default.

A page whose action already sits in the hero or in a sticky bar need not repeat it at the foot; it can
end on its last strong section and the footer.

## Page types

- **Home:** the site's best real material first; each section answers a question the visitor has, in
  the order they have it; ends with the action and the practical facts.
- **About:** people and the real story, short. Photos of the real people or none. No "Our mission is to
  empower…".
- **Services / features:** one block per service: what it is, who it is for, what it costs or how it
  starts, shown with a real example.
- **Pricing:** a table, not three cards with a "most popular" ribbon. Plans as columns and their
  differences as rows when every plan's features are known and there are three or four plans; plans as
  rows (plan · price · what it includes · action) when the features are only partly known, and always on
  phones. Prices as numbers, the action beside each plan. Real prices only, or a slot.
- **Contact:** the details first (email, phone, address, hours), the form second, with only the fields
  you need. Say when they will hear back if the owner gave a response time; otherwise leave it out.
- **Article:** title, date, author, reading measure, real headings, footnotes or links, next article.
- **Case study / project:** the problem, what was done, the result (real), pictures big with captions.
- **FAQ:** only questions people actually ask; answers short; use `<details>`.
- **404:** one line, a link home and to the main pages; no jokes about lost astronauts.
- **Legal (privacy, terms):** plain reading layout; the same header and footer.

## Navigation and footer, by size

- **One page:** wordmark and two to four anchor links, or no nav at all.
- **Small site (3 to 6 pages):** wordmark left, links right, the one action as a button. On phones, the
  links behind a "Menu" button (`components.md` § Menu).
- **Larger site:** group into four to six top-level items; no mega menu unless there are truly 30+ pages.
- **Footer:** the practical facts (address, hours, contact), the main links once, legal links, and the
  photo credits if any. No four-column link farm, no social icons that link nowhere.
- The named forms (Edge, Masthead, Info strip, Side rail and the rest; Facts, Mast, Colophon and the
  rest) are in `layout.md` § 5 and § 6; each shape file says which suit it.
