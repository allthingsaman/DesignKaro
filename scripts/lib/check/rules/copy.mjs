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
];

const GENERIC_CTA = /^(get started( now| today)?|learn more|sign up now|sign up today|click here|discover more|explore now|explore more|start now)$/i;

function lineAt(f, block, idx) {
  const off = block.map[Math.min(idx, block.map.length - 1)];
  return f.lineOf(off ?? block.el.start);
}

const isHeading = (el) => /^h[1-6]$/.test(el.tag) || el.attrs.role === 'heading';
const isButtonish = (el) => el.tag === 'button' || el.attrs.role === 'button'
  || (el.tag === 'a' && classesOf(el).some((c) => /(^|-)(btn|button|cta)(-|$)/.test(c)));

export function check(site, add) {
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
      [/\b(Acme|ACME|Globex|Initech)\b/, null],
      [/^(©\s*(\d{4}\s*)?)?(Your Company( Name)?|Company Name|Your Logo|Your Brand)(,? Inc\.?)?\.?(\s*All rights reserved\.?)?$/i, null],
      [/\b[\w.+-]+@example\.(com|org|net)\b/i, null],
      [/[★⭐]{5}|★{4}☆/, 'five stars with no source'],
    ];
    for (const b of blocks) {
      const t = b.text.trim();
      for (const [re, label] of C2) {
        const m = re.exec(re.source.startsWith('^') ? t : b.text);
        if (!m) continue;
        if (/Acme|Globex|Initech/i.test(m[0]) && siteNames.has(m[0].toLowerCase())) continue;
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
    }
    for (const rule of site.rules) {
      if (rule.file !== f && !(f === site.docs[0] && rule.file.kind === 'css')) continue;
      const d = rule.decls.find((x) => (x.prop === 'content' && /::?(before|marker)/.test(rule.selector) && /\bli\b|list|bullet|check/.test(rule.selector)) || x.prop === 'list-style-type' || x.prop === 'list-style');
      if (d && EMOJI.test(d.value)) add({ id: 'C3', level: 'FAIL', file: rule.file, line: d.line, message: `emoji list marker (${d.value})`, fix: 'use a plain marker or one real icon set' });
    }

    // C4 · number claims
    for (const b of blocks) {
      const spans = [];
      for (const re of CLAIMS) for (const m of b.text.matchAll(re)) spans.push({ a: m.index, b: m.index + m[0].length, text: m[0].trim() });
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
