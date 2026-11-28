// C · Content and copy
import { classesOf } from '../context.mjs';
import { textBlocks, textOf, closest, walkEls, childEls } from '../html.mjs';

export const group = 'C';

const APOS = "['’]";
const PHRASES = [
  /\bunlock(s|ed|ing)?\b/, /\belevat(e|es|ed|ing)\b/, /\bseamless(ly)?\b/, /\brevolutioni[sz](e|es|ed|ing)\b/,
  /\bsupercharg(e|es|ed|ing)\b/, /\bempower(s|ed|ing|ment)?\b/, /\bunleash(es|ed|ing)?\b/, /\bgame[- ]chang(er|ers|ing)\b/,
  /\bcutting[- ]edge\b/, /\bnext[- ]gen(eration)?\b/, /\bstate[- ]of[- ]the[- ]art\b/, /\bworld[- ]class\b/,
  /\bbest[- ]in[- ]class\b/, /\beffortless(ly)?\b/, /\bstreamlin(e|es|ed|ing)\b/, /\bleverag(e|es|ed|ing)\b/,
  /\bsynerg(y|ies|istic)\b/, new RegExp(`\\bin today${APOS}s fast[- ]paced\\b`), /\btake your [\w\s]{1,30}? to the next level\b/,
  /\bwelcome to the future\b/, /\btransform your\b/, /\blook no further\b/, new RegExp(`\\bwhether you${APOS}re an?\\b`),
  /\bbuilt for the future\b/, /\byour all[- ]in[- ]one\b/, /\bredefin(e|es|ed|ing)\b/,
  /\bdelv(e|es|ed|ing)\b/, /\btapestr(y|ies)\b/, /\btestament to\b/, /\brealms?\b/, /\bbeacons?\b/, /\bmeticulous(ly)?\b/,
  /\bbespoke\b/, /\brobust\b/, /\bpowerful\b/, /\bunparalleled\b/, /\bindustry[- ]leading\b/, /\bmission[- ]critical\b/,
  /\bfuture[- ]proof(ed)?\b/, /\bbuilt for the modern\b/, new RegExp(`\\bin today${APOS}s (digital |modern )?(landscape|world|age)\\b`),
];
const PHRASE_RE = new RegExp(PHRASES.map((r) => `(?:${r.source})`).join('|'), 'gi');

const EMOJI = /(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}️)/u;
const EMOJI_G = /(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}️)/gu;

