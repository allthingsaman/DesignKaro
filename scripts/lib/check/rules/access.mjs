// A · Access (all Floor: allows never apply)
import { classesOf, tw } from '../context.mjs';
import { textOf, childEls, closest, walkEls, isDynamic, matchSelector } from '../html.mjs';
import { where } from './colour.mjs';

export const group = 'A';

const named = (el) => ['aria-label', 'aria-labelledby', 'title'].some((a) => el.attrs[a] !== undefined && (el.dyn.has(a) || el.attrs[a].trim()));
const isInteractive = (el) => (el.tag === 'a' && el.attrs.href !== undefined) || el.tag === 'button' || el.tag === 'select' || el.tag === 'textarea' || el.tag === 'summary'
  || (el.tag === 'input' && (el.attrs.type || '').toLowerCase() !== 'hidden') || (el.attrs.tabindex !== undefined && el.attrs.tabindex !== '-1');

// Strip pseudo-classes to compare "selector families": .btn:hover:focus -> .btn
const familyOf = (sel) => sel.replace(/::?[\w-]+(\((?:[^()]|\([^()]*\))*\))?/g, '').replace(/\s+/g, ' ').trim();

// A selector family that only matches programmatic focus targets: <main>, headings, or elements
// that all carry tabindex="-1" (focus moved there by script, never by Tab).
function focusTargetOnly(site, fam) {
  if (/^(main|#main|#content|h[1-6]|\[tabindex=["']?-1["']?\]|\[role=["']?main["']?\])$/.test(fam)) return true;
  const hits = [];
  for (const f of site.docs) for (const el of f.doc.elements) if (matchSelector(el, fam) === true) hits.push(el);
  return hits.length > 0 && hits.every((el) => el.attrs.tabindex === '-1' || el.tag === 'main');
}

export function check(site, add) {
  checkMore(site, add);
  const fvRules = site.rules.filter((r) => r.selectors?.some((s) => /focus-visible/.test(s)) || r.context.some((c) => /focus-visible/.test(c)));
  const twFocus = site.docs.some((f) => f.doc.elements.some((e) => classesOf(e).some((c) => /(^|:)focus-visible:/.test(c))));
  const hasFV = fvRules.length > 0 || twFocus;
  const globalFV = fvRules.some((r) => r.selectors.some((s) => /^(\*|:where\([^)]*\)|:is\([^)]*\)|a|button|html|body)?\s*:focus-visible$/.test(s.trim()) || /^:focus-visible$/.test(familyOf(s) + ':focus-visible')));
  const fvFamilies = new Set(fvRules.flatMap((r) => r.selectors.map(familyOf)));

  // A1 · no focus-visible style anywhere
  // unknown with no stylesheet read, or when only server-template partials are checked (the page's
  // focus styles live with its layout)
  const partialsOnly = !site.pages.length && site.docs.every((f) => f.template);
  if (!hasFV && site.hasCss && !partialsOnly) {
    for (const f of site.docs) {
      const el = f.doc.elements.find(isInteractive);
      if (el) { add({ id: 'A1', level: 'FAIL', file: f, line: el.line, message: 'links and buttons but no :focus-visible style anywhere', fix: 'add a clear focus ring: :focus-visible { outline: 2px solid var(--focus); outline-offset: 2px }' }); break; }
    }
  }

  // A2 · outline removed without a replacement
  for (const rule of site.rules) {
    const d = rule.decls.find((x) => (x.prop === 'outline' && /^(none|0(px)?)(\s|$)/.test(x.value.trim())) || (x.prop === 'outline-style' && /^none$/.test(x.value.trim())) || (x.prop === 'outline-width' && /^0(px)?$/.test(x.value.trim())));
    if (!d) continue;
    if (rule.selectors?.some((s) => /:not\(\s*:focus-visible\s*\)/.test(s))) continue;
    if (rule.selectors?.every((s) => /focus-visible/.test(s))) {
      if (rule.decls.some((x) => /^(box-shadow|border(-color)?|background(-color)?|text-decoration)$/.test(x.prop))) continue;
    }
    const replaced = rule.selectors?.every((s) => {
      const fam = familyOf(s);
      if (focusTargetOnly(site, fam)) return true;
      if (fvFamilies.has(fam)) return true;
      if (/:focus\b/.test(s)) return rule.decls.some((x) => /^(box-shadow|border(-color)?|outline-offset|background(-color)?|text-decoration)$/.test(x.prop) && x !== d);
      return globalFV;
    });
    if (replaced) continue;
    add({ id: 'A2', level: 'FAIL', file: rule.file, line: d.line, anchors: [rule.line], message: `outline removed on ${where(rule)} with no :focus-visible replacement`, fix: 'keep the outline, or add a visible :focus-visible style for the same selector' });
  }
  for (const f of site.docs) {
    for (const el of f.doc.elements) {
      const cls = classesOf(el);
      const off = cls.find((c) => /^outline-(none|hidden|0)$/.test(tw(c).base) && (!tw(c).variants.length || tw(c).variants.every((v) => v === 'focus')));
      if (!off) continue;
      if (cls.some((c) => /(^|:)focus(-visible)?:(ring|outline-(?!none|hidden|0)|border|shadow|underline|bg-)/.test(c))) continue;
      add({ id: 'A2', level: 'FAIL', file: f, line: el.line, message: `${off} with no focus replacement`, fix: 'add focus-visible:ring-2 (or an outline) so keyboard users see where they are' });
    }
  }

  for (const f of site.docs) {
    const els = f.doc.elements;
    const isDoc = f.isDocument;

    // A3 · images without alt, icon-only links without a name
    for (const el of els) {
      if (el.tag === 'img' && el.attrs.alt === undefined && !el.dynamic && !/^(presentation|none)$/.test(el.attrs.role || '')) add({ id: 'A3', level: 'FAIL', file: f, line: el.line, message: `<img> without alt${el.attrs.src ? ` (${el.attrs.src.slice(0, 40)})` : ''}`, fix: 'describe the image in alt="…", or alt="" if it is only decoration' });
      if (el.tag === 'input' && (el.attrs.type || '').toLowerCase() === 'image' && el.attrs.alt === undefined) add({ id: 'A3', level: 'FAIL', file: f, line: el.line, message: '<input type="image"> without alt', fix: 'add alt="…" naming the action' });
      if ((el.tag === 'a' && el.attrs.href !== undefined) || el.tag === 'button') {
        const kids = childEls(el);
        if (!kids.length || textOf(el) || named(el) || isDynamic(el) || el.attrs['aria-hidden'] === 'true') continue;
        if (kids.every((k) => k.tag === 'svg' || /Icon$/.test(k.rawTag || '') || f.iconNames.has(k.rawTag)) && !kids.some((k) => named(k) || childEls(k).some((c) => c.tag === 'title'))) {
          add({ id: 'A3', level: 'FAIL', file: f, line: el.line, message: `icon-only <${el.tag}> with no name`, fix: 'add aria-label="…" saying where it goes or what it does' });
        }
      }
    }

    // A4 · lang, viewport, title
    const html = els.find((e) => e.tag === 'html');
    if (html && (isDoc || f.mode === 'jsx') && (html.attrs.lang === undefined || (!html.dyn.has('lang') && !html.attrs.lang.trim()))) add({ id: 'A4', level: 'FAIL', file: f, line: html.line, message: '<html> without lang', fix: 'add the page language: <html lang="en">' });
    if (isDoc && f.kind === 'html') {
      const head = els.find((e) => e.tag === 'head');
      const vp = els.find((e) => e.tag === 'meta' && /^viewport$/i.test(e.attrs.name || ''));
      if (!vp) add({ id: 'A4', level: 'FAIL', file: f, line: head ? head.line : 1, message: 'no <meta name="viewport">', fix: 'add <meta name="viewport" content="width=device-width, initial-scale=1">' });
      else if (/user-scalable\s*=\s*(no|0)\b|maximum-scale\s*=\s*1(\.0*)?(?![\d.])/i.test(vp.attrs.content || '')) add({ id: 'A4', level: 'FAIL', file: f, line: vp.line, message: `the viewport turns off zoom (${(vp.attrs.content || '').trim()})`, fix: 'remove user-scalable=no and maximum-scale=1: people must be able to zoom' });
      const title = els.find((e) => e.tag === 'title');
      if (!title || !textOf(title)) add({ id: 'A4', level: 'FAIL', file: f, line: title ? title.line : head ? head.line : 1, message: title ? 'empty <title>' : 'no <title>', fix: 'add a <title> naming the page and the site' });
    }

    // A5 · one h1, no skipped levels (pages only: a component is part of a page)
    if (isDoc) {
      const heads = els.filter((e) => /^h[1-6]$/.test(e.tag) && !closest(e, (x) => x.tag === 'template'));
      const h1s = heads.filter((e) => e.tag === 'h1');
      const main = els.find((e) => e.tag === 'main') || els.find((e) => e.tag === 'body');
      const shell = main && textOf(main).length < 80 && (f.scripts.length > 0 || f.jsRanges.length > 0);
      if (!h1s.length && !shell && !f.hasIncludes) { const body = els.find((e) => e.tag === 'body'); add({ id: 'A5', level: 'FAIL', file: f, line: body ? body.line : 1, message: 'no <h1> on the page', fix: 'give the page one <h1> saying what it is' }); }
      for (const h of h1s.slice(1)) add({ id: 'A5', level: 'FAIL', file: f, line: h.line, message: `a second <h1> ("${textOf(h).slice(0, 40)}")`, fix: 'keep one <h1>; make the others <h2>' });
      let prev = 0;
      for (const h of heads) {
        const lvl = +h.tag[1];
        if (prev && lvl > prev + 1) add({ id: 'A5', level: 'WARN', file: f, line: h.line, message: `heading jumps from h${prev} to h${lvl}`, fix: `use <h${prev + 1}> here (style it as you like)` });
        prev = lvl;
      }
    }

    // A6 · nameless links, buttons and fields
    const labelFor = new Set(els.filter((e) => e.tag === 'label' && e.attrs.for).map((e) => e.attrs.for));
    for (const el of els) {
      const isBtn = el.tag === 'button' || el.attrs.role === 'button';
      if ((el.tag === 'a' && el.attrs.href !== undefined) || isBtn) {
        if (textOf(el) || named(el) || isDynamic(el) || el.attrs['aria-hidden'] === 'true') continue;
        const kids = [...walkEls(el)];
        if (kids.some((k) => k.tag === 'img' && (k.attrs.alt?.trim() || k.dyn.has('alt')))) continue;
        if (kids.some((k) => k.tag === 'svg' || /Icon$/.test(k.rawTag || '') || f.iconNames.has(k.rawTag) || k.tag === 'img')) {
          if (kids.every((k) => k.tag !== 'img')) continue; // svg-only is A3
        }
        if (/^[A-Z]/.test(el.rawTag || '')) continue;
        add({ id: 'A6', level: 'FAIL', file: f, line: el.line, message: `<${el.tag}> with no text and no aria-label`, fix: 'put words in it, or aria-label="…" naming what it does' });
      }
      const fieldType = (el.attrs.type || 'text').toLowerCase();
      if ((el.tag === 'input' && !/^(hidden|submit|button|reset|image)$/.test(fieldType)) || el.tag === 'select' || el.tag === 'textarea') {
        if (named(el) || el.dynamic || el.dyn.has('id')) continue;
        if (el.attrs.id && labelFor.has(el.attrs.id)) continue;
        if (closest(el.parent, (x) => x.tag === 'label')) continue;
        add({ id: 'A6', level: 'FAIL', file: f, line: el.line, message: `<${el.tag}${el.tag === 'input' ? ` type="${fieldType}"` : ''}> with no label`, fix: 'add a <label for="…"> (a placeholder is not a label), or aria-label' });
      }
      if (el.tag === 'input' && /^(button)$/.test(fieldType) && !el.attrs.value?.trim() && !named(el)) add({ id: 'A6', level: 'FAIL', file: f, line: el.line, message: '<input type="button"> with no value', fix: 'add value="…" naming the action' });
    }

    // A7 · vague link text, untitled iframes
    for (const el of els) {
      if (el.tag === 'a' && !named(el)) {
        const t = textOf(el).toLowerCase().replace(/[^\p{L}\s]/gu, '').replace(/\s+/g, ' ').trim();
        if (/^(click here|here|read more|learn more|more)$/.test(t)) add({ id: 'A7', level: 'WARN', file: f, line: el.line, message: `link text "${textOf(el)}" says nothing on its own`, fix: 'name the destination: "Read the case study", "See the menu"' });
      }
      if (el.tag === 'iframe' && !el.attrs.title?.trim() && !el.dyn.has('title')) add({ id: 'A7', level: 'WARN', file: f, line: el.line, message: '<iframe> without title', fix: 'add title="…" saying what it shows' });
    }

    // A9 · links that go nowhere (href="#", "", javascript:void(0)), three or more on a page
    const dead = [];
    for (const el of els) {
      if (el.tag !== 'a' || el.attrs.href === undefined || el.dyn.has('href') || el.dynamic) continue;
      if (!/^\s*(#|javascript:\s*(void\s*\(?\s*0\s*\)?)?\s*;?)?\s*$/i.test(el.attrs.href)) continue;
      const scripted = Object.keys(el.attrs).some((k) => /^(onclick|onClick|@click|v-on:click|on:click|aria-controls|aria-expanded|aria-haspopup|data-(bs-)?toggle|data-action|hx-\w+|x-on:click)$/.test(k)) || el.attrs.role === 'button';
      if (!scripted) dead.push(el);
    }
    if (dead.length >= 3) {
      const all = [...new Set(dead.map((e) => (textOf(e) || e.attrs['aria-label'] || '…').slice(0, 24)))];
      const names = all.slice(0, 4).map((n) => `"${n}"`).join(', ');
      add({ id: 'A9', level: 'WARN', file: f, line: dead[0].line, message: `${dead.length} links go nowhere (href="#"): ${names}${all.length > 4 ? ', …' : ''}`, fix: 'link each one to its real page, or remove it; a control that runs script is a <button>' });
    }

    // A8 · main landmark, skip link
    if (isDoc) {
      if (!els.some((e) => e.tag === 'main' || e.attrs.role === 'main')) { const body = els.find((e) => e.tag === 'body'); add({ id: 'A8', level: 'WARN', file: f, line: body ? body.line : 1, message: 'no <main> landmark', fix: 'wrap the page content in <main id="main">' }); }
      const nav = els.find((e) => e.tag === 'nav' || e.attrs.role === 'navigation');
      if (nav && [...walkEls(nav)].filter((e) => e.tag === 'a').length >= 6) {
        const skip = els.some((e) => e.tag === 'a' && (e.attrs.href || '').startsWith('#') && (/skip/i.test(textOf(e)) || /skip/i.test(e.attrs.class || '')));
        if (!skip) add({ id: 'A8', level: 'WARN', file: f, line: nav.line, message: 'a long nav and no skip link', fix: 'add <a class="skip-link" href="#main">Skip to content</a> as the first thing in <body>' });
      }
    }
  }
}

// ---------- A10, A11 ----------

function checkMore(site, add) {
  // A10 · the launch layer: description, share image, favicon (full documents only; not Floor)
  const descs = new Map();
  for (const f of site.pages) {
    if (f.kind !== 'html') continue;
    const els = f.doc.elements;
    // only pages that carry their own text: not app shells or local tool screens
    const main = els.find((e) => e.tag === 'main') || els.find((e) => e.tag === 'body');
    // a template layout (base.html, application.html.erb, _Layout.cshtml) owns the <head> of every page
    // that extends it, while the h1 and the text live in those pages: judge the layout's head
    const layout = f.hasIncludes && els.some((e) => e.tag === 'head');
    if (!layout && (!main || textOf(main).replace(/\u2063/g, '').length < 200 || !els.some((e) => e.tag === 'h1'))) continue;
    const head = els.find((e) => e.tag === 'head');
    const meta = (k, v) => els.find((e) => e.tag === 'meta' && (e.attrs[k] || '').toLowerCase() === v);
    const missing = [];
    const desc = meta('name', 'description');
    if (!desc || !(desc.attrs.content || '').trim()) missing.push('a meta description');
    else if (!/⁣/.test(desc.attrs.content)) {
      const k = desc.attrs.content.trim().toLowerCase();
      if (descs.has(k)) add({ id: 'A10', level: 'WARN', file: f, line: desc.line, message: `the same meta description as ${descs.get(k).rel}`, fix: 'write a description for each page: what this page holds, in a sentence' });
      else descs.set(k, f);
    }
    const og = meta('property', 'og:image') || meta('name', 'og:image');
    if (!og) missing.push('og:image');
    else if (!meta('property', 'og:image:alt') && !meta('name', 'og:image:alt')) missing.push('og:image:alt');
    if (!els.some((e) => e.tag === 'link' && /\bicon\b/i.test(e.attrs.rel || ''))) missing.push('a favicon link');
    if (missing.length) add({ id: 'A10', level: 'WARN', file: f, line: head ? head.line : 1, message: `launch layer is missing ${missing.join(', ')}`, fix: 'add <meta name="description">, <meta property="og:image"> with og:image:alt, and <link rel="icon">' });
  }

  // A11 · a focus ring that fades in
  for (const rule of site.rules) {
    for (const d of rule.decls) {
      if (d.prop !== 'transition' && d.prop !== 'transition-property') continue;
      const m = /(^|[\s,])(outline(-offset|-color|-width)?)\b/.exec(d.value);
      if (m) add({ id: 'A11', level: 'WARN', file: rule.file, line: d.line, anchors: [rule.line], message: `the focus ring fades in (transition on ${m[2]}) in ${where(rule)}`, fix: 'show the focus ring at once: take outline out of the transition' });
    }
  }
}
