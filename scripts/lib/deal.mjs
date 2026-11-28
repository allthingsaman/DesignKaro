// dk deal: deals one page plan (shape, hero, nav, footer, first section, where the action sits, two
// compositions to leave out) that fits the brief and steps away from what recent sites here were dealt.
// The shapes are in references/shapes/; the postures, navs, footers and compositions in layout.md.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { createHash, randomInt } from 'node:crypto';
import { parseArgs, c, fail } from './util.mjs';
import { loadLooks, findLook } from './looks.mjs';

export const MATERIALS = { photo: 'photographs', product: 'real product screens', words: 'words and facts' };

// layout.md § 4. `material`: the composition needs one of these; `special`: it needs a fact the brief must hold.
export const COMPOSITIONS = {
  'full-bleed': { name: 'Full-bleed picture', line: 'one real photograph across the width, captioned; any text goes in the next block', material: ['photo'], first: 'one big real picture right after the hero sets the place' },
  split: { name: 'Split', line: 'text on 5 columns, a picture or screen on 6 or 7, top-aligned', first: 'text beside one real picture introduces the business plainly' },
  statement: { name: 'Statement', line: 'one sentence set at --step-4 or larger across 8 to 10 columns', first: 'one plain sentence says what this is before the detail starts' },
  list: { name: 'List with detail', line: 'a ruled list: title, one line, a fact or price on the right', first: 'the real offer (the menu, the services, the range) answers the first question at once' },
  table: { name: 'Table', line: 'a real table with a caption: the menu, the programme, prices, hours, specs', first: 'the facts people plan around (times, prices, the programme) are what they scroll for' },
  index: { name: 'Index', line: 'rows of projects, pieces or items (title, type, place, year), each a link', first: 'the list is the reason to come, so it starts straight away' },
  gallery: { name: 'Gallery', line: 'a true set of 2 to 6 real pictures in varied sizes, each captioned', material: ['photo'], first: 'a set of real pictures shows the range in one screen' },
  steps: { name: 'Steps', line: '3 to 5 numbered steps of a real sequence', first: 'the real process, in order, is what this page is about' },
  quote: { name: 'Quote', line: 'one real quote set large, with the full name and role', special: true, first: 'a real person\'s words carry more than any claim' },
  figures: { name: 'Figures', line: 'real numbers inside the sentences they prove, each with its unit and source; a table of them only when the numbers are the content', special: true, first: 'the real numbers, with their sources, are the case' },
  'product-shot': { name: 'Product shot', line: 'one real interface crop, big, with one or two callouts', material: ['product'], first: 'the product doing its main job is the proof' },
  'facts-block': { name: 'Facts block', line: 'hours, address, phone and the map link set as one clear block', first: 'hours, address and phone are what most visitors came for' },
  faq: { name: 'FAQ', line: 'details rows, the real question as the summary', first: 'the questions people really ask are what holds them back' },
  'action-band': { name: 'Action band', line: 'the one main action on the band colour, with one line of reassurance' },
  'sticky-split': { name: 'Sticky split', line: 'a heading or picture held on one side while a real sequence scrolls past on the other', first: 'a held heading beside real pictures walks through the main thing in order' },
  grid: { name: 'Grid', line: 'a true set of equal things, each card one link: picture (or the name set in type), name, one fact', first: 'the things themselves, side by side, are what people came to see' },
  rail: { name: 'Rail', line: 'a horizontal run of five or more items past the container edge, scrolled natively', first: 'a run of dates, issues or products shows there is more without a wall of cards' },
  switcher: { name: 'Switcher', line: 'one area with two to five real states behind a segmented control (lunch and dinner, monthly and yearly)', first: 'real alternatives sit one tap apart instead of in a long scroll' },
  offer: { name: 'Offer', line: 'the thing for sale: its picture, options, price, the one button and a line on delivery', material: ['photo', 'product'], first: 'the product with its price and button appears as soon as the visitor wants it' },
};

// The easiest reaches of a generated page. Two of them sit out each deal.
const LEAVE_OUT = {
  split: 'text beside a picture is the section generated pages lean on most; make that beat another way this time',
  statement: 'a big sentence between sections is the easy filler; let the real material make the pause',
  steps: 'three numbered steps sit on almost every generated page; only a process the visitor really goes through earns them',
  figures: 'a strip of big numbers over one-word labels is a generated-page tell even with real numbers; put each number in the sentence it proves',
  'action-band': 'the coloured strip before the footer is the template\'s ending; end on the job itself',
  faq: 'an FAQ before the footer is a habit; answer real questions where they come up, beside the price or the booking',
};

// layout.md § 3. A posture with `material` needs that material; `jobs` / `shapes` limit where it may appear.
export const HEROES = {
  picture: {
    name: 'Picture', material: 'photo', why: 'the strongest real thing is a photograph, so it comes first and big',
    forms: {
      full: 'the photograph edge to edge, the headline and one sentence on its calmest part or on a plate at its foot',
      beside: 'the photograph on 7 or 8 of 12 columns, the headline, sentence and action on the rest',
      ledge: 'a tall photograph with the headline resting just under its bottom edge, the action beside it',
    },
  },
  video: { name: 'Video', material: 'photo', jobs: ['watch', 'attend', 'visit', 'try'], line: 'the real video, poster first, muted, with a pause control; the text beside or under it', why: 'real footage of the thing says more than a still' },
  product: { name: 'Product', material: 'product', line: 'a real screen (or the product built live), big; the headline and action beside or above it', why: 'the product doing its job is the clearest first screen' },
  statement: { name: 'Statement', line: 'a large headline across 8 to 10 columns, one short line, the action; no picture needed', why: 'the words are the material, and a big plain sentence says what this is' },
  column: { name: 'Column', line: 'one narrow centred column: the first lines of the text, a little larger than body, the action as a link', why: 'a narrow column of opening lines invites reading, not scanning' },
  index: { name: 'Index', line: 'a short line, then the list, grid or map itself starts on the first screen', why: 'the content is the reason to come, so it starts on the first screen' },
  date: { name: 'Date', jobs: ['attend'], line: 'the date and the place set huge; the line-up or programme starts on the first screen', why: 'when and where is the first question an event visitor has' },
  counter: {
    name: 'Counter', jobs: ['book', 'buy', 'subscribe', 'try', 'attend', 'contact'], why: 'the visitor came to act, so the action itself fills the first screen',
    byJob: {
      book: 'the next free times (or the booking form) set large beside a short headline',
      buy: 'the product with its picture, options, price and the one button',
      subscribe: 'the sign-up field set large beside the latest issue or episode',
      try: 'the download or sign-up buttons beside a real screen, the terms in one line',
      attend: 'the ticket choice with prices beside the date and the place',
      contact: 'the phone number set large as a tap-to-call link (or a three-field enquiry form), with the hours and the area served',
    },
  },
  figure: { name: 'Figure', shapes: ['stat-led'], line: 'one real figure set huge, the headline that says what it means beside it, its source beneath', why: 'the real number is the case, so it goes first' },
};

