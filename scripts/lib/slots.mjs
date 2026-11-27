// dk slots <folder or files> [--json]
// Lists every data-slot: the material the owner still has to give (photos, facts, links, form services).
import { readFileSync } from 'node:fs';
import { relative } from 'node:path';
import { parseArgs, walk, c } from './util.mjs';

const decode = (t) => t.replace(/&nbsp;/g, ' ').replace(/&times;/g, '×').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));
const MARKUP = new Set(['.html', '.htm', '.jsx', '.tsx', '.vue', '.svelte', '.astro']);

export function findSlots(paths) {
  const files = walk(paths).filter((f) => MARKUP.has(f.slice(f.lastIndexOf('.')).toLowerCase()));
  const slots = [];
  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    const re = /<([a-zA-Z][\w-]*)\b[^>]*?\sdata-slot\s*=\s*(?:"([^"]*)"|'([^']*)'|\{\s*["'`]([^"'`]*)["'`]\s*\})/g;
    for (const m of text.matchAll(re)) {
      const line = text.slice(0, m.index).split('\n').length;
      const what = decode(m[2] ?? m[3] ?? m[4] ?? '').trim();
      const tag = m[1].toLowerCase();
      const filled = tag !== 'form' && new RegExp(`^<${tag}\\b[^>]*>\\s*<(img|picture|video)\\b`, 'i').test(text.slice(m.index, m.index + 600).replace(/\n/g, ' '));
      slots.push({ file, line, tag, what, filled });
    }
  }
  return slots;
}

const kind = (tag) => (['figure', 'div', 'section', 'picture', 'img', 'video', 'aside'].includes(tag) ? 'picture or block' : tag === 'form' ? 'form' : 'text or link');

export async function run(argv) {
  const args = parseArgs(argv, ['json', 'help']);
  if (args.help) { console.log('dk slots <folder or files> [--json]   list every data-slot (material still to give)'); return 0; }
  const paths = args._.length ? args._ : ['.'];
  const slots = findSlots(paths);
  if (args.json) { console.log(JSON.stringify(slots.map((s) => ({ ...s, file: relative(process.cwd(), s.file) })), null, 2)); return 0; }
  const open = slots.filter((s) => !s.filled);
  if (!open.length) { console.log(c.green(slots.length ? `All ${slots.length} slots are filled.` : 'No slots: nothing is waiting for material.')); return 0; }
  for (const s of open) {
    const where = `${relative(process.cwd(), s.file)}:${s.line}`;
    console.log(`${c.dim(kind(s.tag).padEnd(17))} ${s.what || c.yellow('(no description: say what belongs here)')}  ${c.dim(where)}`);
  }
  console.log(`\n${open.length} slot(s) waiting for material${slots.length > open.length ? `, ${slots.length - open.length} filled` : ''}.`);
  return 0;
}
