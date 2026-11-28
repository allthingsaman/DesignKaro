// L · Layout
import { splitTop, toPx } from '../values.mjs';
import { resolveVars, tw, classesOf, sameSelectorDecls } from '../context.mjs';
import { childEls, closest, textOf, walkEls } from '../html.mjs';
import { where } from './colour.mjs';

export const group = 'L';

const EMOJI = /(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}️)/u;
const PAGE = /^(html|body|html,\s*body|body,\s*html)$/;

function hasIcon(el, icons) {
  for (const d of walkEls(el)) {
    if (d.tag === 'svg' || d.tag === 'i' || /Icon$/.test(d.rawTag || '') || icons.has(d.rawTag) || /^(lucide|heroicon|fa|bi|ri|ph|tabler|material)-/.test(d.rawTag || '')) return true;
    if (classesOf(d).some((c) => /(^|-)icon(s)?(-|$)|^(fa|bi|ri|ph|ti|lucide|material-icons|material-symbols)(-|$)/.test(c))) return true;
    if (d.tag === 'img' && (/icon/i.test(`${d.attrs.src || ''} ${d.attrs.class || ''}`) || (toPx(d.attrs.width) ?? 999) <= 64)) return true;
  }
  // an emoji standing in for an icon: a short leading text
  const t = textOf(el);
  return EMOJI.test(t.slice(0, 4));
}

// A look-alike "feature card": an icon, a heading and a short paragraph, little else.
function isFeatureCard(el, icons = new Set()) {
  const els = [...walkEls(el)];
  if (!els.some((d) => /^h[2-6]$/.test(d.tag))) return false;
  const p = els.find((d) => d.tag === 'p');
  if (!p || textOf(p).length > 240) return false;
  if (els.some((d) => /^(form|table|input|select|textarea|video|iframe)$/.test(d.tag))) return false;
  if (els.filter((d) => d.tag === 'li').length >= 3) return false;
  if (textOf(el).length > 420) return false;
  return hasIcon(el, icons);
}

const sig = (el) => `${el.tag}|${classesOf(el).filter((c) => !/^(is-|has-|active|reveal|fade|delay|aos)/.test(c))[0] || ''}`;