// layout.md § 5.
export const NAVS = {
  edge: { name: 'Edge', line: 'wordmark left; two to five links and the one action right', why: 'the clearest header, and the page itself carries the character' },
  masthead: { name: 'Masthead', line: 'the name set large and centred over a rule, the links in one line beneath, the action at the right end', why: 'the name is part of the identity, like a newspaper or a printed menu' },
  'three-part': { name: 'Three-part', line: 'links left, the wordmark centred, the action right', why: 'a balanced, formal header for a place or a brand', needs: 'four or more real pages; with fewer, use Edge' },
  minimal: { name: 'Minimal', line: 'only the wordmark and the one action (or the email); no links', why: 'a one-page site needs nothing between the visitor and the page' },
  'info-strip': { name: 'Info strip', jobs: ['book', 'visit', 'attend'], line: 'a thin line above the header with today\'s hours, the next date or the ticket deadline; below it wordmark, links, action', why: 'the fact most visitors need is answered before they look for it' },
  'search-led': { name: 'Search-led', kinds: ['shop', 'product', 'writer', 'creator', 'foundry', 'design-system', 'platform', 'venue'], line: 'wordmark, a visible search field, a few links', why: 'there is a lot to find, and search is the fastest way in', needs: 'thirty or more real items to search; otherwise use Edge' },
  'side-rail': { name: 'Side rail', line: 'a narrow fixed column on the left with the name, the links and the contact; a top bar on phones', why: 'the work fills the screen and the navigation steps aside' },
  slab: { name: 'Slab', line: 'a heavy full-width bar in the band colour, the name in the display face', why: 'a loud poster page wants a header with the same weight' },
};

// layout.md § 6.
export const FOOTERS = {
  facts: { name: 'Facts', jobs: ['book', 'visit', 'attend', 'contact'], line: 'hours, address, phone and the map link set as the biggest thing; the main links once; the legal line', why: 'for a place, the footer is often the most used block on the page' },
  mast: { name: 'Mast', line: 'the name set very large across the width, over the links and the legal line', why: 'the page ends on the name, said once and big' },
  statement: { name: 'Statement', line: 'one closing sentence set large with the action or the email; the links beneath', why: 'the last thing read is the one thing to do' },
  colophon: { name: 'Colophon', line: 'one line or a short paragraph under a rule: the name, the credits, the year', why: 'a quiet close suits a page that is mostly reading' },
  'sign-off': { name: 'Sign-off', shapes: ['letter', 'long-document'], line: 'a letter\'s close: the sign-off, the name, the place and the date', why: 'a letter ends with its writer' },
  sitemap: { name: 'Sitemap', line: 'two to four grouped columns of links', why: 'a large site needs a way to every section', needs: 'fifteen or more real pages; otherwise use Statement or Colophon' },
  subscribe: { name: 'Subscribe', jobs: ['subscribe', 'read', 'watch'], line: 'the sign-up field leads, the links beneath', why: 'for a newsletter or a series, the next issue is the reason to stay', needs: 'a real newsletter or mailing list' },
};

