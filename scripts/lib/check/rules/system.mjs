// S · The design system
import { textOf, childEls, walkEls, textBlocks } from '../html.mjs';
import { classesOf } from '../context.mjs';

export const group = 'S';

const TOKEN_FILE = /token|variables|vars|theme/i;
const STATE_CLASS = /^(active|current|is-active|is-current|selected|is-selected|on|open|is-open)$/;

// Markup of an element, with the current-page marker and whitespace taken out.
function normalised(file, el) {
  if (!el) return null;
  let s = file.src.slice(el.start, el.end ?? el.start);
  s = s.replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\s+aria-current=("[^"]*"|'[^']*'|\S+)/gi, '')
    .replace(/class=("([^"]*)"|'([^']*)')/gi, (_, q, a, b) => `class="${(a ?? b).split(/\s+/).filter((c) => c && !STATE_CLASS.test(c)).join(' ')}"`)
    .replace(/\s*class=""/g, '')
    .replace(/>\s+</g, '><')
    .replace(/\s+/g, ' ')
    .trim();
  return s;
}

export function check(site, add) {
  oneFact(site, add);
  const pages = site.pages.filter((p) => p.kind === 'html');
  if (pages.length < 2) return;
  const ordered = [...pages].sort((a, b) => (/(^|\/)index\.html?$/.test(a.rel) ? -1 : 0) - (/(^|\/)index\.html?$/.test(b.rel) ? -1 : 0) || a.rel.localeCompare(b.rel));

  // S1 · no system file, or pages on different token files
  if (!site.system) add({ id: 'S1', level: 'WARN', file: ordered[0], line: 1, message: `${pages.length} pages and no .designkaro/system.md`, fix: 'write the design system (look, tokens, motion level) in .designkaro/system.md so every page follows it' });
  const tokenSet = (p) => p.links.filter((l) => /stylesheet/.test(l.rel) && TOKEN_FILE.test(l.href.split('/').pop())).map((l) => l.href.split(/[?#]/)[0].split('/').pop()).sort().join(',');
  const ref = tokenSet(ordered[0]);
  for (const p of ordered.slice(1)) {
    const t = tokenSet(p);
    if (t !== ref && (t || ref)) {
      const link = p.links.find((l) => TOKEN_FILE.test(l.href)) || null;
      add({ id: 'S1', level: 'WARN', file: p, line: link ? link.line : 1, message: `loads ${t || 'no token file'}, ${ordered[0].rel} loads ${ref || 'none'}`, fix: 'load the same tokens file on every page' });
    }
  }

  // S2 · header and footer differ between pages
  const parts = (p) => {
    const els = p.doc.elements;
    const header = els.find((e) => e.tag === 'header' && !walkUpHas(e, /^(article|section|aside|main)$/));
    const footers = els.filter((e) => e.tag === 'footer' && !walkUpHas(e, /^(article|section|aside|blockquote|figure)$/));
    return { header, footer: footers[footers.length - 1] };
  };
  for (const which of ['header', 'footer']) {
    const withIt = ordered.map((p) => ({ p, el: parts(p)[which] })).filter((x) => x.el);
    if (withIt.length < 2) continue;
    const ref = withIt[0];
    const base = normalised(ref.p, ref.el);
    for (const { p, el } of withIt.slice(1)) {
      if (normalised(p, el) !== base) add({ id: 'S2', level: 'WARN', file: p, line: el.line, message: `${which} differs from the one in ${ref.p.rel}`, fix: `use the same ${which} on every page (only the current-page marker changes)` });
    }
  }
}

function walkUpHas(el, re) {
  for (let n = el.parent; n && n.type === 'el'; n = n.parent) if (re.test(n.tag)) return true;
  return false;
}

// ---------- S3 · one fact, one wording ----------

const PHONE = /(?<![\w.\/])(?:\+\d{1,3}[\s.-]?)?(?:\(\d{2,5}\)[\s.-]?|\d{2,5}[\s.-])\d{3,4}[\s.-]\d{3,5}(?![\w\/])/g;
const DAY = '(mon|tue|wed|thu|fri|sat|sun)[a-z]*\\.?';
const HOURS = new RegExp(`\\b${DAY}\\s*(?:[–-]|to|through|until)\\s*${DAY}[,:]?\\s*(?:from\\s+)?(\\d{1,2}(?:[:.]\\d{2})?\\s*(?:am|pm)?)\\s*(?:[–-]|to|until)\\s*(\\d{1,2}(?:[:.]\\d{2})?\\s*(?:am|pm)?)`, 'gi');
const PRICE = /[$€£₹]\s?\d[\d,]*(?:\.\d{2})?/;
const norm = (t) => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

function oneFact(site, add) {
  const phones = new Map(), hours = new Map(), prices = new Map(), hrefs = new Map();
  const note = (map, key, value, at) => {
    if (!map.has(key)) map.set(key, new Map());
    const vals = map.get(key);
    if (!vals.has(value)) vals.set(value, at);
  };
  for (const f of site.docs) {
    for (const b of textBlocks(f.doc)) {
      const at = (i) => ({ file: f, line: f.lineOf(b.map[Math.min(i, b.map.length - 1)] ?? b.el.start) });
      for (const m of b.text.matchAll(PHONE)) {
        const digits = m[0].replace(/\D/g, '');
        if (digits.length < 8) continue;
        note(phones, 'phone', digits.slice(-10), { ...at(m.index), text: m[0].trim() });
      }
      for (const m of b.text.matchAll(HOURS)) note(hours, `${m[1].slice(0, 3)}-${m[2].slice(0, 3)}`.toLowerCase(), norm(`${m[3]} ${m[4]}`), { ...at(m.index), text: m[0].trim() });
    }
    for (const el of f.doc.elements) {
      if (el.tag === 'a' && /^tel:/i.test(el.attrs.href || '')) {
        const digits = el.attrs.href.replace(/\D/g, '');
        if (digits.length >= 8) note(phones, 'phone', digits.slice(-10), { file: f, line: el.line, text: el.attrs.href.slice(4) });
      }
      // a price for the same item: table rows, "Item - ₹520" options, cards with one heading and one price
      let item = null, price = null;
      if (el.tag === 'tr') {
        const cells = childEls(el).filter((c) => c.tag === 'td' || c.tag === 'th');
        if (cells.length >= 2) { item = textOf(cells[0]); price = PRICE.exec(cells.slice(1).map((c) => textOf(c)).join(' '))?.[0]; }
      } else if (el.tag === 'option') {
        const m = /^(.+?)\s+[–—-]\s+([$€£₹]\s?\d[\d,]*(?:\.\d{2})?)\s*$/.exec(textOf(el));
        if (m) { item = m[1]; price = m[2]; }
      } else if (/^(li|article|div)$/.test(el.tag)) {
        const d = [...walkEls(el)];
        const heads = d.filter((x) => /^h[2-4]$/.test(x.tag));
        const priced = d.filter((x) => !childEls(x).length && PRICE.test(textOf(x)) && textOf(x).length <= 20);
        if (heads.length === 1 && priced.length === 1 && !d.some((x) => /^(article|li)$/.test(x.tag))) { item = textOf(heads[0]); price = PRICE.exec(textOf(priced[0]))[0]; }
      }
      if (item && price && norm(item)) note(prices, norm(item), price.replace(/\s/g, ''), { file: f, line: el.line, text: `${item.trim()} ${price}` });
      // the same destination under different button labels
      const href = el.attrs.href;
      if (el.tag === 'a' && href && !/^(#|javascript:|mailto:|tel:)?$/.test(href.trim()) && !/⁣/.test(href) && classesOf(el).some((c) => /(^|-)(btn|button|cta)(-|$)/.test(c))) {
        const label = norm(textOf(el));
        if (label) note(hrefs, href.trim(), label, { file: f, line: el.line, text: textOf(el).trim() });
      }
    }
  }
  const report = (map, what, fix) => {
    for (const [key, vals] of map) {
      if (vals.size < 2) continue;
      const list = [...vals.values()];
      add({ id: 'S3', level: 'WARN', file: list[1].file, line: list[1].line, message: `${what(key)}: ${list.slice(0, 3).map((v) => `"${v.text.slice(0, 32)}"`).join(', ')}`, fix });
    }
  };
  report(phones, () => 'different phone numbers', 'give one phone number everywhere (or say which line is for what)');
  report(hours, (k) => `different hours for ${k}`, 'write the opening hours once, the same way, everywhere they appear');
  report(prices, (k) => `different prices for "${k}"`, 'show one price for each item, everywhere it appears');
  report(hrefs, (k) => `buttons to ${k} with different labels`, 'name one action one way: the same words on every button that goes there');
}
