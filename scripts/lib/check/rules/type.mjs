// F · Fonts and type
import { parseFamilies, fontShorthandFamily, isGenericFamily, isSystemFamily, isIconFamily, isMonoFamily, aiFace, minFontPx, toPx, splitTop } from '../values.mjs';
import { resolveVars, tw, classesOf, sameSelectorDecls } from '../context.mjs';
import { textOf, prevEl, matchSelector, closest, stripPseudo, childEls, walkEls, textBlocks } from '../html.mjs';
import { where } from './colour.mjs';
import { loadLooks, findLook } from '../../looks.mjs';

export const group = 'F';

// Font CSS URLs (Google Fonts, Bunny Fonts, Fontshare) -> [{ family, styles }]
export function fontUrlFamilies(url) {
  const out = [];
  let u = url.replace(/&amp;/g, '&');
  if (/fonts\.(googleapis|bunny)\.(com|net)\/css2?/i.test(u)) {
    const q = u.split('?')[1] || '';
    for (const part of q.split('&')) {
      const [k, v] = part.split('=');
      if (k !== 'family' || !v) continue;
      for (const fam of decodeURIComponent(v).split('|')) {
        const [name, spec = ''] = fam.split(':');
        const family = name.replace(/\+/g, ' ').trim();
        let styles = 1;
        if (spec.includes('@')) {
          const tuples = spec.split('@')[1].split(';').filter(Boolean);
          styles = tuples.length || 1;
        } else if (spec) styles = spec.split(',').filter(Boolean).length || 1;
        if (family) out.push({ family, styles });
      }
    }
  } else if (/api\.fontshare\.com/i.test(u)) {
    const re = /f\[\]=([^&]+)/g;
    let m;
    while ((m = re.exec(u))) {
      const [name, w = ''] = decodeURIComponent(m[1]).split('@');
      out.push({ family: name.replace(/[-+]/g, ' ').trim(), styles: w ? w.split(',').length : 1 });
    }
  }
  return out;
}