// references/shapes/<slug>.md. `special`: dealt only when the kind of site lists it, and `requires` says
// the material the brief must hold. `needs`: compositions the shape is built on (never left out).
export const SHAPES = [
  { slug: 'photographic', name: 'Photographic', materials: ['photo'], line: 'big photographs lead every other screen; the words are short notes beside them',
    heroes: ['picture:full', 'picture:ledge', 'picture:beside', 'video'], openers: ['list', 'table', 'facts-block', 'statement'], needs: ['full-bleed'],
    navs: ['edge', 'masthead', 'three-part', 'info-strip', 'minimal'], footers: ['facts', 'mast', 'statement'], jobs: ['book', 'visit', 'buy', 'attend', 'hire', 'watch'], notFor: ['try'],
    why: 'the photographs are the strongest thing this business has, and visitors decide by looking' },
  { slug: 'long-document', name: 'Long document', materials: ['words', 'photo'], line: 'reads like a well-set essay: continuous text, headings that grow out of it, pictures inside the column',
    heroes: ['column', 'statement'], openers: ['statement', 'list', 'table', 'index'], needs: [],
    navs: ['masthead', 'minimal', 'edge'], footers: ['colophon', 'sign-off', 'statement'], jobs: ['read', 'contact', 'hire', 'subscribe', 'visit', 'book', 'try'], notFor: ['buy', 'attend'],
    action: 'in this shape the action is a link inside a sentence on the first screen, and again at the end',
    why: 'the business is best told in its own words, read top to bottom' },
  { slug: 'marquee-hero', name: 'Marquee hero', materials: ['words', 'photo', 'product'], line: 'the first screen is one huge statement or one picture; below it the page turns into something else',
    heroes: ['statement', 'picture:full', 'video', 'date'], openers: ['index', 'list', 'gallery', 'table', 'rail', 'product-shot'], needs: [],
    navs: ['minimal', 'edge', 'slab'], footers: ['mast', 'statement', 'colophon'], jobs: ['hire', 'attend', 'contact', 'watch', 'read', 'try'], notFor: [],
    why: 'the name or the one idea is the message, and the work follows it' },
  { slug: 'stat-led', name: 'Stat-led', materials: ['words', 'product', 'photo'], special: true, requires: 'three or more real figures, each with its unit, source and date',
    line: 'the hero is a real figure with the line that says what it means; every section backs it up or qualifies it',
    heroes: ['figure'], openers: ['table', 'list', 'split', 'product-shot'], needs: ['figures'],
    navs: ['edge', 'minimal'], footers: ['statement', 'colophon', 'sitemap'], jobs: ['contact', 'try', 'read', 'subscribe'], notFor: ['book', 'buy'],
    why: 'the proof is in numbers the business can source' },
  { slug: 'workbench', name: 'Workbench', materials: ['product'], line: 'real screens of the product are the content; a guided tour with short captions instead of claims',
    heroes: ['product', 'counter'], openers: ['product-shot', 'sticky-split', 'switcher', 'table'], needs: ['product-shot'],
    navs: ['edge', 'search-led'], footers: ['sitemap', 'statement', 'mast'], jobs: ['try', 'buy', 'contact'], notFor: ['book', 'visit', 'attend'],
    why: 'seeing the product at work is the sale' },
  { slug: 'conversational-faq', name: 'Conversational FAQ', materials: ['words', 'product', 'photo'], line: 'the page is the questions people really ask, each answered plainly, like an honest interview',
    heroes: ['statement', 'column', 'counter'], openers: ['faq', 'list', 'table'], needs: ['faq'],
    navs: ['edge', 'minimal'], footers: ['statement', 'facts', 'colophon'], jobs: ['contact', 'book', 'try', 'buy', 'subscribe', 'attend'], notFor: [],
    why: 'visitors arrive with doubts, and answering them in order is the pitch' },
  { slug: 'manifesto', name: 'Manifesto', materials: ['words', 'photo'], line: 'large plain claims, one per screen; the page says what it believes before it asks for anything',
    heroes: ['statement', 'picture:full', 'date'], openers: ['statement', 'list', 'full-bleed'], needs: ['statement'],
    navs: ['minimal', 'slab', 'edge'], footers: ['statement', 'colophon', 'mast'], jobs: ['contact', 'attend', 'subscribe', 'hire', 'read'], notFor: ['buy', 'try', 'book'],
    why: 'the belief is what sets this one apart, and the one action is to join, sign or show up' },
  { slug: 'quote-led', name: 'Quote-led', materials: ['words', 'product', 'photo'], special: true, requires: 'a real quote, word for word, with the person\'s full name and role, and permission to use it',
    line: 'the hero is a real quote with the person\'s full name; the page is built on what people who use it say',
    heroes: ['statement'], openers: ['list', 'split', 'product-shot', 'index'], needs: ['quote'],
    navs: ['edge', 'minimal'], footers: ['statement', 'colophon'], jobs: ['hire', 'contact', 'try', 'book', 'watch'], notFor: [],
    why: 'someone else\'s words carry this business further than its own claims' },
  { slug: 'catalogue', name: 'Catalogue', materials: ['photo', 'product', 'words'], line: 'a grid of the things themselves, all the same size, each with its name, one fact, its price and a link',
    heroes: ['index', 'counter', 'picture:beside'], openers: ['grid', 'offer', 'rail'], needs: ['grid'],
    navs: ['edge', 'search-led', 'three-part', 'masthead'], footers: ['facts', 'statement', 'sitemap', 'mast'], jobs: ['buy', 'book', 'visit', 'try'], notFor: ['hire', 'contact'],
    action: 'inside the grid each card is a link (a quiet Add to cart on each card only for a shop that sells online); the page\'s main action stays in the header',
    why: 'the range is what people came to see, and every item is an equal choice' },
  { slug: 'letter', name: 'Letter', materials: ['words', 'photo'], line: 'a short first-person note from the owner, opening with a greeting and closing with a signature',
    heroes: ['column'], openers: ['list', 'facts-block', 'index'], needs: [],
    navs: ['minimal', 'masthead'], footers: ['sign-off', 'colophon'], jobs: ['contact', 'subscribe', 'read', 'hire', 'visit', 'book'], notFor: ['buy', 'try', 'attend'],
    action: 'no buttons: the action is a link in the first paragraph and again at the sign-off',
    why: 'one person\'s voice is the business, and a note reads truer than a pitch' },
  { slug: 'index-first', name: 'Index first', materials: ['words', 'photo', 'product'], line: 'the page is a list of the work, pieces or items, starting on the first screen; the navigation is the design',
    heroes: ['index'], openers: ['index', 'table', 'list'], needs: ['index'],
    navs: ['edge', 'side-rail', 'search-led', 'masthead', 'minimal'], footers: ['colophon', 'statement', 'subscribe', 'sitemap'], jobs: ['read', 'hire', 'watch', 'attend', 'visit', 'subscribe', 'try'], notFor: ['buy'],
    action: 'the links are the buttons; one quiet action in the header',
    why: 'the list itself is why people come, and anything before it is in the way' },
  { slug: 'narrative-workflow', name: 'Narrative workflow', materials: ['product', 'photo', 'words'], line: 'numbered stages tell how it works over time, each stage with one real object (a screen, a photo, a table)',
    heroes: ['statement', 'product', 'picture:beside', 'counter'], openers: ['steps', 'sticky-split'], needs: ['steps'],
    navs: ['edge', 'minimal'], footers: ['statement', 'facts', 'mast'], jobs: ['try', 'buy', 'book', 'contact', 'hire'], notFor: ['watch', 'read'],
    why: 'there is a real sequence (the making, a first visit, an engagement), and walking through it is the clearest story' },
  { slug: 'split-studio', name: 'Split studio', materials: ['product', 'photo'], line: 'every main block is a pair: the words on one side, the proof on the other, the proof keeping its side',
    heroes: ['picture:beside', 'product', 'counter'], openers: ['split'], needs: ['split'],
    navs: ['edge', 'three-part', 'minimal'], footers: ['statement', 'mast', 'facts'], jobs: ['try', 'hire', 'contact', 'buy', 'book'], notFor: ['read'],
    why: 'each claim has a real picture or screen to prove it' },
  { slug: 'feature-stack', name: 'Feature stack', materials: ['product', 'photo'], notMotion: 'still', line: 'a heading held on one side while real screens or photographs scroll past on the other, section by section',
    heroes: ['product', 'picture:beside', 'statement'], openers: ['sticky-split'], needs: ['sticky-split'],
    navs: ['edge', 'minimal'], footers: ['statement', 'mast', 'sitemap'], jobs: ['try', 'buy', 'hire', 'book'], notFor: ['read', 'visit'],
    why: 'a few rich features each deserve several pictures, and the pace should be set by the page' },
  { slug: 'type-specimen', name: 'Type specimen', materials: ['words'], special: true, requires: 'the typeface itself (an own or custom face with web font files)',
    line: 'the typeface is the design: set at many sizes, in its weights, languages and features',
    heroes: ['statement'], openers: ['switcher', 'table', 'list'], needs: [],
    navs: ['minimal', 'edge', 'masthead'], footers: ['colophon', 'statement'], jobs: ['buy', 'try'], notFor: [],
    why: 'the face is the product, and showing it set is the only proof' },
  { slug: 'portfolio-grid', name: 'Portfolio grid', materials: ['photo', 'product'], line: 'the work as a grid of project pictures, each a link to its case; a filter only when there are many',
    heroes: ['index', 'picture:full'], openers: ['grid'], needs: ['grid'],
    navs: ['side-rail', 'edge', 'minimal'], footers: ['statement', 'colophon', 'mast'], jobs: ['hire', 'watch', 'contact'], notFor: ['buy', 'try', 'book'],
    action: 'each project card is a link; the contact sits in the header and at the close',
    why: 'the work is the pitch, and a visitor should see a dozen projects in one look' },
  { slug: 'map-diagram', name: 'Map or diagram', materials: ['words', 'product', 'photo'], special: true, requires: 'a real place or system to draw (a site plan, a route, a floor plan, the area served, an architecture)',
    line: 'one large drawn map or diagram organises the page: a venue plan, a route, the area served, a system',
    heroes: ['index', 'statement'], openers: ['list', 'table', 'facts-block'], needs: [],
    navs: ['edge', 'minimal', 'info-strip'], footers: ['facts', 'statement', 'colophon'], jobs: ['visit', 'attend', 'try', 'contact', 'book'], notFor: [],
    why: 'the place or system is easier to understand drawn than described' },
  { slug: 'ecosystem-index', name: 'Ecosystem index', materials: ['photo', 'product'], special: true, requires: 'a lot of real content: twenty or more videos, pieces, templates or listings',
    line: 'several rails and grids of real content (featured, latest, by series, by people); browsing is the value',
    heroes: ['index', 'video'], openers: ['rail', 'grid', 'index'], needs: ['rail'],
    navs: ['search-led', 'edge', 'slab'], footers: ['sitemap', 'mast', 'subscribe'], jobs: ['watch', 'read', 'try', 'buy'], notFor: [],
    why: 'there is more real content than one list can hold, and visitors come to browse' },
  { slug: 'component-playground', name: 'Component playground', materials: ['product'], special: true, requires: 'a real component library or design system to preview',
    line: 'live previews with their code, block after block, each with a copy button',
    heroes: ['index', 'product'], openers: ['index', 'switcher', 'table'], needs: [],
    navs: ['side-rail', 'search-led', 'edge'], footers: ['sitemap', 'colophon'], jobs: ['try', 'read'], notFor: [],
    action: 'every code block has its own Copy button; one quiet "Install" link in the header',
    why: 'people come to see the parts working and take the code' },
];
export const findShape = (slug) => SHAPES.find((s) => s.slug === slug);