export function check(site, add) {
  checkMore(site, add);
  // L1 · overflow-x hidden on the page, 100vw widths
  for (const rule of site.rules) {
    for (const d of rule.decls) {
      if (d.prop === 'overflow-x' && /^hidden$/.test(d.value.trim()) && rule.selectors?.some((s) => /^(html|body)$/.test(s.trim()))) {
        add({ id: 'L1', level: 'WARN', file: rule.file, line: d.line, anchors: [rule.line], message: `overflow-x: hidden on ${where(rule)}`, fix: 'use overflow-x: clip (hidden breaks position: sticky), and fix whatever is too wide' });
      }
      if (/^(width|min-width)$/.test(d.prop) && /^100vw$/.test(d.value.trim())) {
        const all = sameSelectorDecls(site, rule);
        if (all.some((x) => x.prop === 'position' && x.value.trim() === 'fixed')) continue;
        add({ id: 'L1', level: 'WARN', file: rule.file, line: d.line, anchors: [rule.line], message: `${d.prop}: 100vw on ${where(rule)}`, fix: 'use width: 100% (100vw includes the scrollbar and scrolls sideways)' });
      }
    }
  }
  for (const f of site.docs) {
    for (const el of f.doc.elements) {
      const cls = classesOf(el).map((c) => tw(c).base);
      if (cls.includes('w-screen') && !cls.includes('fixed')) add({ id: 'L1', level: 'WARN', file: f, line: el.line, message: 'w-screen (100vw)', fix: 'use w-full (100vw includes the scrollbar and scrolls sideways)' });
      if ((el.tag === 'body' || el.tag === 'html') && cls.includes('overflow-x-hidden')) add({ id: 'L1', level: 'WARN', file: f, line: el.line, message: `overflow-x-hidden on <${el.tag}>`, fix: 'use overflow-x-clip (hidden breaks sticky), and fix whatever is too wide' });
    }
  }

  // L2 · no capped container
  if (site.pages.length && site.hasCss) {
    let capped = false;
    for (const rule of site.rules) {
      for (const d of rule.decls) {
        if (/^(max-width|max-inline-size)$/.test(d.prop)) {
          const v = resolveVars(site, d.value).trim();
          if (/^var\(/.test(v) || /\d(px|rem|em|ch)\b/.test(v) || /^(min|clamp)\(/.test(v)) capped = true;
        } else if (/^(width|inline-size)$/.test(d.prop) && /^(min|clamp)\(/.test(resolveVars(site, d.value).trim())) capped = true;
      }
    }
    if (!capped) capped = site.docs.some((f) => f.doc.elements.some((e) => classesOf(e).some((c) => /^(container|max-w-(?!none|full|screen\b)[\w[\]./-]+)$/.test(tw(c).base))));
    if (!capped) {
      const page = site.pages[0];
      const el = page.doc.elements.find((e) => e.tag === 'main') || page.doc.elements.find((e) => e.tag === 'body');
      add({ id: 'L2', level: 'WARN', file: page, line: el ? el.line : 1, message: 'no max-width on the content: text runs edge to edge on wide screens', fix: 'wrap the content in a container: max-width: 72rem; margin-inline: auto (or the look\'s --container token)' });
    }
  }

  // L3 · centred everything
  let aligned = 0;
  const centred = [];
  for (const rule of site.rules) {
    if (rule.keyframes) continue;
    for (const d of rule.decls) {
      if (d.prop !== 'text-align' || !/^(center|left|start|right|end|justify)$/.test(d.value.trim())) continue;
      aligned++;
      if (d.value.trim() === 'center') centred.push({ file: rule.file, line: d.line });
    }
  }
  if (centred.length >= 4 && centred.length / aligned > 0.5) add({ id: 'L3', level: 'WARN', file: centred[0].file, line: centred[0].line, message: `${centred.length} of ${aligned} text-align rules centre the text`, fix: 'left-align reading text; keep one centred moment (the hero or a closing line)' });
  if (site.tailwind) {
    for (const f of site.docs) {
      const sections = f.doc.elements.filter((e) => e.tag === 'section' || (e.parent?.tag === 'main' && !/^(script|style)$/.test(e.tag)));
      const uniq = [...new Set(sections)];
      const isC = (e) => classesOf(e).includes('text-center') || childEls(e).slice(0, 1).some((c) => classesOf(c).includes('text-center'));
      const c = uniq.filter(isC);
      if (uniq.length >= 3 && c.length / uniq.length > 0.5) add({ id: 'L3', level: 'WARN', file: f, line: c[0].line, message: `${c.length} of ${uniq.length} sections are text-center`, fix: 'left-align reading text; keep one centred moment' });
    }
  }

  // L4 · the three-card feature row
  for (const f of site.docs) {
    for (const el of f.doc.elements) {
      if (closest(el, (e) => /^(nav|footer)$/.test(e.tag) || /^(navigation|contentinfo)$/.test(e.attrs.role || ''))) continue;
      const kids = childEls(el).filter((k) => !/^(script|style|template)$/.test(k.tag));
      if (kids.length !== 3 && kids.length !== 4) continue;
      const s0 = sig(kids[0]);
      if (!kids.every((k) => sig(k) === s0)) continue;
      if (!kids.every((k) => isFeatureCard(k, f.iconNames))) continue;
      add({ id: 'L4', level: 'WARN', file: f, line: el.line, message: `${kids.length === 3 ? 'three' : 'four'} look-alike cards, each an icon, a heading and a short line`, fix: 'show the real thing instead: a screenshot, a short table, or one worked example' });
    }
  }

  // L5 · 100vh sections
  for (const rule of site.rules) {
    if (rule.context.some((c) => /svh|dvh|lvh/.test(c))) continue;
    for (const d of rule.decls) {
      if (!/^(height|min-height|block-size|min-block-size)$/.test(d.prop)) continue;
      const m = /^(\d+)vh$/.exec(d.value.trim());
      if (!m || +m[1] < 50) continue;
      const all = sameSelectorDecls(site, rule);
      if (all.some((x) => x.prop === d.prop && /\d(s|d|l)vh\b/.test(x.value))) continue;
      add({ id: 'L5', level: 'WARN', file: rule.file, line: d.line, anchors: [rule.line], message: `${d.prop}: ${d.value} on ${where(rule)}`, fix: `add ${d.prop}: ${m[1]}svh after it (vh jumps on phones when the address bar moves)` });
    }
  }
  for (const f of site.docs) {
    for (const el of f.doc.elements) {
      const cls = classesOf(el).map((c) => tw(c).base);
      const vh = cls.find((c) => /^(min-)?h-screen$/.test(c));
      if (vh && !cls.some((c) => /^(min-)?h-(svh|dvh|lvh)$/.test(c))) add({ id: 'L5', level: 'WARN', file: f, line: el.line, message: `${vh} (100vh)`, fix: `use ${vh.replace('screen', 'svh')} (vh jumps on phones when the address bar moves)` });
    }
  }

  // L6 · a card inside a card
  const cardClasses = new Set();
  for (const rule of site.rules) {
    if (!rule.selectors || rule.selectors.length !== 1) continue;
    const m = /^\.([\w-]+)$/.exec(rule.selectors[0].trim());
    if (!m) continue;
    const all = sameSelectorDecls(site, rule);
    const edge = all.some((d) => (/^border$/.test(d.prop) && !/^(none|0)\b/.test(d.value.trim())) || (d.prop === 'box-shadow' && !/^none$/.test(d.value.trim())));
    const round = all.some((d) => d.prop === 'border-radius' && !/^0(px)?$/.test(d.value.trim()));
    if (edge && round) cardClasses.add(m[1]);
  }
  const SMALL = /badge|tag|chip|pill|avatar|btn|button|input|field|select|toggle|switch|thumb|icon|kbd|code|logo|alert|toast/i;
  const isCard = (el) => {
    const cls = classesOf(el);
    if (cls.some((c) => cardClasses.has(c))) return cls.find((c) => cardClasses.has(c));
    const b = cls.map((c) => tw(c));
    const edge = b.some(({ base, variants }) => !variants.length && (/^border(-2|-\[[^\]]+\])?$/.test(base) || /^shadow(-(sm|md|lg|xl|2xl))?$/.test(base)));
    const round = b.some(({ base, variants }) => !variants.length && /^rounded(-(sm|md|lg|xl|2xl|3xl|\[[^\]]+\]))?$/.test(base));
    return edge && round ? cls.slice(0, 3).join(' ') : null;
  };
  for (const f of site.docs) {
    const seen = new Set();
    for (const el of f.doc.elements) {
      if (!/^(div|article|section|li|aside|figure|blockquote|details)$/.test(el.tag) || SMALL.test(el.attrs.class || '')) continue;
      const inner = isCard(el);
      if (!inner) continue;
      let outer = null;
      for (let n = el.parent; n && n.type === 'el'; n = n.parent) { const o = isCard(n); if (o) { outer = o; break; } }
      if (!outer) continue;
      const key = `${outer}|${inner}`;
      if (seen.has(key)) continue;
      seen.add(key);
      add({ id: 'L6', level: 'WARN', file: f, line: el.line, message: `a card inside a card (${inner} inside ${outer})`, fix: 'one surface per level: drop the inner border and shadow, separate with space or a rule' });
    }
  }

  // L7 · too many radii and shadows
  const radii = new Map();
  const shadows = new Map();
  const radiusKey = (v) => {
    const px = toPx(v);
    if (px != null) return px === 0 ? null : `${+px.toFixed(2)}px`;
    if (/^(50%|100%|inherit|initial|unset)$/.test(v)) return null;
    return v;
  };
  for (const rule of site.rules) {
    for (const d of rule.decls) {
      if (/^border(-(top|bottom|start|end)-(left|right|start|end))?-radius$/.test(d.prop)) {
        for (const part of splitTop(resolveVars(site, d.value).split('/')[0], ' ')) {
          const px = toPx(part);
          if (px != null && px >= 999) continue;
          const k = radiusKey(part.trim());
          if (k && !radii.has(k)) radii.set(k, { file: rule.file, line: d.line, text: part.trim() });
        }
      }
      if (d.prop === 'box-shadow' && !rule.selectors?.some((s) => /:focus/.test(s))) {
        const v = resolveVars(site, d.value).replace(/\s+/g, ' ').trim().toLowerCase();
        if (/^(none|inherit|initial|unset)$/.test(v) || /^(inset )?0 0 0 \S+ [^,]+$/.test(v)) continue;
        if (!shadows.has(v)) shadows.set(v, { file: rule.file, line: d.line, text: d.value });
      }
    }
  }
  const TW_R = { rounded: '4px', 'rounded-sm': '2px', 'rounded-md': '6px', 'rounded-lg': '8px', 'rounded-xl': '12px', 'rounded-2xl': '16px', 'rounded-3xl': '24px' };
  for (const f of site.docs) {
    for (const el of f.doc.elements) {
      for (const c of classesOf(el)) {
        const { base } = tw(c);
        const r = TW_R[base] || (/^rounded-\[(.+)\]$/.exec(base)?.[1] ?? null);
        if (r) { const k = radiusKey(r); if (k && !radii.has(k)) radii.set(k, { file: f, line: el.line, text: base }); }
        if (/^shadow(-(sm|md|lg|xl|2xl|inner))?$/.test(base) && !shadows.has(base)) shadows.set(base, { file: f, line: el.line, text: base });
      }
    }
  }
  if (radii.size > 3) { const at = [...radii.values()][3]; add({ id: 'L7', level: 'WARN', file: at.file, line: at.line, message: `${radii.size} different corner radii (${[...radii.values()].map((r) => r.text).slice(0, 6).join(', ')})`, fix: 'use one radius per nesting level (from the tokens), three at most' }); }
  if (shadows.size > 2) { const at = [...shadows.values()][2]; add({ id: 'L7', level: 'WARN', file: at.file, line: at.line, message: `${shadows.size} different box-shadow recipes`, fix: 'use one shadow (two at most), from the tokens' }); }
}

// ---------- L8 to L10 ----------

const MEDIA = (e) => /^(img|picture|video|svg|canvas|iframe)$/.test(e.tag);
const hasMedia = (el) => MEDIA(el) || [...walkEls(el)].some(MEDIA);
const hasHeadAndText = (el) => { const d = [...walkEls(el)]; return d.some((x) => /^h[2-4]$/.test(x.tag)) && d.some((x) => x.tag === 'p'); };

function checkMore(site, add) {
  const stickies = [];
  for (const rule of site.rules) {
    if (rule.token || rule.keyframes || !rule.selectors) continue;
    const decls = sameSelectorDecls(site, rule);
    // L8 · a one-sided accent bar on a rounded box (border-left/right, or an inset side shadow)
    const side = rule.decls.find((d) => {
      if (/^border-(left|right|inline-start|inline-end)$/.test(d.prop)) {
        const w = /(^|\s)([\d.]+)(px|rem|em)\b/.exec(d.value);
        const px = w ? toPx(`${w[2]}${w[3]}`) : 0;
        return px >= 2 && !/\b(none|transparent)\b/.test(d.value);
      }
      if (d.prop === 'box-shadow') {
        return splitTop(resolveVars(site, d.value)).some((l) => {
          if (!/\binset\b/.test(l)) return false;
          const n = l.replace(/\binset\b/, ' ').replace(/(rgba?|hsla?|oklch|var|color-mix)\([^)]*\)/g, ' ').match(/-?[\d.]+(px|rem|em)?/g) || [];
          const [x, y, blur = '0'] = n.map((v) => toPx(v) ?? parseFloat(v));
          return Math.abs(x) >= 2 && +y === 0 && +blur === 0;
        });
      }
      return false;
    });
    const rounded = decls.some((d) => /^border-(top-|bottom-)?(left-|right-)?radius$|^border-radius$/.test(d.prop) && !/^0(px)?$/.test(d.value.trim()));
    if (side && rounded && !rule.selectors.some((s) => /:focus|\[aria-current|\.active|\.is-active|\.current/.test(s))) {
      add({ id: 'L8', level: 'WARN', file: rule.file, line: side.line, anchors: [rule.line], message: `one-sided accent bar (${side.prop}: ${side.value}) on a rounded box: ${where(rule)}`, fix: 'drop the side bar; give the box an even hairline, a tint, or no box at all' });
    }
    // L9 · two sticky bars at top: 0
    const pos = decls.find((d) => d.prop === 'position' && /^sticky$/.test(d.value.trim()));
    const top = decls.find((d) => (d.prop === 'top' || d.prop === 'inset-block-start') && /^0(px|rem)?$/.test(d.value.trim()));
    if (pos && top && !rule.selectors.some((s) => /(^|[\s>.])(th|thead|tr|td|caption|table)\b/.test(s)) && !stickies.some((x) => x.rule.selector === rule.selector && x.rule.file === rule.file)) stickies.push({ rule, d: pos });
  }
  if (stickies.length >= 2) {
    const [a, b] = stickies;
    add({ id: 'L9', level: 'WARN', file: b.rule.file, line: b.d.line, anchors: [b.rule.line], message: `two sticky bars at top: 0 (${where(a.rule)} and ${where(b.rule)}): one slides under the other`, fix: 'stick the second one below the first: top: var(--header-height), or stick only one' });
  }

  // L10 · three or more image/text split sections in a row
  for (const f of site.docs) {
    const parents = new Set(f.doc.elements.filter((e) => e.tag === 'section').map((e) => e.parent));
    for (const parent of parents) {
      let run = [];
      const flush = () => {
        if (run.length >= 3) add({ id: 'L10', level: 'WARN', file: f, line: run[2].line, message: `${run.length} picture-and-text split sections in a row`, fix: 'break the rhythm: a full-width picture, a table, a quote set large, or two sections merged' });
        run = [];
      };
      for (const sec of childEls(parent)) {
        if (sec.tag !== 'section') { flush(); continue; }
        let box = sec;
        while (childEls(box).length === 1) box = childEls(box)[0];
        const kids = childEls(box).filter((k) => !/^(h2|h3)$/.test(k.tag) || true);
        const split = kids.length === 2 && ((hasMedia(kids[0]) && !hasHeadAndText(kids[0]) && hasHeadAndText(kids[1])) || (hasMedia(kids[1]) && !hasHeadAndText(kids[1]) && hasHeadAndText(kids[0])));
        if (split) run.push(sec); else flush();
      }
      flush();
    }
  }
}