const FONT_URL = /https?:\/\/(?:fonts\.(?:googleapis\.com|bunny\.net)\/css2?|api\.fontshare\.com\/v2\/css)[^"'\s)<>]*/gi;

// Every font source on the site, in order: { family, file, line, primary, mono, kind, styles?, url?, decl? }
function fontSources(site) {
  const out = [];
  for (const [fi, f] of site.files.entries()) {
    const seen = new Set();
    const pushUrl = (url, line) => {
      if (seen.has(url + line)) return;
      seen.add(url + line);
      const fams = fontUrlFamilies(url);
      if (!fams.length) return;
      out.push({ kind: 'url', url, file: f, fi, line, families: fams });
      for (const x of fams) out.push({ kind: 'family', family: x.family, file: f, fi, line, primary: true, mono: isMonoFamily(x.family) });
    };
    let m;
    FONT_URL.lastIndex = 0;
    while ((m = FONT_URL.exec(f.src))) pushUrl(m[0], f.lineOf(m.index));
    // next/font
    const nf = /import\s*\{([^}]*)\}\s*from\s*['"]next\/font\/google['"]/g;
    while ((m = nf.exec(f.src))) {
      for (const name of m[1].split(',').map((s) => s.trim().split(/\s+as\s+/)[0]).filter(Boolean)) {
        out.push({ kind: 'family', family: name.replace(/_/g, ' '), file: f, fi, line: f.lineOf(m.index), primary: true, mono: isMonoFamily(name) });
      }
    }
    for (const ff of f.fontFaces) {
      const d = ff.decls.find((x) => x.prop === 'font-family');
      if (d) {
        const fam = parseFamilies(d.value)[0];
        if (fam) out.push({ kind: 'family', family: fam, file: f, fi, line: ff.line, primary: true, mono: isMonoFamily(fam), fontFace: ff });
      }
    }
    for (const rule of f.rules) {
      for (const d of rule.decls) {
        let value = null;
        if (d.prop === 'font-family' || (d.prop.startsWith('--') && /^--(font|ff|family|typeface)/i.test(d.prop))) value = d.value;
        else if (d.prop === 'font') value = fontShorthandFamily(d.value);
        if (!value) continue;
        const fams = parseFamilies(resolveVars(site, value));
        if (!fams.length) continue;
        const primary = fams[0];
        const mono = fams.some((x) => x.toLowerCase() === 'monospace' || x.toLowerCase() === 'ui-monospace') || isMonoFamily(primary);
        out.push({ kind: 'family', family: primary, file: f, fi, line: d.line, primary: true, mono, decl: d, rule });
      }
    }
  }
  return out.sort((a, b) => a.fi - b.fi || a.line - b.line);
}

// Selectors for labels, captions, controls and metadata: small sizes are fine there (F3 WARN skips them)
const LABELISH = /(^|[\s>.#_-])(small|figcaption|caption|label|labels|th|thead|button|btn|badge|tag|tags|chip|pill|eyebrow|kicker|overline|nav|navbar|menu|tab|tabs|breadcrumbs?|tooltip|toast|code|pre|kbd|price|weight|meta|date|time|byline|author|avatar|error|hint|help|counter|count|legal|copyright|fineprint|footnote|disclaimer|logo|brand|input|select|textarea|form|field|option|stat|stats|sup|sub|icon|note|notes|status)\b/i;

// Is `sel` (ending in p/li/body/main) reading text? Bare, or inside page and content containers;
// text inside a named component (.card p, .int-head p) is too uncertain to FAIL.
const CONTENT_CLASS = /^\.(prose|content|article[\w-]*|post[\w-]*|entry[\w-]*|copy|text|body|page|container|wrap[\w-]*|main|story|blog[\w-]*|rich-?text|markdown|longform|reading)$/;
function readingContext(sel) {
  const anc = sel.replace(/(body|p|li|main)$/, '').replace(/>/g, ' ').trim().split(/\s+/).filter(Boolean);
  return anc.every((a) => /^(html|:root|body|main|article|section|div|ul|ol)$/.test(a) || CONTENT_CLASS.test(a) || /^(main|article|section)(\.[\w-]+|#[\w-]+)+$/.test(a));
}

const norm = (fam) => fam.toLowerCase().replace(/\s+(var|variable|vf)$/i, '').replace(/variable$/i, '').trim();

export function check(site, add) {
  const sources = fontSources(site);
  const showsCode = site.docs.some((f) => f.doc.elements.some((e) => /^(code|pre|kbd|samp)$/.test(e.tag)))
    || site.rules.some((r) => r.selectors?.some((s) => /(^|[\s>,])(code|pre|kbd|samp)\b/.test(s)));

  // F1 · more than two families
  const fams = new Map();
  for (const s of sources) {
    if (s.kind !== 'family') continue;
    const f = s.family;
    if (isGenericFamily(f) || isIconFamily(f) || /^(var\(|inherit)/i.test(f)) continue;
    if (/^(-apple-system|system-ui|blinkmacsystemfont)$/i.test(f)) continue;
    if (s.mono && showsCode) continue;
    if (isSystemFamily(f) && s.mono) continue;
    const k = norm(f);
    if (!fams.has(k)) fams.set(k, s);
  }
  if (fams.size > 2) {
    const list = [...fams.values()];
    const third = list[2];
    add({ id: 'F1', level: 'FAIL', file: third.file, line: third.line, message: `${fams.size} font families: ${list.map((x) => x.family).join(', ')}`,
      fix: 'keep two: one for headings and one for text (a monospace for code does not count)' });
  }

  // F2 · an AI-default face as a main face
  const reported = new Set();
  for (const s of sources) {
    if (s.kind !== 'family') continue;
    const face = aiFace(s.family);
    if (!face || reported.has(face)) continue;
    // a mono face counts only as the body or display face (body, headings, --font-body / --font-display)
    if (/mono/i.test(face) && !((s.rule && s.rule.selectors?.some((x) => /^(body|html|:root|h[1-3])$/.test(x.trim())) && !(s.decl && s.decl.prop.startsWith('--'))) || (s.decl && /^--(font|ff)-?(body|display|sans|serif|heading|base|text|main)$/i.test(s.decl.prop)))) continue;
    reported.add(face);
    add({ id: 'F2', level: 'WARN', file: s.file, line: s.line, anchors: s.rule ? [s.rule.line] : [],
      message: `${face} as a main face`, fix: `pick a pairing from the look; if ${face} is the client's brand font, keep it with "dk-allow F2: <why>"` });
  }

  // F3 · body text under 16px
  let base = 16;
  let htmlSize = null;
  for (const rule of site.rules) {
    if (!rule.selectors?.some((s) => /^(html|:root)$/.test(s.trim())) || rule.context.length) continue;
    for (const d of rule.decls) {
      if (d.prop !== 'font-size') continue;
      const v = resolveVars(site, d.value).trim();
      const pc = /^([\d.]+)%$/.exec(v);
      const px = pc ? (parseFloat(pc[1]) / 100) * 16 : toPx(v, 16);
      if (px) { base = px; htmlSize = { rule, d, px }; }
    }
  }
  const BODYISH = /(^|[\s>])(body|p|li|main)$/;
  const SMALLISH = /(^|[\s>])(small|figcaption|label|th)$|\.caption$/;
  const SIDE = /(^|[\s>.#-])(footer|aside|nav|small|figcaption|caption|meta|note|notes|legal|label|table|th|td|badge|tag|tags|eyebrow|kicker|fine|fineprint|footnote|disclaimer|copyright|byline|credit|credits|breadcrumb|breadcrumbs|tooltip|toast|button|btn|chip|pill|code|pre|form|dropdown|menu|sidebar)\b/i;
  let bodySet = false;
  const failed = new Set();
  const small = [];
  for (const rule of site.rules) {
    if (rule.token || rule.keyframes || rule.inline || rule.context.some((c) => /print/.test(c))) continue;
    for (const d of rule.decls) {
      let size = null;
      if (d.prop === 'font-size') size = d.value;
      else if (d.prop === 'font') { const m = /(?:^|\s)([\d.]+(?:px|rem|em|pt)|clamp\([^)]*\))(?:\s*\/|\s)/.exec(d.value); size = m ? m[1] : null; }
      if (!size) continue;
      const px = minFontPx(resolveVars(site, size), base);
      if (px != null && px < 16) small.push({ rule, d, px });
      for (const sel of rule.selectors || []) {
        const s = sel.replace(/::?[\w-]+(\([^)]*\))?/g, '').trim();
        if (/^body$/.test(s) && px != null && px >= 16) bodySet = true;
        if (BODYISH.test(s) && readingContext(s) && !SIDE.test(s.replace(/(body|p|li|main)$/, ''))) {
          if (px != null && px < 16) {
            failed.add(rule);
            add({ id: 'F3', level: 'FAIL', file: rule.file, line: d.line, anchors: [rule.line], message: `body text at ${+px.toFixed(1)}px in ${where(rule)}`, fix: 'set body text at 16px (1rem) or more; small sizes are for captions and labels only' });
            break;
          }
        } else if (SMALLISH.test(s) && px != null && px < 13) {
          failed.add(rule);
          add({ id: 'F3', level: 'FAIL', file: rule.file, line: d.line, anchors: [rule.line], message: `caption text at ${+px.toFixed(1)}px in ${where(rule)}`, fix: 'keep captions and labels at 13px or more' });
          break;
        }
      }
    }
  }
  // Small text outside reading containers (card text, footer paragraphs): WARN, and only on sites
  // whose pages carry their own text (marketing pages), never on app shells filled by a script.
  const readingSite = site.pages.some((pg) => {
    const main = pg.doc.elements.find((e) => e.tag === 'main') || pg.doc.elements.find((e) => e.tag === 'body');
    return main && textOf(main).length >= 200;
  });
  if (readingSite) {
    for (const { rule, d, px } of small) {
      // 13px is the caption size the spec allows: a paragraph set at 13px reads as a caption
      if (failed.has(rule) || (px >= 13 && px < 14)) continue;
      const sel = (rule.selectors || []).find((sl) => {
        const s = stripPseudo(sl).trim();
        if (!s || /[()]/.test(s) || LABELISH.test(s)) return false;
        const last = s.split(/[\s>+~]+/).pop();
        const tag = /^[a-z][\w-]*/i.exec(last)?.[0]?.toLowerCase();
        if (tag && !/^(p|li|dd|blockquote)$/.test(tag)) return false;
        // it must style real reading text on the pages: a paragraph or list item of 40+ characters
        return site.docs.some((f) => f.doc.elements.some((e) => /^(p|li|dd|blockquote)$/.test(e.tag) && matchSelector(e, sl) === true && textOf(e).length >= 40));
      });
      if (!sel) continue;
      add({ id: 'F3', level: 'WARN', file: rule.file, line: d.line, anchors: [rule.line], message: `small text: ${+px.toFixed(1)}px in ${where(rule)}`, fix: 'set reading text at 16px or more; keep smaller sizes for captions and labels (13px at least)' });
    }
  }
  if (htmlSize && htmlSize.px < 16 && !bodySet) {
    add({ id: 'F3', level: 'FAIL', file: htmlSize.rule.file, line: htmlSize.d.line, message: `root font size ${+htmlSize.px.toFixed(1)}px makes body text small`, fix: 'leave html at 100% (16px), or set body to 1rem-equivalent 16px or more' });
  }
  for (const f of site.docs) {
    for (const el of f.doc.elements) {
      if (el.tag !== 'body' && el.tag !== 'p') continue;
      const small = classesOf(el).find((c) => /^text-(xs|sm)$/.test(c));
      if (!small) continue;
      const len = el.tag === 'body' ? Infinity : textOf(el).length;
      if (len >= (small === 'text-xs' ? 40 : 80)) add({ id: 'F3', level: 'FAIL', file: f, line: el.line, message: `body text set ${small} on <${el.tag}>`, fix: 'use text-base (16px) or larger for reading text' });
    }
  }

  // F4 · font-family outside the tokens
  for (const rule of site.rules) {
    if (rule.token || rule.keyframes) continue;
    for (const d of rule.decls) {
      let value = null;
      if (d.prop === 'font-family') value = d.value;
      else if (d.prop === 'font') value = fontShorthandFamily(d.value);
      if (!value || /var\(|\$/.test(value)) continue;
      const fams = parseFamilies(value);
      if (!fams.length || isGenericFamily(fams[0]) || /^(ui-|sfmono|-apple-system|system-ui|blinkmacsystemfont)/i.test(fams[0]) || isIconFamily(fams[0])) continue;
      add({ id: 'F4', level: 'WARN', file: rule.file, line: d.line, anchors: [rule.line], message: `font-family "${fams[0]}" set in ${where(rule)}, not from a token`, fix: 'name the face once in a token (--font-body, --font-display) and use var(--font-body) here' });
    }
  }

  // F5 · font-display
  for (const f of site.files) {
    for (const ff of f.fontFaces) {
      if (!ff.decls.some((d) => d.prop === 'font-display')) add({ id: 'F5', level: 'WARN', file: f, line: ff.line, message: '@font-face without font-display', fix: 'add font-display: swap so text shows while the font loads' });
    }
  }
  for (const s of sources) {
    if (s.kind !== 'url' || /fontshare/.test(s.url)) continue;
    if (!/[?&](amp;)?display=(swap|optional|fallback)/.test(s.url)) add({ id: 'F5', level: 'WARN', file: s.file, line: s.line, message: 'web font link without display=swap', fix: 'add &display=swap to the font URL' });
  }

  // F6 · weights and styles loaded
  let total = 0;
  let first = null;
  const counted = new Set();
  for (const s of sources) {
    if (s.kind === 'url') {
      if (counted.has(s.url)) continue;
      counted.add(s.url);
      for (const x of s.families) total += x.styles;
      first ||= s;
    } else if (s.fontFace) {
      total += 1;
      first ||= s;
    }
  }
  if (total > 4 && first) add({ id: 'F6', level: 'WARN', file: first.file, line: first.line, message: `${total} font weights and styles loaded`, fix: 'load four at most (for example 400, 400 italic, 600 for text and one display weight)' });

  // F7 · line length
  const MEASURE_SEL = /(^|[\s>])(p|article|\.prose|\.article[\w-]*|\.post-(content|body)|\.entry-content|\.blog-post|\.measure|\.copy|\.reading|\.longform)$/;
  let anyMeasure = false;
  const measurePx = (v) => {
    const vals = [];
    const fn = /^(min|clamp)\((.*)\)$/s.exec(v.trim());
    for (const a of fn ? splitTop(fn[2]) : [v]) {
      const m = /^([\d.]+)(ch|px|rem|em)$/.exec(a.trim());
      if (m) vals.push(m[2] === 'ch' ? { ch: +m[1] } : { px: m[2] === 'px' ? +m[1] : +m[1] * 16 });
    }
    return vals;
  };
  for (const rule of site.rules) {
    for (const d of rule.decls) {
      if (!/^(max-width|max-inline-size|width|inline-size)$/.test(d.prop)) continue;
      const vals = measurePx(resolveVars(site, d.value));
      if (vals.some((x) => (x.ch && x.ch <= 80) || (x.px && x.px <= 800))) anyMeasure = true;
      if (!/^(max-width|max-inline-size)$/.test(d.prop)) continue;
      const sel = rule.selectors?.find((s) => MEASURE_SEL.test(s.trim()));
      if (!sel) continue;
      const ch = vals.find((x) => x.ch)?.ch;
      const px = vals.find((x) => x.px)?.px;
      const isText = /(^|[\s>])(p|\.prose)$/.test(sel.trim());
      if (ch && ch > 75) add({ id: 'F7', level: 'WARN', file: rule.file, line: d.line, anchors: [rule.line], message: `text column ${d.value} wide in ${where(rule)} (over 75 characters a line)`, fix: 'cap reading text at 55–75 characters: max-width: 65ch' });
      else if (!ch && px && px > 800 && isText) add({ id: 'F7', level: 'WARN', file: rule.file, line: d.line, anchors: [rule.line], message: `text column ${d.value} wide in ${where(rule)} (about ${Math.round(px / 8.5)} characters a line)`, fix: 'cap reading text at 55–75 characters: max-width: 65ch' });
    }
  }
  if (!anyMeasure && site.hasCss) {
    for (const f of site.docs) {
      const long = f.doc.elements.find((e) => e.tag === 'p' && textOf(e).length >= 320);
      if (!long) continue;
      let measured = false;
      for (let n = long; n && n.type === 'el'; n = n.parent) if (classesOf(n).some((c) => /^(prose|max-w-(prose|xs|sm|md|lg|xl|2xl|3xl|\[\d+ch\]))$/.test(tw(c).base))) measured = true;
      if (!measured) add({ id: 'F7', level: 'WARN', file: f, line: long.line, message: 'long paragraphs with no reading width', fix: 'cap text columns at 55–75 characters: max-width: 65ch (or a measure token)' });
    }
  }

  checkMore(site, add);

  // F8 · eyebrow labels (styled uppercase, or capitals typed in the HTML) with wide letter-spacing
  const spacing = (v, fontPx) => {
    const m = /^(-?[\d.]+)(em|rem|px|ch)?$/.exec(v.trim());
    if (!m) return /^(wide|wider|widest)$/.test(v) ? 0.1 : 0;
    const x = parseFloat(m[1]);
    return m[2] === 'px' ? x / fontPx : m[2] === 'rem' ? (x * 16) / fontPx : m[2] === 'ch' ? x * 0.5 : x;
  };
  const styleOf = (el) => {
    let upper = false, fontPx = null, track = 0;
    const raw = [];
    for (const c of classesOf(el)) {
      const { base: b, variants } = tw(c);
      if (variants.length) continue;
      if (b === 'uppercase') upper = true;
      if (/^text-(xs|sm)$/.test(b)) fontPx = b === 'text-xs' ? 12 : 14;
      const t = /^tracking-(wide|wider|widest|\[([\d.]+)(em|rem|px)\])$/.exec(b);
      if (t) { if (t[2]) raw.push(`${t[2]}${t[3]}`); else track = Math.max(track, t[1] === 'wide' ? 0.025 : t[1] === 'wider' ? 0.05 : 0.1); }
    }
    for (const rule of site.rules) {
      if (rule.token || rule.keyframes || (rule.inline && rule.el !== el)) continue;
      const hit = rule.inline ? true : rule.selectors?.some((sl) => matchSelector(el, sl) === true);
      if (!hit) continue;
      for (const d of rule.decls) {
        if (d.prop === 'text-transform' && /uppercase/.test(d.value)) upper = true;
        if (d.prop === 'letter-spacing') raw.push(resolveVars(site, d.value));
        if (d.prop === 'font-size') { const px = minFontPx(resolveVars(site, d.value), base); if (px) fontPx = px; }
      }
    }
    for (const v of raw) track = Math.max(track, spacing(v, fontPx || 16));
    return { upper, track };
  };
  const typedCaps = (text) => /[A-Z]{2}/.test(text) && text === text.toUpperCase() && text.split(/\s+/).filter((w) => /[A-Z]/.test(w)).length >= 2;
  const OUTSIDE = (e) => /^(nav|a|button|label|th|thead|table|form|footer|abbr|select|option|summary)$/.test(e.tag) || classesOf(e).some((c) => /^(site-|navbar-|nav-|header-|footer-)?(logo|brand|wordmark)(-(text|name|mark|type|link))?$/.test(c));
  for (const f of site.docs) {
    const brows = new Map();
    for (const h of f.doc.elements) {
      if (!/^h[1-6]$/.test(h.tag)) continue;
      const p = prevEl(h);
      if (!p || !/^(span|p|div|small|strong|em|b|h5|h6)$/.test(p.tag)) continue;
      const text = textOf(p);
      if (!text || text.length > 40 || text.split(/\s+/).length > 6) continue;
      const st = styleOf(p);
      const upper = st.upper || (/[A-Z]/.test(text) && text === text.toUpperCase());
      if (upper && st.track >= 0.05) brows.set(p, 'above a heading');
    }
    // typed capitals, 2+ words, spaced out, labelling what follows (a logo strip, a list)
    for (const el of f.doc.elements) {
      if (brows.has(el) || !/^(span|p|div|small|strong|em|b|h5|h6)$/.test(el.tag) || closest(el, OUTSIDE)) continue;
      const text = textOf(el);
      if (!text || text.length > 40 || text.split(/\s+/).length > 6 || !typedCaps(text)) continue;
      if ((el.children || []).some((c) => c.type === 'el' && textOf(c) && !/^(span|strong|em|b)$/.test(c.tag))) continue;
      const sibs = (el.parent?.children || []).filter((c) => c.type === 'el');
      if (!sibs[sibs.indexOf(el) + 1]) continue;
      if (styleOf(el).track >= 0.05) brows.set(el, 'in spaced capitals');
    }
    if (brows.size >= 2) {
      for (const [p, where] of brows) add({ id: 'F8', level: 'WARN', file: f, line: p.line, message: `eyebrow label "${textOf(p)}" ${where} (${brows.size} on the page)`, fix: 'remove the spaced-capitals kicker; let the heading speak, or fold the word into it' });
    }
  }
}

// ---------- F9 to F18: chrome and craft (from the 2026 tell lists) ----------

const HEAD = /^h[12]$/;
const CODEISH = /(^|[\s>.#_-])(code|pre|kbd|samp|terminal|cli|shell|command|snippet|diff|log|console|repl|syntax|hljs|token|prompt)\b/i;
const LABELY = /(^|[\s>.#_-])(label|labels|caption|meta|eyebrow|kicker|overline|tag|tags|badge|chip|pill|price|prices|cost|stat|stats|number|num|count|date|time|nav|menu|th|small|figcaption|byline|note|index|step|counter|amount|sku|unit)\b/i;
const ARROW = /(?:→|›|»|↗|➜|⟶|➔|->|&rarr;)\s*$/;

function checkMore(site, add) {
  // a technical site (its look says so, or it shows real code) wears mono as its material
  const showsCode = site.docs.some((f) => f.doc.elements.some((e) => e.tag === 'pre') || f.doc.elements.filter((e) => e.tag === 'code').length >= 3);
  // A look with its own mono face (Graphite, Almanac, Sport…) sets measured figures in it on purpose.
  let lookHasMono = false;
  try { lookHasMono = !!(site.system?.look && findLook(loadLooks(), site.system.look)?.fonts?.mono); } catch { /* no looks file */ }
  const technical = showsCode || lookHasMono || /tech|developer|devtool|terminal|code|mono|engineer|data|lab|cli/i.test(`${site.system?.look || ''} ${site.system?.text?.match(/^\s*(look|feel|genre):.*$/gim)?.join(' ') || ''}`);
  const monoStack = (v) => { const fams = parseFamilies(resolveVars(site, v)); return fams.length > 0 && (fams.some((x) => /^(ui-)?monospace$/i.test(x)) || isMonoFamily(fams[0])); };
  // Is running text itself set in mono (a technical look)? Then mono labels are the material, not a costume.
  const bodyMono = site.rules.some((r) => r.selectors?.some((s) => /^(body|html|:root)$/.test(s.trim())) && r.decls.some((d) => d.prop === 'font-family' && monoStack(d.value)));

  // F9 · the two-tone headline: 1 to 3 words in a heading set apart by colour, weight or italic
  for (const f of site.docs) {
    for (const h of f.doc.elements) {
      if (!HEAD.test(h.tag)) continue;
      const all = textOf(h);
      if (!all || all.split(/\s+/).length < 3) continue;
      for (const k of h.children || []) {
        if (k.type !== 'el' || !/^(span|em|i|strong|b|mark)$/.test(k.tag)) continue;
        const t = textOf(k);
        const words = t.split(/\s+/).filter(Boolean).length;
        if (!words || words > 3 || t === all) continue;
        let why = k.tag === 'mark' ? 'a highlight' : (k.tag === 'em' || k.tag === 'i') ? 'italic' : null;
        for (const c of classesOf(k)) {
          const { base: b } = tw(c);
          if (/^(text-(?!xs|sm|base|lg|xl|\dxl|left|right|center|balance|pretty|wrap|nowrap)[\w-]+|bg-clip-text|bg-gradient-to-\w+|italic|font-(semibold|bold|extrabold|black))$/.test(b)) why ||= /italic/.test(b) ? 'italic' : /font-/.test(b) ? 'weight' : 'colour';
        }
        for (const rule of site.rules) {
          if (rule.token || rule.inline && rule.el !== k) continue;
          if (!rule.inline && !rule.selectors?.some((s) => matchSelector(k, s) === true)) continue;
          for (const d of rule.decls) {
            if (/^(color|-webkit-text-fill-color|background(-image|-clip)?)$/.test(d.prop)) why ||= 'colour';
            if (d.prop === 'font-style' && /italic|oblique/.test(d.value)) why ||= 'italic';
            if (d.prop === 'font-weight' && (parseInt(d.value, 10) >= 600 || /bold/.test(d.value))) why ||= 'weight';
          }
        }
        if (!why) continue;
        add({ id: 'F9', level: 'WARN', file: f, line: k.line, message: `two-tone headline: "${t}" set apart by ${why} in "${all.slice(0, 50)}"`, fix: 'set the whole heading one way: one colour, one weight, one style; break the line if a word needs weight' });
        break;
      }
    }
  }

  // F10 · monospace as costume: labels, prices, meta rows in mono on a look that is not technical
  if (!technical && !bodyMono) {
    const seen = new Set();
    for (const rule of site.rules) {
      if (rule.token || rule.keyframes || !rule.selectors) continue;
      const d = rule.decls.find((x) => (x.prop === 'font-family' || x.prop === 'font') && monoStack(x.prop === 'font' ? (fontShorthandFamily(x.value) || '') : x.value));
      if (!d) continue;
      const sel = rule.selectors.find((s) => LABELY.test(s) && !CODEISH.test(s));
      if (!sel || seen.has(sel)) continue;
      seen.add(sel);
      add({ id: 'F10', level: 'WARN', file: rule.file, line: d.line, anchors: [rule.line], message: `monospace on ${sel.length > 40 ? sel.slice(0, 37) + '…' : sel}, which is not code`, fix: 'set labels, prices and meta in the body face, a step smaller; keep mono for code' });
    }
    for (const f of site.docs) {
      for (const el of f.doc.elements) {
        if (!classesOf(el).includes('font-mono') || /^(code|pre|kbd|samp)$/.test(el.tag) || closest(el, (e) => /^(code|pre)$/.test(e.tag))) continue;
        if (CODEISH.test(el.attrs.class || '') || [...walkEls(el)].some((e) => /^(code|pre|kbd)$/.test(e.tag))) continue;
        add({ id: 'F10', level: 'WARN', file: f, line: el.line, message: `font-mono on <${el.tag}> "${textOf(el).slice(0, 30)}", which is not code`, fix: 'set labels, prices and meta in the body face, a step smaller; keep mono for code' });
        break;
      }
    }
  }

  for (const f of site.docs) {
    const els = f.doc.elements;
    // F11 · arrows glued to link and button text
    const arrows = els.filter((e) => (e.tag === 'a' || e.tag === 'button' || e.attrs.role === 'button') && ARROW.test(textOf(e)) && !closest(e.parent, (x) => x.tag === 'a' || x.tag === 'button'));
    if (arrows.length >= 2) add({ id: 'F11', level: 'WARN', file: f, line: arrows[0].line, message: `${arrows.length} links or buttons end in an arrow ("${textOf(arrows[0]).slice(0, 30)}", …)`, fix: 'let the words carry the action; drop the arrow, or keep one for the single "next" link' });

    // F12 · 01 / 02 / 03 markers outside an ordered list
    const nums = els.filter((e) => !childEls(e).length && /^(\/\s*)?0[1-9](\s*[./])?$/.test(textOf(e)) && !closest(e, (x) => /^(ol|table|time|code|pre)$/.test(x.tag)));
    if (nums.length >= 2) add({ id: 'F12', level: 'WARN', file: f, line: nums[0].line, message: `${nums.length} numbered markers (${nums.slice(0, 3).map((e) => textOf(e)).join(', ')}) outside an ordered list`, fix: 'if the order matters, use an <ol> and let the list number it; if it does not, drop the numbers' });

    // F13 · meta strings joined with middle dots, three or more on a page
    const blocks = textBlocks(f.doc);
    const dotted = blocks.filter((b) => b.text.trim().length <= 140 && (b.text.match(/\s·\s/g) || []).length >= 2);
    if (dotted.length >= 3) add({ id: 'F13', level: 'WARN', file: f, line: f.lineOf(dotted[0].map[0] ?? dotted[0].el.start), message: `${dotted.length} meta lines joined with " · " ("${dotted[0].text.trim().slice(0, 40)}")`, fix: 'set meta as a short list, columns or separate lines; keep a middle dot for one byline at most' });

    // F14 · "WORD — fragment" labels
    const dashLabels = els.filter((e) => { const t = textOf(e); return t.length <= 70 && /^[A-Z][A-Z0-9&'.]{1,}(\s[A-Z0-9&'.]+){0,3}\s+[—–-]\s+\S/.test(t) && !childEls(e).some((c) => textOf(c) === t); });
    if (dashLabels.length >= 2) add({ id: 'F14', level: 'WARN', file: f, line: dashLabels[0].line, message: `${dashLabels.length} "WORD — fragment" labels ("${textOf(dashLabels[0]).slice(0, 40)}")`, fix: 'write the label as a plain phrase or a heading; the shouted word and dash are a template habit' });

    // F15 · reading text at weight 600 or more (Tailwind on long paragraphs)
    for (const el of els) {
      if (el.tag !== 'p' && el.tag !== 'body') continue;
      const bold = classesOf(el).find((c) => /^font-(semibold|bold|extrabold|black)$/.test(c));
      if (bold && (el.tag === 'body' || textOf(el).length >= 120)) { add({ id: 'F15', level: 'WARN', file: f, line: el.line, message: `reading text set ${bold}`, fix: 'set running text at 400 (or 300 to 450 for a light look); keep weight for headings and short emphasis' }); break; }
    }
  }

  for (const rule of site.rules) {
    if (rule.token || rule.keyframes || rule.inline || !rule.selectors) continue;
    const sels = rule.selectors.map((s) => stripPseudo(s).trim());
    const reading = sels.some((s) => /(^|[\s>])(body|p|li|main|article)$/.test(s) && readingContext(s.replace(/article$/, 'p')));
    const all = rule.decls;
    // F15 · reading text at weight 600 or more
    const fw = all.find((d) => d.prop === 'font-weight' && (parseInt(resolveVars(site, d.value), 10) >= 600 || /^(bold|bolder)$/.test(d.value.trim())));
    if (fw && reading) add({ id: 'F15', level: 'WARN', file: rule.file, line: fw.line, anchors: [rule.line], message: `reading text at weight ${fw.value} in ${where(rule)}`, fix: 'set running text at 400 (or 300 to 450 for a light look); keep weight for headings and short emphasis' });
    // F16 · capital display heads leaded under 1.0
    const upper = all.some((d) => d.prop === 'text-transform' && /uppercase/.test(d.value));
    const lh = all.find((d) => d.prop === 'line-height');
    if (upper && lh && sels.some((s) => /(^|[\s>.])(h1|h2|h3|display|headline|title|hero__title|hero-title)\b/.test(s))) {
      const v = parseFloat(lh.value);
      if (/^[\d.]+$/.test(lh.value.trim()) && v < 1) add({ id: 'F16', level: 'WARN', file: rule.file, line: lh.line, anchors: [rule.line], message: `capitals at line-height ${lh.value} in ${where(rule)}: wrapped lines will touch`, fix: 'give capital headings a line-height of 1.0 at least (1.02 to 1.08 reads well)' });
    }
    // F17 · running text leaded tighter than 1.3
    if (lh && reading) {
      const v = lh.value.trim();
      const ratio = /^[\d.]+$/.test(v) ? parseFloat(v) : /%$/.test(v) ? parseFloat(v) / 100 : null;
      if (ratio != null && ratio > 0 && ratio < 1.3) add({ id: 'F17', level: 'WARN', file: rule.file, line: lh.line, anchors: [rule.line], message: `running text at line-height ${v} in ${where(rule)}`, fix: 'lead running text at 1.5 to 1.65' });
    }
    // F18 · justified text without hyphenation
    const just = all.find((d) => d.prop === 'text-align' && /^justify$/.test(d.value.trim()));
    if (just) {
      const hy = sameSelectorDecls(site, rule).some((d) => /^(-webkit-)?hyphens$/.test(d.prop) && /auto/.test(d.value))
        || site.rules.some((r) => r.selectors?.some((s) => /^(html|body|:root|\*)$/.test(s.trim())) && r.decls.some((d) => /^(-webkit-)?hyphens$/.test(d.prop) && /auto/.test(d.value)));
      if (!hy) add({ id: 'F18', level: 'WARN', file: rule.file, line: just.line, anchors: [rule.line], message: `justified text without hyphens in ${where(rule)}`, fix: 'add hyphens: auto (with a lang on <html>), or set the text ragged right' });
    }
  }
}