// What the visitor came to do (pages.md § Where the action lives). `close.uses` is a composition the close
// is made of, so it is never one of the two left out.
export const JOBS = {
  book: { why: 'people come to book, so it is one tap away wherever they are on the page', heroes: ['picture', 'counter', 'video'], openers: ['list', 'table', 'full-bleed', 'switcher', 'facts-block'],
    where: ['a "Book" button in the header, and the booking times (or the form) in the hero', 'in the header, and again right beside the menu, the rooms or the classes', 'in the header on desktop; on phones a booking bar that stays at the foot of the screen'],
    close: [{ text: 'hours, the address and the booking again, set as a facts block', uses: 'facts-block' }, { text: 'the booking beside one last photograph or the menu' }] },
  buy: { why: 'the visitor came for the thing; its price and button are never more than a scroll away', heroes: ['counter', 'picture', 'product'], openers: ['offer', 'grid', 'rail', 'gallery'],
    where: ['the product with its price, options and the one button as the hero', 'the shop link in the header, and an offer right after the product is shown close', 'an offer after the first section, then a slim buy bar with the price once it scrolls away'],
    close: [{ text: 'the offer again, with delivery and returns in one line', uses: 'offer' }, { text: 'delivery, returns and the guarantee as plain facts' }, { text: 'more of the range (new arrivals)' }] },
  visit: { why: 'visitors want to know if it is open and how to get there', heroes: ['picture', 'date', 'index', 'video'], openers: ['full-bleed', 'table', 'facts-block', 'rail'],
    where: ['today\'s hours and the address in the hero', 'hours, the map link and the way in at the close, and in the header on phones', 'a thin strip above the header with today\'s hours'],
    close: [{ text: 'visit information: hours, address, directions and the map link', uses: 'facts-block' }, { text: 'what is on next, as dated rows' }] },
  subscribe: { why: 'the sign-up is the whole job, so it is on the first screen', heroes: ['counter', 'column', 'index'], openers: ['index', 'rail', 'list'],
    where: ['the sign-up field in the hero, beside the latest issue or episode', 'the field in the hero, and once more under the archive'],
    close: [{ text: 'a second sign-up field under the archive' }, { text: 'the archive itself, ending on the latest issue', uses: 'index' }] },
  hire: { why: 'the work does the selling; the contact just has to be easy to find', heroes: ['index', 'picture', 'statement'], openers: ['index', 'grid', 'gallery', 'full-bleed'],
    where: ['the email or "Talk to us" in the header, and once more right after the work', 'a plain contact line in the header, and the contact details set large at the close'],
    close: [{ text: 'the contact details set large (per office if there are several)' }, { text: 'one more project, then the email and phone' }] },
  try: { why: 'the visitor should be able to start the moment they understand it', heroes: ['product', 'counter'], openers: ['product-shot', 'sticky-split', 'switcher', 'steps'],
    where: ['the try, download or sign-up button right under the headline, its terms in one line', 'in the header and the hero, and again beside the price', 'for a developer tool, the install command in the hero is the action'],
    close: [{ text: 'the hero\'s action again in a short band with its terms', uses: 'action-band' }, { text: 'the download or sign-up beside one last screen' }, { text: 'the price table, with the action beside each plan', uses: 'table' }] },
  attend: { why: 'tickets are the job, and the date and place are the headline', heroes: ['date', 'index', 'picture', 'counter', 'video'], openers: ['table', 'index', 'rail'],
    where: ['"Tickets" in the header from the first screen, and again after the programme', 'tickets in the hero beside the date and the place', 'tickets in the header; on phones a ticket bar once the hero scrolls away'],
    close: [{ text: 'tickets again, with what each one includes' }, { text: 'the questions people ask, answered short', uses: 'faq' }, { text: 'the date and place again, with the list for the next edition' }] },
  read: { why: 'readers want the latest piece and the archive; a subscribe link is the quiet second action', heroes: ['index', 'column', 'statement'], openers: ['index', 'list'],
    where: ['the latest piece on the first screen, the subscribe field after the list', 'the list starts in the hero; a quiet subscribe link in the header'],
    close: [{ text: 'the archive by year or topic', uses: 'index' }, { text: 'a short bio and the subscribe field' }] },
  watch: { why: 'the latest video or episode is why they came, so it plays where it is', heroes: ['video', 'index', 'picture'], openers: ['grid', 'rail', 'index', 'full-bleed'],
    where: ['the latest video (or the live stream) playable in the hero', 'the player in the hero, the platforms as plain links beside it'],
    close: [{ text: 'more of the catalogue: series and older episodes' }, { text: 'the schedule and the platforms as plain links', uses: 'table' }, { text: 'for brands: the media kit and a contact' }] },
  contact: { why: 'getting in touch is the one job, so the details are never hidden behind a form', heroes: ['statement', 'column', 'picture', 'counter'], openers: ['list', 'steps', 'faq', 'split'],
    where: ['the email or phone in the header, set large again at the close', 'a short form with few fields after the main section, the details first'],
    close: [{ text: 'the contact details first, then a short form (when they will hear back only if the owner gave a response time)' }, { text: 'the email or phone set large, with the address and hours' }] },
};
const JOB_WORDS = {
  book: ['booking', 'reserve', 'reservation', 'appointment', 'join', 'enrol', 'enroll'], buy: ['shop', 'order', 'purchase', 'sell', 'checkout'],
  visit: ['come', 'directions', 'walk-in'], subscribe: ['newsletter', 'waitlist', 'follow', 'signup-newsletter'], hire: ['commission', 'enquire', 'enquiry'],
  try: ['sign up', 'signup', 'download', 'install', 'trial', 'demo', 'start'], attend: ['tickets', 'ticket', 'register', 'rsvp'],
  read: ['reading', 'articles'], watch: ['listen', 'stream', 'view', 'play'], contact: ['call', 'email', 'donate', 'volunteer'],
};

