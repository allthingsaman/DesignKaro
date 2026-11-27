// S · The design system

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