// Number claims. Each needs a shape that years, prices, phone numbers, dates and versions never have.
const CLAIM_NOUN = '(?:users|customers|clients|teams|companies|businesses|brands|downloads|installs|reviews|members|developers|creators|students|subscribers|people|stores|sellers|partners|readers|patients|families|projects|websites|sites|apps|countries|cities|happy|satisfied|active|monthly|daily)';
const CLAIMS = [
  /(?<![\d$€£₹.,])\d{1,3}(?:,\d{3})+\+/g,                                         // 10,000+
  /(?<![\d$€£₹.,])\d+(?:\.\d+)?\s?[kKmMbB]\+/g,                                     // 2M+, 10k+
  new RegExp(`(?<![\\d$€£₹.,])\\d+(?:\\.\\d+)?\\s?[kKmMbB]\\s+${CLAIM_NOUN}\\b`, 'g'),  // 2M users
  new RegExp(`(?<![\\d$€£₹.,-])\\d{3,}\\+\\s*${CLAIM_NOUN}\\b`, 'g'),                 // 500+ customers
  new RegExp(`(?<![\\d.,])\\d+(?:\\.\\d+)?\\s?(?:million|billion|thousand|lakh|crore)\\+?\\s+${CLAIM_NOUN}\\b`, 'gi'),
  /(?<![\d.])9\d\.\d+\s?%/g,                                                          // 99.9%
  /(?<![\d.])\d{1,3}(?:\.\d+)?\s?%\s+(?:faster|more|less|fewer|cheaper|better|uptime|satisfaction|accuracy|growth|increase|retention|conversion|savings|of (?:our )?(?:customers|users|clients|teams))\b/gi,
  /(?<![\w.#-])\d+(?:\.\d+)?x\s+(?:faster|more|better|cheaper|growth|roi|return|productivity|quicker|the)\b/gi, // 5x faster
  /(?<![\w#&-])#1(?![\d\w])(?=\s+(?:rated|choice|ranked|in|app|platform|tool|best|most|for|selling)\b|\s*$)/gi, // #1 rated
  /[$€£₹]\s?\d+(?:\.\d+)?\s?(?:B|M|K|bn|mn|billion|million|Cr|crore)\+?(?![\w])/g,     // $1B, $10M+
  /(?<![\d.,$€£₹])\d[\d,]*\+\s+(?!only\b|and\b|or\b|to\b)\p{L}[\p{L}'’-]*/gu,             // 50+ cities, 300+ cafés
  /(?<![\d.])[1-5](?:\.\d{1,2})?\s?[★⭐]/gu,                                          // 4.9★
  /(?<![\d.\/])[1-5]\.\d{1,2}\s?\/\s?5(?![\d.])/g,                                    // 4.9/5
  /(?<![\d.])[1-5](?:\.\d{1,2})?\s?(?:out of 5|stars?)\b/gi,                           // 4.9 stars, 5 out of 5
  /\brated\s+[1-5](?:\.\d{1,2})?\b/gi,                                                 // rated 4.9
  /\b(?:join(?:ed by)?|trusted by|used by|loved by|chosen by|relied on by)\s+(?:over\s+|more than\s+)?(?:thousands|millions|hundreds|countless)\b/gi,
  /\b(?:thousands|millions|hundreds) of (?:happy|satisfied|loyal|delighted)\b/gi,
  /\bloved by\b/gi,
];
// A block that is only a statistic: "50+", "4.9★", "98%", "3x", "12k"
const BARE_STAT = /^\s*[$€£₹]?\d[\d,.]*\s?(?:[kKmMbB]\+?|\+|%|x|[★⭐])\s*$/u;
// Popularity badges, as the whole text of a small element
const BADGE = /^(most popular|best ?-?sell(?:er|ing)|best value|top[- ]rated|fan favou?rite|customer favou?rite|staff pick|#1( choice| pick)?|no\.? ?1)$/i;

const GENERIC_CTA = /^(get started( now| today)?|learn more|sign up now|sign up today|click here|discover more|explore now|explore more|start now)$/i;

// The element's own text (not its children's)
const ownText = (el) => (el.children || []).filter((c) => c.type === 'text').map((c) => c.text).join(' ');

function lineAt(f, block, idx) {
  const off = block.map[Math.min(idx, block.map.length - 1)];
  return f.lineOf(off ?? block.el.start);
}

const isHeading = (el) => /^h[1-6]$/.test(el.tag) || el.attrs.role === 'heading';
const isButtonish = (el) => el.tag === 'button' || el.attrs.role === 'button'
  || (el.tag === 'a' && classesOf(el).some((c) => /(^|-)(btn|button|cta)(-|$)/.test(c)));

export function check(site, add) {
  fakeSend(site, add);
  const siteNames = new Set();
  for (const f of site.docs) {
    for (const el of f.doc.elements) {
      if (el.tag === 'title') for (const w of textOf(el).split(/\W+/)) siteNames.add(w.toLowerCase());
      if (el.tag === 'meta' && /og:site_name|application-name/.test(el.attrs.property || el.attrs.name || '')) for (const w of (el.attrs.content || '').split(/\W+/)) siteNames.add(w.toLowerCase());
    }
  }

  for (const f of site.docs) {
    const blocks = textBlocks(f.doc);
    const inCtx = (b, pred) => !!closest(b.el, pred);

    // C1 · AI phrasing
    for (const b of blocks) {
      const found = [];
      let first = -1;
      for (const m of b.text.matchAll(PHRASE_RE)) { found.push(m[0].replace(/\s+/g, ' ')); if (first < 0) first = m.index; }
      if (found.length) add({ id: 'C1', level: 'WARN', file: f, line: lineAt(f, b, first), message: `AI phrasing: ${[...new Set(found.map((x) => `"${x.toLowerCase()}"`))].slice(0, 4).join(', ')}`, fix: 'say the plain, specific thing: what it does, for whom, with one real detail' });
    }

    // C2 · placeholder or invented proof
    const C2 = [
      [/\blorem ipsum\b|\bdolor sit amet\b/i, 'lorem ipsum'],
      [/\b(John|Jane) Doe\b|\bJane Smith\b/, null],
      [/\b(Acme|ACME|Globex|Initech|TechCorp|SaaS ?Co|Northwind|Contoso|Brightloop)\b/, null],
      [/^(©\s*(\d{4}\s*)?)?(Your Company( Name)?|Company Name|Your Logo|Your Brand)(,? Inc\.?)?\.?(\s*All rights reserved\.?)?$/i, null],
      [/\b[\w.+-]+@example\.(com|org|net)\b/i, null],
      [/[★⭐]{5}|★{4}☆/, 'five stars with no source'],
    ];
    for (const b of blocks) {
      const t = b.text.trim();
      for (const [re, label] of C2) {
        const m = re.exec(re.source.startsWith('^') ? t : b.text);
        if (!m) continue;
        if (/Acme|Globex|Initech|TechCorp|SaaS|Northwind|Contoso|Brightloop/i.test(m[0]) && m[0].toLowerCase().split(/\s+/).every((w) => siteNames.has(w))) continue;
        if (label === 'five stars with no source') {
          const box = b.el.parent || b.el;
          if ([...walkEls(box)].some((e) => e.tag === 'a' || e.tag === 'cite' || e.attrs['data-source'] !== undefined) || /google|trustpilot|g2|yelp|capterra|app store|play store|source/i.test(textOf(box))) continue;
        }
        const idx = re.source.startsWith('^') ? b.text.indexOf(t) : m.index;
        add({ id: 'C2', level: 'FAIL', file: f, line: lineAt(f, b, idx), message: `placeholder or invented proof: "${label || m[0]}"`, fix: 'never invent people, companies or praise; use the real thing or a marked slot (data-slot="testimonial")' });
        break;
      }
    }
    for (const el of f.doc.elements) {
      if (el.tag === 'a' && /^mailto:[^?]*@example\.(com|org|net)/i.test(el.attrs.href || '')) add({ id: 'C2', level: 'FAIL', file: f, line: el.line, message: `placeholder contact (${el.attrs.href})`, fix: "use the client's real address, or a marked slot (data-slot)" });
    }
    const TESTI = /(^|-|_)(testimonial|review|quote-card)(s)?($|-|_)/;
    for (const el of f.doc.elements) {
      if (!classesOf(el).some((c) => TESTI.test(c)) || el.attrs['data-slot'] !== undefined || closest(el, (e) => e.attrs['data-slot'] !== undefined)) continue;
      const desc = [...walkEls(el)];
      if (desc.some((d) => classesOf(d).some((c) => TESTI.test(c)))) continue; // a list of testimonials: check each one
      if (textOf(el).length < 40) continue;
      const NAME = /^[—–~-]?\s*\p{Lu}[\p{L}'’.-]+(\s+\p{Lu}[\p{L}'’.-]+)+/u;
      const hasName = desc.some((d) => /^(cite|figcaption|footer|strong|b|h3|h4|h5|h6|address)$/.test(d.tag) || classesOf(d).some((c) => /name|author|person|who|byline|attribution/.test(c))
        || (d.tag !== 'p' && textOf(d).length <= 80 && NAME.test(textOf(d))));
      if (!hasName) add({ id: 'C2', level: 'FAIL', file: f, line: el.line, message: 'testimonial with no name', fix: 'name the real person (and their role), or leave a marked slot (data-slot="testimonial")' });
    }

    const QUOTEBOX = (e) => e.tag === 'blockquote' || /testimonial|review|quote/i.test(`${e.attrs.class || ''} ${e.attrs.id || ''}`);
    const INITIAL = /^[—–~-]?\s*\p{Lu}[\p{Ll}'’-]+\s+\p{Lu}\.(?=\s*(?:,|$))/u;
    for (const el of f.doc.elements) {
      const t = textOf(el);
      if (t.length > 60 || !INITIAL.test(t) || childEls(el).some((c) => INITIAL.test(textOf(c)))) continue;
      const box = closest(el, QUOTEBOX);
      if (!box || closest(el, (e) => e.attrs['data-slot'] !== undefined || e.attrs['data-source'] !== undefined)) continue;
      if ([...walkEls(box)].some((e) => e.tag === 'a' && /^https?:/.test(e.attrs.href || ''))) continue; // links to the public review
      add({ id: 'C2', level: 'FAIL', file: f, line: el.line, message: `testimonial signed "${t.replace(/^[—–~-]\s*/, '')}": a first name and an initial looks invented`, fix: "use the customer's full name and town, with their permission, or a marked slot (data-slot=\"testimonial\")" });
    }
    // the placeholder cast: names generators give invented customers and client logos
    const PEOPLE = /\b(John Smith|Sarah Johnson|Michael Chen|Maria Garcia|Amara Okafor|Priya (Raman|Shah|Nair))\b/;
    const LOGO_NAMES = /\b(Fieldnote|Kestrel|Halcyon|Nimbus|Apex|Zenith|Vertex)\b/;
    const LOGOBOX = (e) => /(^|[\s_-])(logos?|clients?|partners?|brands?|customers?|trusted|press|as-seen|featured)([\s_-]|$)/i.test(`${e.attrs.class || ''} ${e.attrs.id || ''}`);
    const PERSONBOX = (e) => QUOTEBOX(e) || /(^|[\s_-])(author|person|reviewer|team|member|byline|people)([\s_-]|$)/i.test(e.attrs.class || '') || /^(cite|figcaption)$/.test(e.tag);
    const castSeen = new Set();
    for (const el of f.doc.elements) {
      const t = el.tag === 'img' ? (el.attrs.alt || '') : textOf(el);
      if (!t || t.length > 80 || (el.tag !== 'img' && childEls(el).some((c) => textOf(c) === t))) continue;
      if (closest(el, (e) => e.attrs['data-slot'] !== undefined)) continue;
      let m = PEOPLE.exec(t);
      if (m && closest(el, PERSONBOX) && !castSeen.has(m[0])) { castSeen.add(m[0]); add({ id: 'C2', level: 'FAIL', file: f, line: el.line, message: `placeholder or invented proof: "${m[0]}"`, fix: 'never invent people, companies or praise; use the real thing or a marked slot (data-slot="testimonial")' }); continue; }
      m = LOGO_NAMES.exec(t);
      if (m && !siteNames.has(m[0].toLowerCase()) && closest(el, (e) => LOGOBOX(e) || QUOTEBOX(e)) && !castSeen.has(m[0])) { castSeen.add(m[0]); add({ id: 'C2', level: 'FAIL', file: f, line: el.line, message: `placeholder client name: "${m[0]}"`, fix: "show a client's name only when it is real and you have their permission; otherwise remove it" }); }
    }
    const STRIP = /^(trusted by|as seen (in|on)|(as )?featured (in|on)|in the press|our clients|clients include|backed by|used (by|at)|(loved|chosen|relied on) by\b.*\b(at|teams|companies|brands))\b/i;
    for (const el of f.doc.elements) {
      const t = textOf(el);
      if (!t || t.length > 60 || !STRIP.test(t) || childEls(el).some((c) => STRIP.test(textOf(c)))) continue;
      const sibs = (el.parent?.children || []).filter((c) => c.type === 'el');
      let strip = sibs[sibs.indexOf(el) + 1] || null;
      if (!strip && el.parent) { const up = (el.parent.parent?.children || []).filter((c) => c.type === 'el'); strip = up[up.indexOf(el.parent) + 1] || null; }
      if (!strip) continue;
      const items = [...walkEls(strip)].filter((e) => e.tag === 'img' || e.tag === 'svg' || (!childEls(e).length && textOf(e) && textOf(e).length <= 30));
      if (items.length < 3) continue;
      if ([el, strip].some((e) => e.attrs['data-source'] !== undefined) || [...walkEls(strip)].some((e) => e.tag === 'a' && /^https?:/.test(e.attrs.href || ''))) continue;
      add({ id: 'C2', level: 'WARN', file: f, line: el.line, message: `"${t}" strip of ${items.length} names or logos: a logo or press strip needs the owner's permission and proof`, fix: 'show it only with permission, linking each name to the article or case study (or add data-source="…"); otherwise remove the strip' });
    }

    // C3 · emoji as icons (headings, buttons, nav, list markers, icon slots)
    const c3 = new Set();
    const emojiAt = (el, why) => {
      if (c3.has(el) || closest(el.parent, (e) => c3.has(e))) return;
      c3.add(el);
      const e = (textOf(el).match(EMOJI_G) || []).slice(0, 3).join(' ') || (el.attrs.value || '').match(EMOJI_G)?.join(' ');
      add({ id: 'C3', level: 'FAIL', file: f, line: el.line, message: `emoji ${e} in ${why}`, fix: 'use one real icon set (inline SVG) or no icon at all' });
    };
    for (const el of f.doc.elements) {
      if (el.tag === 'input' && /^(submit|button)$/i.test(el.attrs.type || '') && EMOJI.test(el.attrs.value || '')) { emojiAt(el, 'a button'); continue; }
      if (/^(script|style|template|svg|code|pre)$/.test(el.tag)) continue;
      const t = textOf(el);
      if (!EMOJI.test(t)) continue;
      if (isHeading(el)) emojiAt(el, 'a heading');
      else if (isButtonish(el)) emojiAt(el, 'a button');
      else if ((el.tag === 'a' || el.tag === 'li' || el.tag === 'button') && closest(el, (e) => e.tag === 'nav' || e.attrs.role === 'navigation')) emojiAt(el, 'the navigation');
      else if (el.tag === 'li' && EMOJI.test(t.slice(0, 3))) emojiAt(el, 'a list marker');
      else if (!childEls(el).length && t.replace(EMOJI_G, '').replace(/[\s\uFE0F\u200D]/g, '') === '' && !closest(el, (e) => e.tag === 'p')) emojiAt(el, 'an icon slot');
      else if (EMOJI.test(ownText(el))) {
        const chrome = closest(el, (e) => /^(footer|header|aside)$/.test(e.tag) || /^(contentinfo|banner)$/.test(e.attrs.role || ''));
        const prose = /^(p|li|blockquote|dd|td)$/.test(el.tag) && !chrome;
        if ((prose ? t.length < 30 : t.length < 60) || (chrome && t.length < 160)) emojiAt(el, /(^|-)(logo|brand|wordmark)(-|$)/.test(el.attrs.class || '') ? 'the logo' : chrome && chrome.tag === 'footer' ? 'the footer' : 'a short label');
      }
    }
    for (const rule of site.rules) {
      if (rule.file !== f && !(f === site.docs[0] && rule.file.kind === 'css')) continue;
      const d = rule.decls.find((x) => (x.prop === 'content' && /::?(before|marker)/.test(rule.selector) && /\bli\b|list|bullet|check/.test(rule.selector)) || x.prop === 'list-style-type' || x.prop === 'list-style');
      if (d && EMOJI.test(d.value)) add({ id: 'C3', level: 'FAIL', file: rule.file, line: d.line, message: `emoji list marker (${d.value})`, fix: 'use a plain marker or one real icon set' });
    }

    // C4 · number claims, ratings, crowd claims, popularity badges
    for (const b of blocks) {
      const spans = [];
      for (const re of CLAIMS) for (const m of b.text.matchAll(re)) spans.push({ a: m.index, b: m.index + m[0].length, text: m[0].trim() });
      if (BARE_STAT.test(b.text)) { const t = b.text.trim(); spans.push({ a: b.text.indexOf(t), b: b.text.indexOf(t) + t.length, text: t }); }
      // keep the longest of overlapping matches
      const kept = spans.sort((x, y) => (y.b - y.a) - (x.b - x.a)).filter((s, i, all) => !all.slice(0, i).some((o) => s.a < o.b && o.a < s.b)).sort((x, y) => x.a - y.a);
      if (!kept.length) continue;
      const hits = kept.map((s) => s.text);
      const first = kept[0].a;
      const box = b.el.parent || b.el;
      if ([...walkEls(b.el)].some((e) => e.tag === 'cite' || e.tag === 'sup' || e.attrs['data-source'] !== undefined) || b.el.attrs['data-source'] !== undefined || box.attrs?.['data-source'] !== undefined) continue;
      const list = [...new Set(hits)].slice(0, 3).map((h) => `"${h}"`).join(', ');
      add({ id: 'C4', level: 'WARN', file: f, line: lineAt(f, b, first), message: `${list} ${hits.length > 1 ? 'need' : 'needs'} a source`, fix: 'keep it only if it is real, and say where it comes from; otherwise remove it' });
    }

    for (const el of f.doc.elements) {
      if (/^(a|button|option|nav|label)$/.test(el.tag) || closest(el, (e) => e.tag === 'nav' || e.tag === 'a' || e.tag === 'button')) continue;
      const t = textOf(el);
      if (t.length > 25 || !BADGE.test(t) || childEls(el).some((c) => textOf(c))) continue;
      if (el.attrs['data-source'] !== undefined || closest(el, (e) => e.attrs['data-source'] !== undefined)) continue;
      add({ id: 'C4', level: 'WARN', file: f, line: el.line, message: `badge "${t}" needs a source`, fix: 'keep it only if your sales or reviews show it, and say so; otherwise remove the badge' });
    }

    copyTells(site, f, blocks, add);

    // C5 · generic calls to action
    for (const el of f.doc.elements) {
      let t = null;
      if (isButtonish(el)) t = textOf(el);
      else if (el.tag === 'input' && /^(submit|button)$/i.test(el.attrs.type || '')) t = el.attrs.value || '';
      if (!t) continue;
      const clean = t.replace(EMOJI_G, '').replace(/[→›»>!.→\s]+$/u, '').replace(/^[\s←‹«]+/u, '').replace(/\s+/g, ' ').trim();
      if (GENERIC_CTA.test(clean)) add({ id: 'C5', level: 'WARN', file: f, line: el.line, message: `generic button text "${clean}"`, fix: 'name the action: "Book a table", "Start a free trial", "See the menu"' });
    }

    // C6 · em dashes
    const dash = (s) => (s.match(/—/g) || []).length;
    const headBlocks = blocks.filter((b) => isHeading(b.el));
    const headDashes = headBlocks.reduce((n, b) => n + dash(b.text), 0);
    if (headDashes > 2) { const b = headBlocks.filter((x) => dash(x.text))[2] || headBlocks.find((x) => dash(x.text)); add({ id: 'C6', level: 'WARN', file: f, line: lineAt(f, b, b.text.indexOf('—')), message: `${headDashes} em dashes in headings`, fix: 'rewrite the headings without the dash: one plain statement each' }); }
    else {
      const copy = blocks.filter((b) => b.el.tag !== 'title');
      const words = copy.reduce((n, b) => n + (b.text.match(/[\p{L}\p{N}]+/gu) || []).length, 0);
      const dashes = copy.reduce((n, b) => n + dash(b.text), 0);
      if (dashes >= 3 && dashes > words / 60) { const b = copy.find((x) => dash(x.text)); add({ id: 'C6', level: 'WARN', file: f, line: lineAt(f, b, b.text.indexOf('—')), message: `${dashes} em dashes in ${words} words`, fix: 'use full stops and commas; keep an em dash for a rare aside' }); }
    }

    // C7 · exclamation marks
    const c7 = new Set();
    for (const el of f.doc.elements) {
      if (!(isHeading(el) || isButtonish(el)) || closest(el.parent, (e) => c7.has(e))) continue;
      if (!textOf(el).includes('!')) continue;
      c7.add(el);
      add({ id: 'C7', level: 'WARN', file: f, line: el.line, message: `exclamation mark in a ${isHeading(el) ? 'heading' : 'button'}`, fix: 'drop it; confidence does not shout' });
    }
    let total = 0;
    let extra = null;
    for (const b of blocks) {
      const n = (b.text.match(/!/g) || []).length;
      if (!n) continue;
      total += n;
      if (!extra && !c7.has(b.el) && !closest(b.el, (e) => c7.has(e)) && ![...walkEls(b.el)].some((e) => c7.has(e))) extra = b;
    }
    if (total > 1 && extra) add({ id: 'C7', level: 'WARN', file: f, line: lineAt(f, extra, extra.text.indexOf('!')), message: `${total} exclamation marks on the page`, fix: 'keep one at most; confidence does not shout' });
  }
}

// ---------- C8 second-generation copy tells, C10 stale copyright (per page), C9 fake send ----------

const WORDNUM = '(two|three|four|five|six|seven|eight|nine|ten|\\d+)';
const TELLS = [
  // [key, label, regex over text, minimum count, only in headings]
  ['fragments', 'two-fragment headings ("Fresh bread. Every morning.")', /^[^.!?]{1,40}\.\s+[^.!?]{1,40}\.$/, 2, true],
  ['numberpair', 'a number-pair heading ("Four projects, four problems")', new RegExp(`\\b${WORDNUM}\\s+[\\w-]+,\\s+\\1\\b`, 'i'), 1, true],
  ['contrast', 'contrast frames ("isn\'t", "not X but Y", "rather than", "instead of", "without the")', /\bisn['’]t\b|\bnot\s+(?:just\s+|only\s+|merely\s+)?[\w-]+(?:\s+[\w-]+){0,3},?\s+but\b|\brather than\b|\binstead of\b|\bwithout the\b/gi, 3, false],
  ['negation', 'negation runs ("No forms, no back-and-forth")', /\bno\s+[\w-]+(?:\s+[\w-]+)?,\s+no\s+[\w-]+/gi, 2, false],
  ['virtue', 'virtue words about the business (honest, genuinely, truly, thoughtful, carefully, intentional, quietly, simply)', /\b(honest(ly)?|genuine(ly)?|truly|thoughtful(ly)?|careful(ly)?|intentional(ly)?|quietly|simply)\b/gi, 2, false],
  ['ensuring', 'a ", ensuring …" tail clause', /,\s+ensuring\b/gi, 1, false],
  ['reveal', 'the question-then-answer reveal ("The result? …")', /(?:^|[.!]\s+)(?:the\s+)?(result|answer|secret|catch|difference|twist|kicker|outcome|best part|truth|problem|solution|reason|trick|verdict|upshot|bottom line|why|how|what)\?\s+[A-Z\u2063]/gi, 1, false],
  ['process', 'process talk ("Below, you\'ll find", "This section shows")', /\b(below,?\s+you['’]ll find|this section (shows|covers|explains|walks)|in this section|scroll down to (see|find)|here['’]s what you need to know|let['’]s dive in|without further ado)\b/gi, 1, false],
  ['metaphor', 'dead metaphors (journey, ecosystem, landscape, "in the heart of", nestled, "where X meets Y")', /\b(journey|ecosystem|landscape|in the heart of|nestled|where\s+[\w-]+(?:\s+[\w-]+)?\s+meets\s+[\w-]+)\b/gi, 2, false],
  ['hedge', 'hedging ("may help", "can potentially")', /\b(may help|might help|can potentially|could potentially|may potentially)\b/gi, 1, false],
];
const STRONG_METAPHOR = /\b(in the heart of|nestled|where\s+[\w-]+(?:\s+[\w-]+)?\s+meets\s+[\w-]+)\b/i;

function copyTells(site, f, blocks, add) {
  const isHead = (el) => /^h[1-6]$/.test(el.tag) || el.attrs.role === 'heading';
  const found = [];
  for (const [key, label, re, min, headOnly] of TELLS) {
    let count = 0, first = null, sample = null;
    for (const b of blocks) {
      if (headOnly !== isHead(b.el)) { if (headOnly) continue; }
      if (b.el.tag === 'title') continue;
      const text = b.text.trim();
      if (!text) continue;
      const r = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
      for (const m of b.text.matchAll(r)) {
        count++;
        if (!first) { first = { b, idx: m.index }; sample = m[0].trim(); }
        if (key === 'metaphor' && STRONG_METAPHOR.test(m[0])) count = Math.max(count, min);
      }
    }
    if (count >= min && first) found.push({ key, label, count, first, sample });
  }
  for (const t of found.slice(0, 5)) {
    const line = f.lineOf(t.first.b.map[Math.min(t.first.idx, t.first.b.map.length - 1)] ?? t.first.b.el.start);
    add({ id: 'C8', level: 'WARN', file: f, line, message: `copy tell: ${t.label}${t.count > 1 ? `, ${t.count} on the page` : ''} ("${t.sample.slice(0, 40)}")`, fix: 'say the plain thing once: what it is, who it is for, one real detail' });
  }

  // C10 · a copyright year older than this year
  const year = new Date().getFullYear();
  for (const b of blocks) {
    const m = /(?:©|\(c\)|\bcopyright\b)\s*(?:\d{4}\s*[–-]\s*)?(\d{4})\b/i.exec(b.text);
    if (m && +m[1] < year && +m[1] > 1990) {
      add({ id: 'C10', level: 'WARN', file: f, line: f.lineOf(b.map[m.index] ?? b.el.start), message: `copyright year ${m[1]} is out of date`, fix: `write ${year}, or a range ending in ${year}, or print the year from the server` });
      break;
    }
  }
}

// C9 · the fake send: a form that says it sent something with nothing sent
export function fakeSend(site, add) {
  const NET = /\bfetch\s*\(|XMLHttpRequest|axios|\$\.(ajax|post|get)\s*\(|navigator\.sendBeacon|\.submit\s*\(\s*\)|htmx|supabase|firebase|emailjs|formspree|netlify|new\s+FormData[^;]*\)\s*;[^]*?\bfetch|\bsend\s*\(|websocket/i;
  const SUCCESS = /thank(s| you)|success|\bsent\b|received|subscribed|you['’]re (on the list|in)|we['’]ll be in touch|we will (be in touch|get back)|order (placed|confirmed)|booking (confirmed|received)|reserved/i;
  for (const f of site.files) {
    const js = f.js || '';
    if (!js.trim() || NET.test(js)) continue;
    const m = /addEventListener\s*\(\s*['"]submit['"]|\.onsubmit\s*=|onSubmit\s*[=:]/.exec(js);
    if (!m) continue;
    const tail = js.slice(m.index, m.index + 3000);
    const msg = SUCCESS.exec(tail);
    if (msg && /preventDefault/.test(tail)) add({ id: 'C9', level: 'FAIL', file: f, line: f.lineOf(m.index + msg.index), message: `the form says "${msg[0]}" but nothing is sent`, fix: 'send it somewhere real (an endpoint), or say plainly that the form is not connected yet; never fake a success' });
  }
  for (const f of site.docs) {
    for (const el of f.doc.elements) {
      if (el.tag === 'form' && /alert\s*\(\s*['"][^'"]*(thank|success|sent|received)/i.test(el.attrs.onsubmit || '')) add({ id: 'C9', level: 'FAIL', file: f, line: el.line, message: 'the form says it was sent but nothing is sent', fix: 'send it somewhere real (an endpoint), or say plainly that the form is not connected yet' });
    }
  }
}