// pages.md § Kinds of site. The shapes are in order of fit; special shapes appear only here.
export const KINDS = [
  { slug: 'restaurant', name: 'a restaurant, café, bakery or bar', job: 'book', material: 'photo',
    words: ['restaurant', 'cafe', 'café', 'bakery', 'bar', 'food', 'dhaba', 'bistro', 'coffee', 'tea', 'pub', 'brewery', 'eatery', 'canteen', 'pizzeria', 'patisserie', 'caterer', 'catering', 'sweets', 'mithai', 'kitchen', 'cloud kitchen'],
    shapes: ['photographic', 'catalogue', 'long-document', 'letter', 'marquee-hero', 'split-studio'] },
  { slug: 'stay', name: 'a hotel, homestay or retreat', job: 'book', material: 'photo',
    words: ['hotel', 'homestay', 'guesthouse', 'guest house', 'resort', 'retreat', 'villa', 'hostel', 'b&b', 'bnb', 'lodge', 'stay', 'inn'],
    shapes: ['photographic', 'split-studio', 'letter', 'long-document', 'feature-stack', 'map-diagram'] },
  { slug: 'shop', name: 'a shop, maker or small brand', job: 'buy', material: 'photo',
    words: ['shop', 'store', 'maker', 'brand', 'boutique', 'clothing', 'fashion', 'jewellery', 'jewelry', 'ceramics', 'pottery', 'candles', 'ecommerce', 'e-commerce', 'merch', 'apparel', 'handmade', 'saree', 'sarees', 'products'],
    shapes: ['catalogue', 'photographic', 'split-studio', 'narrative-workflow', 'feature-stack', 'letter'] },
  { slug: 'portfolio', name: 'a portfolio: architect, photographer, designer, studio, artist', job: 'hire', material: 'photo',
    words: ['portfolio', 'architect', 'architecture', 'photographer', 'photography', 'designer', 'illustrator', 'artist', 'design studio', 'architecture studio', 'creative studio', 'interior', 'interiors', 'animator', 'showreel', 'freelancer', { w: 'studio', weight: 0.5 }],
    shapes: ['portfolio-grid', 'index-first', 'photographic', 'split-studio', 'marquee-hero', 'feature-stack'] },
  { slug: 'services', name: 'professional services: law, finance, consulting, agency', job: 'contact', material: 'words',
    words: ['law', 'lawyer', 'lawyers', 'legal', 'advocate', 'attorney', 'finance', 'accountant', 'accounting', 'chartered accountant', 'consulting', 'consultant', 'consultancy', 'agency', 'insurance', 'tax', 'advisory', 'firm', 'recruitment', 'b2b'],
    shapes: ['conversational-faq', 'long-document', 'split-studio', 'narrative-workflow', 'index-first', 'quote-led', 'stat-led', 'letter'] },
  { slug: 'appointments', name: 'appointments: clinic, therapist, salon, studio classes', job: 'book', material: 'words',
    words: ['clinic', 'doctor', 'dentist', 'dental', 'therapist', 'therapy', 'counsellor', 'counselling', 'psychologist', 'physio', 'physiotherapy', 'salon', 'spa', 'beauty', 'wellness', 'nutritionist', 'dermatologist', 'vet', 'veterinary', 'hospital', 'skin clinic'],
    shapes: ['conversational-faq', 'split-studio', 'narrative-workflow', 'letter', 'long-document', 'photographic', 'quote-led'] },
  { slug: 'trades', name: 'a trade or home service: plumber, electrician, AC repair, movers, pest control', job: 'contact', material: 'words',
    words: ['plumber', 'plumbing', 'electrician', 'electrical', 'ac repair', 'ac service', 'carpenter', 'painter', 'painting contractor', 'movers', 'packers', 'pest control', 'home services', 'handyman', 'repair', 'repairs', 'appliance repair', 'cleaning', 'deep cleaning', 'locksmith', 'roofer', 'roofing', 'mechanic', 'waterproofing', 'contractor'],
    shapes: ['conversational-faq', 'narrative-workflow', 'split-studio', 'letter', 'map-diagram'],
    closes: { contact: [{ text: 'the phone number again, the area served and the hours' }] },
    actions: { contact: ['the phone number is the action: a tap-to-call link set large on the first screen and in the header, a three-field callback form second; on phones one bottom bar with Call', 'the phone number to tap and the area served on the first screen, the trust details (licence number, rating link) right beside it; on phones one bottom bar with Call'] } },
  { slug: 'coaching', name: 'a coaching institute, tuition or exam classes', job: 'contact', material: 'words',
    words: ['coaching', 'coaching institute', 'coaching centre', 'coaching center', 'tuition', 'tuitions', 'tutor', 'tutors', 'tutoring', 'jee', 'neet', 'upsc', 'ias', 'ssc', 'cbse', 'icse', 'olympiad', 'board exams', 'entrance exam', 'competitive exams', 'test prep', 'exam', 'exams'],
    shapes: ['index-first', 'conversational-faq', 'catalogue', 'narrative-workflow', 'stat-led', 'quote-led', 'letter'],
    closes: { contact: [{ text: 'the enquiry form, the phone, the address with a map link and the office hours' }] },
    actions: { contact: ['"Enquire" in the header and a short enquiry form (course, name, phone) or the number to tap on the first screen, and again beside each course', 'the number to tap on the first screen; an "Enquire" link beside every batch in the course table'] } },
  { slug: 'real-estate', name: 'real estate: an agent or a project', job: 'contact', material: 'photo',
    words: ['real estate', 'realtor', 'estate agent', 'property', 'properties', 'property dealer', 'builder', 'builders', 'real estate developer', 'flats', 'apartments', 'plots', 'bhk', 'for sale', 'for rent', 'housing project', 'residential project', 'commercial property', 'broker'],
    shapes: ['photographic', 'catalogue', 'split-studio', 'map-diagram', 'feature-stack', 'index-first'],
    closes: { contact: [{ text: 'the site office address with a map link, the phone and the enquiry' }] },
    actions: { contact: ['"Book a site visit" in the header and beside every listing, the phone to tap on the first screen', '"Enquire" beside every listing and a short form (name, phone, which home) after the location, the phone in the header'] } },
  { slug: 'product', name: 'a product: SaaS, web app, developer tool', job: 'try', material: 'product',
    words: ['saas', 'software', 'platform', 'startup', 'api', 'sdk', 'developer', 'developers', 'devtool', 'tool', 'dashboard', 'cli', 'library', 'framework', 'open source', 'infrastructure', 'fintech', 'web app', 'extension', 'plugin'],
    shapes: ['workbench', 'feature-stack', 'split-studio', 'narrative-workflow', 'marquee-hero', 'conversational-faq', 'long-document', 'stat-led', 'map-diagram', 'quote-led'] },
  { slug: 'app', name: 'an app or a game to download', job: 'try', material: 'product',
    words: ['app', 'mobile app', 'ios', 'android', 'game', 'indie game', 'video game', 'desktop app'],
    shapes: ['marquee-hero', 'feature-stack', 'workbench', 'photographic', 'split-studio', 'conversational-faq'] },
  { slug: 'event', name: 'an event, conference, festival or workshop', job: 'attend', material: 'photo',
    words: ['event', 'events', 'conference', 'festival', 'workshop', 'meetup', 'summit', 'hackathon', 'race', 'marathon', 'fest', 'mela', 'expo'],
    shapes: ['marquee-hero', 'index-first', 'photographic', 'manifesto', 'conversational-faq', 'map-diagram'] },
  { slug: 'venue', name: 'a venue, gallery, museum or place to visit', job: 'visit', material: 'photo',
    words: ['venue', 'gallery', 'art gallery', 'museum', 'theatre', 'theater', 'cinema', 'library', 'park', 'zoo', 'temple', 'heritage', 'coworking', 'co-working', 'bookshop', 'bookstore'],
    shapes: ['photographic', 'index-first', 'marquee-hero', 'map-diagram', 'long-document', 'catalogue'] },
  { slug: 'writer', name: 'a writer, journalist, newsletter or publication', job: 'read', material: 'words',
    words: ['writer', 'author', 'journalist', 'newsletter', 'blog', 'essays', 'publication', 'magazine', 'journal', 'researcher', 'research', 'poet', 'columnist', 'substack', 'zine'],
    shapes: ['index-first', 'long-document', 'letter', 'marquee-hero', 'manifesto', 'ecosystem-index'] },
  { slug: 'creator', name: 'a creator: streamer, YouTuber, gamer, podcaster, video editor', job: 'watch', material: 'photo',
    words: ['creator', 'streamer', 'streaming', 'youtuber', 'youtube', 'twitch', 'gamer', 'gaming', 'podcast', 'podcaster', 'video editor', 'vlogger', 'vlog', 'influencer', 'channel', 'esports', 'shorts', 'reels'],
    shapes: ['ecosystem-index', 'portfolio-grid', 'marquee-hero', 'photographic', 'index-first', 'split-studio'] },
  { slug: 'music', name: 'a band, musician or film', job: 'watch', material: 'photo',
    words: ['band', 'musician', 'singer', 'music', 'album', 'dj', 'composer', 'rapper', 'orchestra', 'choir', 'film', 'documentary', 'short film', 'record label'],
    shapes: ['photographic', 'marquee-hero', 'index-first', 'letter', 'quote-led', 'catalogue'] },
  { slug: 'club', name: 'a club, community, gym or class', job: 'book', material: 'photo',
    words: ['club', 'community', 'membership', 'gym', 'fitness', 'yoga', 'yoga studio', 'dance', 'dance studio', 'pilates', 'martial arts', 'running club', 'society', 'classes', 'academy', 'cricket', 'football', 'swimming'],
    shapes: ['photographic', 'narrative-workflow', 'index-first', 'conversational-faq', 'split-studio', 'letter'] },
  { slug: 'nonprofit', name: 'a nonprofit, school, community or public project', job: 'contact', material: 'words',
    words: ['nonprofit', 'non-profit', 'ngo', 'charity', 'foundation', 'trust', 'school', 'college', 'university', 'public project', 'campaign', 'cause', 'volunteers', 'donation'],
    shapes: ['manifesto', 'stat-led', 'photographic', 'long-document', 'narrative-workflow', 'quote-led', 'map-diagram', 'letter'],
    actions: { contact: ['how to help (donate, volunteer, come along) as two or three clear options, in the header and right after the work', 'one "How to help" link in the header, and the options set out plainly after the outcomes'] } },
  { slug: 'personal', name: 'a personal site or CV', job: 'contact', material: 'words',
    words: ['personal', 'cv', 'resume', 'résumé', 'about me', 'personal site', 'student', 'myself'],
    shapes: ['letter', 'index-first', 'long-document', 'marquee-hero', 'split-studio', 'conversational-faq'] },
  { slug: 'foundry', name: 'a type foundry or typeface', job: 'buy', material: 'words',
    words: ['type foundry', 'foundry', 'typeface', 'typefaces', 'font', 'fonts', 'type designer'],
    shapes: ['type-specimen', 'catalogue', 'index-first', 'long-document'] },
  { slug: 'design-system', name: 'a design system or component library', job: 'try', material: 'product',
    words: ['design system', 'component library', 'ui kit', 'components', 'pattern library', 'style guide'],
    shapes: ['component-playground', 'index-first', 'workbench', 'long-document'] },
  { slug: 'platform', name: 'a marketplace, directory or content platform', job: 'try', material: 'product',
    words: ['marketplace', 'directory', 'asset store', 'templates', 'listings', 'job board', 'community platform'],
    shapes: ['ecosystem-index', 'catalogue', 'index-first', 'workbench', 'split-studio'] },
];

