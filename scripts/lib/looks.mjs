// dk looks [list | show <slug> | suggest "<brief>" | contrast <tokens.css>]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { parseArgs, c, fail, SKILL_DIR } from './util.mjs';
import { auditPalette, oklchToHex } from './colour.mjs';

export function loadLooks() {
  return JSON.parse(readFileSync(join(SKILL_DIR, 'looks', 'looks.json'), 'utf8')).looks;
}
export const findLook = (looks, slug) => looks.find((l) => l.slug === String(slug).toLowerCase().trim());

// History of looks used on this computer, so consecutive sites do not all wear the same look.
const historyFile = () => join(process.env.DESIGNKARO_HOME || join(homedir(), '.designkaro'), 'history.json');
export function history() {
  try { return JSON.parse(readFileSync(historyFile(), 'utf8')); } catch { return []; }
}
export function remember(slug, project) {
  try {
    const file = historyFile();
    mkdirSync(join(file, '..'), { recursive: true });
    const h = history().filter((e) => e.project !== project);
    h.unshift({ look: slug, project, date: new Date().toISOString() });
    writeFileSync(file, JSON.stringify(h.slice(0, 50), null, 1));
  } catch { /* history is a convenience; never fail a build over it */ }
}

const STOP = new Set('the and for with our your their this that from into about small big new old local family best great good very site website page web made make need want who what like just also more most some any all its are was has have will can based near'.split(' '));
// Everyday words that point at a bestFor entry.
const SYNONYMS = {
  cafe: ['café', 'coffee', 'tea', 'chai'], bakery: ['bread', 'cake', 'cakes', 'pastry', 'patisserie', 'baker', 'bakes'],
  restaurant: ['food', 'dining', 'kitchen', 'dhaba', 'eatery', 'bistro'], handmade: ['homemade', 'artisan', 'craft', 'crafted'],
  indian: ['india', 'pune', 'mumbai', 'delhi', 'bangalore', 'bengaluru', 'jaipur', 'kolkata', 'chennai', 'hyderabad', 'lucknow', 'ahmedabad', 'desi', 'bharat'],
  hindi: ['hinglish', 'devanagari'], wedding: ['shaadi', 'bridal', 'marriage'], festival: ['mela', 'utsav', 'diwali', 'holi'],
  saas: ['software', 'platform', 'dashboard', 'subscription'], 'developer tool': ['developers', 'sdk', 'library', 'framework', 'cli', 'terminal'],
  portfolio: ['work', 'projects', 'showreel'], photographer: ['photography', 'photos', 'photo'], architect: ['architecture', 'buildings'],
  therapy: ['therapist', 'mental', 'counsellor', 'psychologist'], clinic: ['doctor', 'medical', 'hospital', 'dental'],
  'law firm': ['lawyer', 'lawyers', 'legal', 'advocate', 'attorney'], finance: ['bank', 'investment', 'wealth', 'tax', 'ca'],
  music: ['band', 'musician', 'singer', 'album', 'dj'], event: ['events', 'conference', 'meetup', 'summit'],
  nonprofit: ['ngo', 'charity', 'foundation', 'trust'], writer: ['author', 'essays', 'books', 'poet'],
  creator: ['streaming', 'stream', 'streams', 'youtube', 'videos', 'content', 'vlogger', 'vlog', 'clips', 'shorts', 'reels'],
  gaming: ['games', 'game', 'gta', 'minecraft', 'valorant', 'bgmi', 'fortnite', 'esport'],
  cinema: ['film', 'films', 'filmmaking', 'filmmaker', 'movie', 'movies', 'screening', 'cinematography'],
};
// Words that describe the feel the user wants: when they name one, it counts as much as the kind of site.
const FEEL = new Set(['dark', 'light', 'minimal', 'bold', 'warm', 'calm', 'luxury', 'cinematic', 'elegant', 'playful', 'technical', 'editorial', 'soft', 'quiet', 'loud', 'classic', 'modern', 'moody', 'bright', 'festive', 'poster', 'premium', 'gentle', 'serious']);
// 'bakeries' -> 'bakery', 'cafes' -> 'cafe', 'architects' -> 'architect'
const stem = (w) => (w.endsWith('ies') && w.length > 4 ? w.slice(0, -3) + 'y' : w.endsWith('es') && w.length > 5 && !w.endsWith('ses') ? w.slice(0, -2) : w.endsWith('s') && !w.endsWith('ss') && w.length > 3 ? w.slice(0, -1) : w);
// Words after "no", "not", "without", "don't have" (up to the next comma or full stop) are left out:
// "no photos yet" must not suggest a photographer's look.
const NEGATION = /\b(?:no|not|without|never|don't|dont|do not|haven't|have no)\b[^,.;:!?\n]*/g;
// The brief's words, each with a weight: 1 as written, 0.4 when it came from a synonym (a city name says
// a little about the look, a word like "bakery" says a lot).
const words = (s) => {
  const out = [];
  const text = String(s).toLowerCase().replace(NEGATION, ' ');
  for (const w of text.replace(/[^a-z0-9ऀ-ॿ\s-]/g, ' ').split(/\s+/)) {
    if (w.length <= 2 || STOP.has(w)) continue;
    out.push({ w, weight: 1 });
    for (const [key, alts] of Object.entries(SYNONYMS)) if (alts.includes(w)) out.push(...key.split(' ').map((k) => ({ w: k, weight: 0.4, from: w })));
  }
  return out;
};