// A look's usual material and the navs and footers that suit its character (looks.md).
const LOOK_HINTS = {
  ivory: { material: 'photo', navs: ['three-part', 'masthead', 'minimal'], footers: ['mast', 'facts', 'statement'] },
  ledger: { material: 'words', navs: ['edge', 'masthead'], footers: ['facts', 'colophon', 'sitemap'] },
  gallery: { material: 'photo', navs: ['side-rail', 'edge', 'minimal'], footers: ['colophon', 'statement'] },
  clay: { material: 'photo', navs: ['masthead', 'info-strip', 'edge'], footers: ['facts'] },
  monograph: { material: 'words', navs: ['masthead', 'edge', 'search-led'], footers: ['colophon', 'subscribe', 'sign-off'] },
  graphite: { material: 'product', navs: ['edge', 'search-led'], footers: ['sitemap', 'statement'] },
  meridian: { material: 'product', navs: ['edge', 'search-led'], footers: ['statement', 'sitemap', 'mast'] },
  saffron: { material: 'photo', navs: ['masthead', 'info-strip', 'edge'], footers: ['facts', 'mast'] },
  field: { material: 'photo', navs: ['edge', 'info-strip'], footers: ['facts', 'statement'] },
  linen: { material: 'photo', navs: ['edge', 'three-part', 'minimal'], footers: ['facts', 'statement'] },
  signal: { material: 'words', navs: ['slab', 'edge', 'info-strip'], footers: ['mast', 'statement'] },
  reel: { material: 'photo', navs: ['slab', 'edge'], footers: ['mast', 'statement'] },
  night: { material: 'photo', navs: ['three-part', 'minimal', 'masthead'], footers: ['mast', 'facts', 'statement'] },
  newsprint: { material: 'words', navs: ['masthead', 'search-led', 'edge'], footers: ['sitemap', 'colophon', 'subscribe'] },
  almanac: { material: 'words', navs: ['search-led', 'edge', 'masthead'], footers: ['sitemap', 'colophon'] },
  wayfind: { material: 'words', navs: ['search-led', 'info-strip', 'edge'], footers: ['facts', 'sitemap'] },
  sport: { material: 'words', navs: ['info-strip', 'edge', 'slab'], footers: ['facts', 'statement'] },
};

// Every other look takes the hints of its family (looks.json "family").
export const FAMILY_HINTS = {
  editorial: { material: 'words', navs: ['masthead', 'edge', 'search-led'], footers: ['colophon', 'subscribe', 'mast'] },
  trust: { material: 'words', navs: ['edge', 'masthead'], footers: ['facts', 'sitemap', 'colophon'] },
  work: { material: 'photo', navs: ['side-rail', 'edge', 'minimal'], footers: ['colophon', 'mast', 'statement'] },
  warm: { material: 'photo', navs: ['masthead', 'info-strip', 'edge'], footers: ['facts', 'statement'] },
  technical: { material: 'product', navs: ['edge', 'search-led'], footers: ['sitemap', 'statement'] },
  product: { material: 'product', navs: ['edge', 'search-led'], footers: ['statement', 'sitemap'] },
  indian: { material: 'photo', navs: ['masthead', 'info-strip', 'edge'], footers: ['facts', 'mast'] },
  calm: { material: 'photo', navs: ['edge', 'minimal', 'three-part'], footers: ['facts', 'statement'] },
  bold: { material: 'words', navs: ['slab', 'edge', 'info-strip'], footers: ['mast', 'statement'] },
  dark: { material: 'photo', navs: ['three-part', 'minimal', 'edge'], footers: ['mast', 'facts', 'statement'] },
  playful: { material: 'photo', navs: ['edge', 'slab', 'minimal'], footers: ['mast', 'statement'] },
};
export const lookHints = (look) => (look ? LOOK_HINTS[look.slug] || FAMILY_HINTS[look.family] || {} : {});

const stem = (w) => (w.endsWith('ies') && w.length > 4 ? w.slice(0, -3) + 'y' : w.endsWith('es') && w.length > 5 && !w.endsWith('ses') ? w.slice(0, -2) : w.endsWith('s') && !w.endsWith('ss') && w.length > 3 ? w.slice(0, -1) : w);
const tokens = (s) => String(s).toLowerCase().replace(/[^a-z0-9&éè\s-]/g, ' ').split(/\s+/).filter(Boolean);

// "a family bakery in Pune" -> the restaurant kind. A phrase counts double; ties go to the earlier kind.
export function resolveKind(text) {
  if (!text) return null;
  const raw = String(text).toLowerCase().trim();
  const exact = KINDS.find((k) => k.slug === raw);
  if (exact) return exact;
  const toks = tokens(raw);
  const padded = ` ${toks.join(' ')} `;
  let best = null; let bestScore = 0;
  for (const k of KINDS) {
    let score = 0;
    for (const entry of k.words) {
      const w = typeof entry === 'string' ? entry : entry.w;
      const weight = typeof entry === 'string' ? 1 : entry.weight;
      if (w.includes(' ')) { if (padded.includes(` ${w} `)) score += 2 * weight; }
      else if (toks.some((t) => t === w || stem(t) === stem(w))) score += weight;
    }
    if (score > bestScore) { best = k; bestScore = score; }
  }
  return best;
}

export function resolveJob(text) {
  if (!text) return null;
  const j = String(text).toLowerCase().trim();
  if (JOBS[j]) return j;
  for (const [job, alts] of Object.entries(JOB_WORDS)) if (alts.includes(j)) return job;
  return undefined;
}

// A small seeded generator (mulberry32 over a hash of the seed), so --seed repeats a deal exactly.
function generator(seed) {
  let a = createHash('sha256').update(`designkaro-deal:${seed}`).digest().readUInt32LE(0);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function pick(rand, items, weight = () => 1) {
  const pool = items.map((it) => [it, weight(it)]).filter(([, w]) => w > 0);
  const total = pool.reduce((s, [, w]) => s + w, 0);
  let r = rand() * total;
  for (const [it, w] of pool) { r -= w; if (r < 0) return it; }
  return pool[pool.length - 1][0];
}
// Leave out what recent sites used, unless nothing else is left.
function away(list, used) {
  const fresh = list.filter((x) => !used.includes(x));
  return fresh.length ? { list: fresh, avoided: list.filter((x) => used.includes(x)) } : { list, avoided: [] };
}

const heroValid = (key, { material, job, shape }) => {
  const [posture] = key.split(':');
  const h = HEROES[posture];
  if (h.material && h.material !== material) return false;
  if (h.jobs && !h.jobs.includes(job)) return false;
  if (h.shapes && !h.shapes.includes(shape.slug)) return false;
  return true;
};
const compValid = (key, material, shape) => {
  const comp = COMPOSITIONS[key];
  if (comp.material && !comp.material.includes(material)) return false;
  if (comp.special && !shape.needs.includes(key)) return false;
  return true;
};
export const shapeFile = (slug) => `references/shapes/${slug}.md`;
function usage(msg) { const e = new Error(msg); e.usage = true; return e; }

// The deal itself: pure, given the same options and the same recent list it returns the same hand.
// opts: { kind, material, job, look, seed, recent: [history entries, newest first] }
export function dealHand(opts = {}) {
  const notes = [];
  const seed = String(opts.seed ?? randomInt(1, 1000000));
  const rand = generator(seed);
  const recent = Array.isArray(opts.recent) ? opts.recent.filter((e) => e && typeof e === 'object') : [];

  const kind = opts.kind ? resolveKind(opts.kind) : null;
  if (opts.kind && !kind) notes.push(`"${opts.kind}" did not match a kind of site in pages.md, so the deal is general.`);

  let look = null;
  if (opts.look) {
    look = findLook(loadLooks(), opts.look);
    if (!look) throw usage(`no look called "${opts.look}". Try: dk looks list`);
  }
  const hints = lookHints(look);

  let job = null;
  if (opts.job) {
    job = resolveJob(opts.job);
    if (!job) throw usage(`--job is one of: ${Object.keys(JOBS).join(', ')}`);
  } else if (kind) { job = kind.job; notes.push(`Assumed job: ${job}, the usual for ${kind.name} (pass --job if visitors come for something else).`); }

  let material = opts.material ? String(opts.material).toLowerCase().trim() : null;
  if (material && !MATERIALS[material]) throw usage('--material is photo, product or words');
  if (!material) {
    material = kind?.material || hints.material || 'words';
    notes.push(`Assumed material: ${material}, ${kind ? `the usual for ${kind.name}` : hints.material ? `the usual for the ${look.slug} look` : 'the safe guess'} (pass --material photo, product or words to match what the site really has).`);
  }

  const used = (key, n) => recent.slice(0, n).map((e) => e[key]).filter(Boolean);
  const steppedAway = [];

  // 1. The shape: fits the material, the kind's list and the job; special shapes only when the kind lists them.
  const fitsMaterial = SHAPES.filter((s) => s.materials.includes(material) && !(job && s.notFor.includes(job)) && !(look && s.notMotion === look.motion));
  let shapes = kind ? fitsMaterial.filter((s) => kind.shapes.includes(s.slug)) : [];
  if (!shapes.length) {
    if (kind) notes.push(`None of the usual shapes for ${kind.name} work with ${MATERIALS[material]}, so the deal uses the general ones.`);
    shapes = fitsMaterial.filter((s) => !s.special);
  }
  const shapeAway = away(shapes, used('shape', 3).map(findShape).filter(Boolean));
  if (shapeAway.avoided.length) steppedAway.push(`shape ${shapeAway.avoided.map((s) => s.name).join(', ')}`);
  const shape = pick(rand, shapeAway.list, (s) => {
    const rank = kind ? kind.shapes.indexOf(s.slug) : -1;
    const kindW = rank >= 0 ? Math.max(1.5, 4 - rank * 0.5) : 1;
    const jobW = !job ? 1 : s.jobs.includes(job) ? 1.5 : 0.4;
    return kindW * jobW;
  });

  // 2. The hero posture (and the picture's form).
  const ctx = { material, job, shape };
  const heroes = shape.heroes.filter((h) => heroValid(h, ctx));
  const heroAway = away(heroes, used('hero', 2));
  if (heroAway.avoided.length) steppedAway.push(`hero ${heroAway.avoided.map(heroLabel).join(', ')}`);
  const heroKey = pick(rand, heroAway.list, (h) => (job && JOBS[job].heroes.includes(h.split(':')[0]) ? 3 : 1));

  // 3. Navigation and footer.
  const navs = shape.navs.filter((n) => (!NAVS[n].jobs || NAVS[n].jobs.includes(job)) && (!NAVS[n].kinds || !kind || NAVS[n].kinds.includes(kind.slug)));
  const navAway = away(navs, used('nav', 3));
  if (navAway.avoided.length) steppedAway.push(`nav ${navAway.avoided.map((n) => NAVS[n].name).join(', ')}`);
  // Slab is loud: common only with a poster look that names it (Signal, Reel).
  const nav = pick(rand, navAway.list, (n) => (hints.navs?.includes(n) ? 2.5 : n === 'slab' ? 0.3 : 1) * (n === 'info-strip' ? 1.5 : 1));

  const footers = shape.footers.filter((f) => (!FOOTERS[f].jobs || FOOTERS[f].jobs.includes(job)) && (!FOOTERS[f].shapes || FOOTERS[f].shapes.includes(shape.slug)));
  const footerAway = away(footers, used('footer', 3));
  if (footerAway.avoided.length) steppedAway.push(`footer ${footerAway.avoided.map((f) => FOOTERS[f].name).join(', ')}`);
  const placeJob = ['book', 'visit', 'attend'].includes(job);
  const footer = pick(rand, footerAway.list, (f) => (hints.footers?.includes(f) ? 2 : 1) * (f === 'facts' && placeJob ? 3 : 1) * (f === 'sign-off' ? 2 : 1));

  // 4. The first section after the hero.
  const openers = shape.openers.filter((o) => compValid(o, material, shape));
  const openerAway = away(openers, used('first', 1));
  if (openerAway.avoided.length) steppedAway.push(`first section ${openerAway.avoided.map((o) => COMPOSITIONS[o].name).join(', ')}`);
  const first = pick(rand, openerAway.list, (o) => (job && JOBS[job].openers.includes(o) ? 3 : 1));

  // 5. Where the action sits, and how the page ends.
  let action; let close;
  if (job) {
    const where = kind?.actions?.[job] || JOBS[job].where;
    action = { where: pick(rand, where), why: JOBS[job].why };
    close = pick(rand, kind?.closes?.[job] || JOBS[job].close);
  } else {
    action = { where: 'the one main action in the header and once after the main section', why: 'no --job given; name the visitor\'s job (--job) to place it better' };
    close = { text: 'the page\'s one action again, or the practical facts (pages.md § How pages end)' };
  }
  if (shape.action) action.note = shape.action;

  // 6. Two compositions to leave out: never what the shape is built on, the first section or the close.
  const outs = Object.keys(LEAVE_OUT).filter((k) => !shape.needs.includes(k) && k !== first && k !== close.uses);
  const leaveOut = [];
  while (leaveOut.length < 2 && leaveOut.length < outs.length) leaveOut.push(pick(rand, outs.filter((o) => !leaveOut.includes(o))));

  const [posture, form] = heroKey.split(':');
  const H = HEROES[posture];
  const heroLine = form ? H.forms[form] : posture === 'counter' ? H.byJob[job] : H.line;
  return {
    seed,
    kind: kind ? { slug: kind.slug, name: kind.name } : null,
    material, job, look: look ? look.slug : null,
    shape: { slug: shape.slug, name: shape.name, line: shape.line, why: shape.why + (kind?.shapes.includes(shape.slug) ? '; pages.md lists it for this kind of site' : ''), file: shapeFile(shape.slug), ...(shape.requires ? { needs: shape.requires } : {}) },
    hero: { key: heroKey, posture, form: form || null, name: H.name + (form ? `, ${form === 'full' ? 'full-bleed' : form}` : ''), line: heroLine, why: H.why + (job === 'attend' && posture !== 'date' ? '; whatever the posture, the date and the place are the headline' : '') },
    nav: { slug: nav, ...NAVS[nav], jobs: undefined, kinds: undefined },
    footer: { slug: footer, ...FOOTERS[footer], jobs: undefined, shapes: undefined },
    first: { slug: first, name: COMPOSITIONS[first].name, line: COMPOSITIONS[first].line, why: COMPOSITIONS[first].first },
    action,
    close: close.text,
    leaveOut: leaveOut.map((k) => ({ slug: k, name: COMPOSITIONS[k].name, why: LEAVE_OUT[k] })),
    firstScreen: FIRST_SCREEN,
    steppedAway,
    notes,
  };
}
// layout.md § 3: true of every hero, whatever the shape.
export const FIRST_SCREEN = 'the h1 names what the business is and where (or for whom); one hard fact the visitor came for (today\'s hours, a starting price, the date and city); the action in its working form where it has one (date and party size, add to cart, the number to tap), not a link to it';
function heroLabel(key) { const [p, f] = key.split(':'); return HEROES[p].name + (f ? ` ${f === 'full' ? 'full-bleed' : f}` : ''); }

// History of deals on this computer, newest first, one entry per project folder, at most 50.
const historyFile = () => join(process.env.DESIGNKARO_HOME || join(homedir(), '.designkaro'), 'deals.json');
export function readDeals() {
  try { const h = JSON.parse(readFileSync(historyFile(), 'utf8')); return Array.isArray(h) ? h.filter((e) => e && typeof e === 'object') : []; } catch { return []; }
}
export function rememberDeal(hand, project) {
  try {
    const file = historyFile();
    mkdirSync(join(file, '..'), { recursive: true });
    const entry = { date: new Date().toISOString(), project, seed: hand.seed, kind: hand.kind?.slug ?? null, material: hand.material, job: hand.job, look: hand.look, shape: hand.shape.slug, hero: hand.hero.key, nav: hand.nav.slug, footer: hand.footer.slug, first: hand.first.slug };
    const h = [entry, ...readDeals().filter((e) => e.project !== project)];
    writeFileSync(file, JSON.stringify(h.slice(0, 50), null, 1));
  } catch { /* the history is a convenience; never fail a deal over it */ }
}

const USAGE = `dk deal [--kind "<kind of site>"] [--material photo|product|words] [--job <job>] [--look <slug>] [--seed <n>] [--json] [--no-history]

Deals one page plan for a new site: a shape (references/shapes/), a hero posture, a navigation, a
footer, the first section after the hero, where the main action sits, and two compositions to leave
out this time. Every pick fits the material, and it steps away from what recent sites here were dealt.

  --kind        what the site is, in a few words: "bakery", "law firm", "architect", "streamer"
  --material    the strongest real material: photo (good photographs), product (real screens), words
  --job         what a visitor comes to do: book, buy, visit, subscribe, hire, try, attend, read, watch, contact
  --look        the look you chose (dk looks), so the navigation and footer suit it
  --seed        repeat a deal exactly (every deal prints its seed)
  --json        print the deal as JSON
  --no-history  neither read nor write the history (~/.designkaro/deals.json, or DESIGNKARO_HOME)

Example: dk deal --kind "family bakery" --material photo --job visit --look clay`;

function print(h) {
  const label = (s) => c.bold(s.padEnd(12));
  const more = (s) => console.log(' '.repeat(13) + s);
  console.log(`${c.bold('DesignKaro deal')} · seed ${h.seed} ${c.dim(`(--seed ${h.seed} repeats it)`)}`);
  console.log(c.dim(`for ${h.kind ? h.kind.name : 'a site of any kind'} · material: ${MATERIALS[h.material]} · job: ${h.job || 'not given'}${h.look ? ` · look: ${h.look}` : ''}`) + '\n');
  console.log(`${label('shape')} ${c.cyan(h.shape.name)}: ${h.shape.line}`);
  more(c.dim(`why: ${h.shape.why}`));
  if (h.shape.needs) more(c.yellow(`needs: ${h.shape.needs}; without it, deal again with another --seed`));
  more(c.dim(`read: ${h.shape.file}`));
  console.log(`${label('hero')} ${h.hero.name}: ${h.hero.line}`);
  more(c.dim(`why: ${h.hero.why}`));
  console.log(`${label('nav')} ${h.nav.name}: ${h.nav.line}`);
  more(c.dim(`why: ${h.nav.why}`));
  if (h.nav.needs) more(c.yellow(`needs: ${h.nav.needs}`));
  console.log(`${label('footer')} ${h.footer.name}: ${h.footer.line}`);
  more(c.dim(`why: ${h.footer.why}`));
  if (h.footer.needs) more(c.yellow(`needs: ${h.footer.needs}`));
  console.log(`${label('first')} ${h.first.name} (the first section after the hero): ${h.first.line}`);
  more(c.dim(`why: ${h.first.why}`));
  console.log(`${label('action')} ${h.action.where}`);
  more(c.dim(`why: ${h.action.why}`));
  if (h.action.note) more(c.dim(`note: ${h.action.note}`));
  console.log(`${label('ends with')} ${h.close}`);
  console.log(`${label('first screen')} ${h.firstScreen}`);
  h.leaveOut.forEach((o, i) => console.log(`${i ? ' '.repeat(13) : label('leave out') + ' '}${o.name} section: ${c.dim(o.why)}`));
  console.log('');
  if (h.steppedAway.length) console.log(c.dim(`Stepped away from your recent sites: ${h.steppedAway.join(' · ')}.`));
  for (const n of h.notes) console.log(c.dim(n));
  console.log(c.dim('Take the deal unless the real material refuses a pick; name any swap in the plan. Hero, nav and footer forms: references/layout.md.'));
}

export async function run(argv) {
  const args = parseArgs(argv, ['help', 'json', 'no-history']);
  if (args.help || args._[0] === 'help') { console.log(USAGE); return 0; }
  for (const k of ['kind', 'material', 'job', 'look', 'seed']) if (args[k] === true) return fail(`--${k} needs a value. dk deal --help shows the options.`);
  const noHistory = !!args['no-history'];
  const project = process.cwd();
  let hand;
  try {
    hand = dealHand({ kind: args.kind || args._.join(' ') || null, material: args.material, job: args.job, look: args.look, seed: args.seed, recent: noHistory ? [] : readDeals() });
  } catch (e) {
    if (e.usage) return fail(e.message);
    throw e;
  }
  if (!noHistory) rememberDeal(hand, project);
  if (args.json) console.log(JSON.stringify(hand, null, 1));
  else print(hand);
  return 0;
}