// Score each look against the brief's words: exact matches on "best for" count most, then tags, then the feel.
export function suggest(looks, brief, recent = []) {
  const want = words(brief);
  const hit = (w, phrase) => phrase.split(/[\s-]+/).some((p) => p === w || stem(p) === stem(w) || stem(p) === w || p === stem(w));
  const scored = looks.map((l) => {
    let score = 0; const why = [];
    const feel = words(l.feel).map((x) => x.w);
    for (const { w, weight, from } of want) {
      const best = l.bestFor.find((b) => hit(w, b));
      if (best) { score += 3 * weight; why.push(from ? `${w} (from "${from}")` : best); continue; }
      const tag = l.tags.find((t) => hit(w, t));
      if (tag) { score += (FEEL.has(tag) ? 3 : 2) * weight; why.push(from ? `${w} (from "${from}")` : tag); continue; }
      if (feel.some((f) => hit(w, f))) score += weight;
    }
    const used = recent.indexOf(l.slug);
    if (used >= 0 && used < 3) { score -= 3 - used; }
    return { look: l, score, why: [...new Set(why)], recent: used >= 0 && used < 3 };
  });
  scored.sort((a, b) => b.score - a.score || a.look.slug.localeCompare(b.look.slug));
  const good = scored.filter((s) => s.score > 0).slice(0, 3);
  return good.length ? good : scored.slice(0, 3);
}

function card(l) {
  const f = l.fonts;
  const out = [];
  out.push(c.bold(`${l.name}`) + c.dim(` (${l.slug})`) + ` · motion: ${l.motion}`);
  out.push(l.feel);
  out.push(c.dim('best for: ') + l.bestFor.join(', '));
  out.push(c.dim('type: ') + `${f.display.family} (headings, ${f.display.weight})` + (f.body.family !== f.display.family ? ` + ${f.body.family} (text)` : ' for everything') + (f.ui ? ` + ${f.ui.family} (interface)` : '') + (f.mono ? ` + ${f.mono.family} (code)` : ''));
  const p = l.light;
  out.push(c.dim('colours: ') + ['bg', 'text', 'accent', 'band'].map((k) => `${k} ${oklchToHex(p[k])}`).join(' · ') + (l.dark ? c.dim('  (has a dark version)') : l.lightAlt ? c.dim('  (has a light version)') : ''));
  out.push(c.dim('shape: ') + `radius ${l.shape.radius.join('/')}px · ${l.shape.shadow === 'none' ? 'no shadow' : 'one soft shadow'} · ${l.shape.rule} rules · container ${l.shape.container}px`);
  out.push(c.dim('pictures: ') + l.imagery);
  out.push(c.dim('signature: ') + l.signature.join('; '));
  out.push(c.dim('never: ') + l.never.join('; '));
  return out.join('\n');
}

// Read --name: value pairs from a tokens.css and audit the colour pairs (oklch values only).
export function paletteFromCss(text) {
  const p = {};
  const map = { bg: 'bg', 'bg-2': 'bg2', 'bg-3': 'bg3', text: 'text', 'text-2': 'text2', 'text-3': 'text3', line: 'line', 'line-2': 'line2', accent: 'accent', 'on-accent': 'onAccent', band: 'band', 'on-band': 'onBand' };
  const root = /:root\s*\{([\s\S]*?)\}/.exec(text)?.[1] || text;
  for (const m of root.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) if (map[m[1]] && /oklch\(/i.test(m[2])) p[map[m[1]]] = m[2].trim();
  return p;
}

const USAGE = `dk looks list                      the looks, one line each
dk looks show <slug>               a look's full card: colours, type, shape, pictures, signature, never
dk looks suggest "<the site>"      three looks that fit a description (skips ones used recently here)
dk looks contrast <tokens.css>     check a palette's colour pairs against WCAG AA
dk looks tokens <slug> [--both]    print the look's tokens.css (writes nothing, records nothing)`;

export async function run(argv) {
  const args = parseArgs(argv, ['help', 'both']);
  const [sub = 'list', ...rest] = args._;
  if (args.help || sub === 'help') { console.log(USAGE); return 0; }
  const looks = loadLooks();
  if (sub === 'list') {
    for (const l of looks) console.log(`${c.bold(l.slug.padEnd(10))} ${l.feel.split(':')[0].padEnd(28)} ${c.dim(l.bestFor.slice(0, 5).join(', '))}`);
    console.log(c.dim('\ndk looks show <slug> for the full card · dk looks suggest "<what the site is>" for three that fit'));
    return 0;
  }
  if (sub === 'show') {
    const l = findLook(looks, rest[0] || '');
    if (!l) return fail(`no look called "${rest[0] || ''}". Try: dk looks list`);
    console.log(card(l));
    return 0;
  }
  if (sub === 'suggest') {
    const brief = rest.join(' ');
    if (!brief) return fail('describe the site: dk looks suggest "a family bakery in Pune with a small cafe"');
    const recent = history().map((e) => e.look);
    const picks = suggest(looks, brief, recent);
    if (picks.every((p) => p.score <= 0)) console.log(c.yellow('Nothing in the brief matched a look closely; these are the nearest. A custom look may fit better (references/looks.md).\n'));
    for (const p of picks) {
      console.log(card(p.look));
      console.log(c.cyan('why: ') + (p.why.length ? `matches ${p.why.join(', ')}` : 'a general fit') + (p.recent ? c.dim(' · used recently on this computer') : '') + '\n');
    }
    if (picks.length < 3 && picks[0]?.score > 0) console.log(c.dim(`Only ${picks.length} look(s) fit closely. dk looks list shows all ${looks.length}; a custom look is the other way (references/looks.md).`));
    return 0;
  }
  if (sub === 'tokens') {
    const l = findLook(looks, rest[0] || '');
    if (!l) return fail(`no look called "${rest[0] || ''}". Try: dk looks list`);
    const { tokensCss } = await import('./init.mjs');
    process.stdout.write(tokensCss(l, { both: !!args.both }));
    return 0;
  }
  if (sub === 'contrast') {
    const file = rest[0];
    if (!file || !existsSync(file)) return fail('give a tokens.css: dk looks contrast css/tokens.css');
    const p = paletteFromCss(readFileSync(file, 'utf8'));
    const need = ['bg', 'bg2', 'text', 'text2', 'text3', 'accent', 'onAccent', 'band', 'onBand', 'line2', 'bg3'];
    const missing = need.filter((k) => !p[k]);
    if (missing.length) return fail(`these colour tokens are missing or not oklch(): ${missing.join(', ')}`);
    let bad = 0;
    for (const r of auditPalette(p)) {
      if (!r.ok) bad++;
      console.log(`${r.ok ? c.green('ok  ') : c.red('LOW ')} --${r.fg} on --${r.bg}: ${r.ratio.toFixed(2)}:1 (needs ${r.need}:1)`);
    }
    console.log(bad ? c.red(`\n${bad} pair(s) below WCAG AA: darken the text or lighten the ground until they pass.`) : c.green('\nEvery pair passes WCAG AA.'));
    return bad ? 1 : 0;
  }
  return fail(`unknown: dk looks ${sub}. Use list, show, suggest or contrast.`);
}
