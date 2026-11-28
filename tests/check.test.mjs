// Tests for `dk check` (scripts/lib/check). Run: node --test tests/
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkFiles, checkSources, parseFilter, formatText, run } from '../scripts/lib/check/index.mjs';
import { parseCss } from '../scripts/lib/check/css.mjs';
import { parseHtml, textBlocks, matchSelector } from '../scripts/lib/check/html.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FIX = join(HERE, 'fixtures', 'check');

// ---------- helpers ----------

const page = (body = '', head = '') => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>A test page</title>
${head}
</head>
<body>
<main>
<h1>A test page</h1>
${body}
</main>
</body>
</html>`;

async function check(sources, opts = {}) {
  const r = await checkSources(sources, opts);
  assert.deepEqual(r.errors, [], 'no rule may crash');
  return r;
}
const of = (r, id) => r.findings.filter((f) => f.id === id && !f.allowed);
async function fires(id, sources, opts) {
  const r = await check(sources, opts);
  const f = of(r, id);
  assert.ok(f.length > 0, `${id} should fire; got ${r.findings.map((x) => x.id).join(' ') || 'nothing'}`);
  return f;
}
async function silent(id, sources, opts) {
  const r = await check(sources, opts);
  assert.deepEqual(of(r, id).map((f) => `${f.file}:${f.line} ${f.message}`), [], `${id} should not fire`);
  return r;
}
const lineOf = (text, needle) => text.slice(0, text.indexOf(needle)).split('\n').length;

async function quietly(fn) {
  const log = console.log, err = console.error;
  const out = [];
  console.log = (...a) => out.push(a.join(' '));
  console.error = (...a) => out.push(a.join(' '));
  try { return { code: await fn(), out: out.join('\n') }; } finally { console.log = log; console.error = err; }
}

// ---------- the fixtures ----------

describe('fixtures', () => {
  test('the slop page triggers most checks', async () => {
    const r = await checkFiles([join(FIX, 'slop')]);
    assert.deepEqual(r.errors, []);
    const ids = new Set(r.findings.map((f) => f.id));
    const want = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F8', 'M1', 'M2', 'M3', 'M4',
      'M5', 'M6', 'M7', 'M8', 'M9', 'M10', 'M11', 'M12', 'M13', 'M14', 'L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'A1', 'A2', 'A3',
      'A4', 'A5', 'A6', 'A7', 'A8', 'A9', 'C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'I1', 'I2', 'I3', 'I5', 'I6', 'S1', 'S2'];
    const missing = want.filter((id) => !ids.has(id));
    assert.deepEqual(missing, [], `checks that did not fire on the slop page: ${missing.join(' ')}`);
    assert.ok(r.counts.fail > 20);
  });

  test('the slop page: the named tells are found where they are', async () => {
    const r = await checkFiles([join(FIX, 'slop')]);
    const css = readFileSync(join(FIX, 'slop', 'style.css'), 'utf8');
    const html = readFileSync(join(FIX, 'slop', 'index.html'), 'utf8');
    const js = readFileSync(join(FIX, 'slop', 'app.js'), 'utf8');
    const at = (id, file, line) => r.findings.find((f) => f.id === id && f.file.endsWith(file) && f.line === line);
    assert.ok(at('T2', 'style.css', lineOf(css, 'linear-gradient(135deg, #667eea')), 'T2 on the gradient line');
    assert.match(at('T2', 'style.css', lineOf(css, 'linear-gradient(135deg, #667eea')).message, /#667eea → #764ba2/);
    assert.ok(at('T3', 'style.css', lineOf(css, '-webkit-background-clip: text')), 'T3 on the clip line');
    assert.ok(at('M1', 'style.css', lineOf(css, 'transition: all')), 'M1 on transition: all');
    assert.ok(at('M2', 'style.css', lineOf(css, 'from { width: 0; }')), 'M2 on the width keyframe');
    assert.ok(at('M4', 'style.css', lineOf(css, '.reveal { opacity: 0')), 'M4 on the unscoped reveal');
    assert.ok(at('M5', 'app.js', lineOf(js, 'markers: true')), 'M5 on markers: true');
    assert.ok(at('M4', 'app.js', lineOf(js, "gsap.from('.hero h1'")), 'M4 on gsap.from');
    assert.ok(at('M6', 'index.html', lineOf(html, 'gsap@3/dist/gsap.min.js')), 'M6 on gsap@3');
    assert.ok(at('M8', 'index.html', lineOf(html, 'vanta@latest')), 'M8 on Vanta');
    assert.ok(r.findings.some((f) => f.id === 'M8' && /AOS/.test(f.message)), 'M8 on AOS');
    assert.ok(at('A2', 'style.css', lineOf(css, '.btn:focus { outline: none; }')), 'A2 on outline: none');
    assert.ok(at('A3', 'index.html', lineOf(html, '<img src="hero.png"')), 'A3 on the img without alt');
    assert.ok(at('A4', 'index.html', lineOf(html, '<html>')), 'A4 on <html> without lang');
    assert.ok(at('A5', 'index.html', lineOf(html, '<h1>Why choose us?</h1>')), 'A5 on the second h1');
    assert.ok(at('C1', 'index.html', lineOf(html, 'Unlock Seamless Productivity')), 'C1 on the hero line');
    assert.ok(at('C2', 'index.html', lineOf(html, 'Lorem ipsum')), 'C2 on lorem ipsum');
    assert.ok(at('C2', 'index.html', lineOf(html, 'John Doe')), 'C2 on John Doe');
    assert.ok(at('C4', 'index.html', lineOf(html, '10,000+')), 'C4 on 10,000+');
    assert.ok(at('C5', 'index.html', lineOf(html, 'Get Started')), 'C5 on Get Started');
    assert.ok(at('I3', 'index.html', lineOf(html, 'pravatar')), 'I3 on pravatar');
    assert.ok(at('L4', 'index.html', lineOf(html, '<div class="grid">')), 'L4 on the card row');
    assert.ok(at('F1', 'style.css', 1), 'F1 where the third family (Montserrat) comes in');
  });

  test('the clean page has no FAIL and no WARN', async () => {
    const r = await checkFiles([join(FIX, 'clean')]);
    assert.deepEqual(r.errors, []);
    assert.deepEqual(r.findings.map((f) => `${f.level} ${f.id} ${f.file}:${f.line} ${f.message}`), []);
    assert.equal(r.files, 4, 'the linked css and js are read too');
  });

  test('checking the folder of both keeps each site apart', async () => {
    const r = await checkFiles([FIX]);
    assert.equal(r.findings.filter((f) => f.file.includes('/clean/')).length, 0);
    assert.ok(r.sites.length >= 2);
  });
});

// ---------- the command ----------

describe('dk check command', () => {
  test('exit codes: 1 on FAIL, 0 when clean, 2 on bad usage', async () => {
    assert.equal((await quietly(() => run([join(FIX, 'slop')]))).code, 1);
    assert.equal((await quietly(() => run([join(FIX, 'clean')]))).code, 0);
    assert.equal((await quietly(() => run([]))).code, 2);
    assert.equal((await quietly(() => run([join(FIX, 'clean'), '--motion', 'wild']))).code, 2);
    assert.equal((await quietly(() => run([join(FIX, 'nope')]))).code, 2);
    assert.equal((await quietly(() => run([join(FIX, 'clean'), '--only', 'R1']))).code, 2);
    assert.equal((await quietly(() => run([join(FIX, 'clean'), '--skip', 'Q2']))).code, 2);
  });

  test('--json prints the findings and counts', async () => {
    const { code, out } = await quietly(() => run([join(FIX, 'slop'), '--json']));
    assert.equal(code, 1);
    const data = JSON.parse(out);
    assert.ok(Array.isArray(data.findings));
    assert.equal(typeof data.counts.fail, 'number');
    const f = data.findings.find((x) => x.id === 'T2');
    for (const k of ['id', 'level', 'file', 'line', 'message', 'fix']) assert.ok(k in f, `finding has ${k}`);
  });

  test('text output: level, id, file:line, finding, then the arrow line, then the count', async () => {
    const r = await checkFiles([join(FIX, 'slop')]);
    const text = formatText(r);
    assert.match(text, /^FAIL {2}T2 {2}\S+style\.css:\d+ +purple\/indigo-to-blue gradient \(#667eea → #764ba2\)$/m);
    // every FAIL before every WARN, and within a level the groups in the order A C M I L F T S
    const rows = text.split('\n').filter((l) => /^(FAIL|WARN) {2}[A-Z]\d/.test(l)).map((l) => ({ level: l.slice(0, 4), g: l[6] }));
    const firstWarn = rows.findIndex((r) => r.level === 'WARN');
    assert.ok(firstWarn > 0 && rows.slice(firstWarn).every((r) => r.level === 'WARN'), 'FAILs come first');
    const rank = (g) => 'ACMILFTS'.indexOf(g);
    for (const part of [rows.slice(0, firstWarn), rows.slice(firstWarn)]) for (let k = 1; k < part.length; k++) assert.ok(rank(part[k - 1].g) <= rank(part[k].g), `group order ${part[k - 1].g} before ${part[k].g}`);
    assert.equal(rows[0].g, 'A');
    assert.match(text, /^ {10}→ use one colour from the look/m);
    assert.match(text, /^WARN {2}M10 \S+/m);
    assert.match(text, /^\d+ FAIL · \d+ WARN · \d+ allowed$/m);
  });

  test('--only and --skip take groups and checks', async () => {
    const only = await checkFiles([join(FIX, 'slop')], { only: 'T,M4' });
    assert.ok(only.findings.length > 0);
    assert.ok(only.findings.every((f) => f.id[0] === 'T' || f.id === 'M4'));
    const skip = await checkFiles([join(FIX, 'slop')], { skip: 'C,T1' });
    assert.ok(skip.findings.every((f) => f.id[0] !== 'C' && f.id !== 'T1'));
    assert.deepEqual([...parseFilter('t, m4', '--only').set], ['T', 'M4']);
    assert.match(parseFilter('R2', '--only').error, /dk shots/);
    assert.match(parseFilter('M17', '--only').error, /unknown/);
  });
});

// ---------- allows, --existing, --motion ----------

describe('allows', () => {
  const inter = (comment) => ({ 'site.css': `${comment}\n:root { --font-body: "Inter", sans-serif; }\n` });

  test('a WARN with a reason is allowed and counted', async () => {
    const r = await check(inter('/* dk-allow F2: Inter is the client\'s brand font */'));
    const f = r.findings.find((x) => x.id === 'F2');
    assert.equal(f.allowed, true);
    assert.equal(f.reason, "Inter is the client's brand font");
    assert.equal(r.counts.allowed, 1);
    assert.equal(r.counts.warn, 0);
  });

  test('an allow on the same line works', async () => {
    const r = await check({ 'site.css': ':root { --font-body: "Inter", sans-serif; } /* dk-allow F2: the brand font */\n' });
    assert.equal(r.findings.find((x) => x.id === 'F2').allowed, true);
  });

  test('an allow without a reason is ignored and reported', async () => {
    const r = await check(inter('/* dk-allow F2 */'));
    assert.ok(r.findings.some((x) => x.id === 'F2' && !x.allowed && /Inter/.test(x.message)));
    assert.ok(r.findings.some((x) => x.id === 'F2' && /has no reason/.test(x.message)));
    assert.equal(r.counts.allowed, 0);
  });

  test('an allow two lines up does not count', async () => {
    const r = await check({ 'site.css': '/* dk-allow F2: brand font */\n\n:root { --font-body: "Inter", sans-serif; }\n' });
    assert.equal(r.counts.allowed, 0);
  });

  test('an allow above a rule covers the declarations inside it', async () => {
    const r = await check({ 'site.css': '/* dk-allow M10: toggled off by script after the intro */\n.intro {\n  will-change: transform;\n}\n' });
    assert.equal(r.findings.find((x) => x.id === 'M10').allowed, true);
  });

  test('HTML and JS comments work, and several ids in one allow', async () => {
    const html = page('<!-- dk-allow C4, C1: from the 2025 annual report, page 12 -->\n<p>Unlock 10,000+ customers.</p>');
    const r = await check({ 'index.html': html });
    assert.ok(r.findings.filter((x) => x.id === 'C4' || x.id === 'C1').every((x) => x.allowed));
    const js = "// dk-allow M7: the playful look's one spring, on the main button\ngsap.to('.cta', { scale: 1.05, ease: 'back.out(2)' });\n";
    const r2 = await check({ 'app.js': js });
    assert.equal(r2.findings.find((x) => x.id === 'M7').allowed, true);
  });

  test('dk-allow-file covers the whole file', async () => {
    const css = '/* dk-allow-file M10: every tile animates on load */\n.a { will-change: transform; }\n.b { will-change: opacity; }\n';
    const r = await check({ 'site.css': css });
    assert.equal(r.counts.allowed, 2);
  });

  test('Floor checks ignore allows', async () => {
    const html = page('<!-- dk-allow A7: the design wants it -->\n<a href="/story">Read more</a>');
    const r = await check({ 'index.html': html });
    const f = r.findings.find((x) => x.id === 'A7');
    assert.ok(f && !f.allowed);
    assert.match(f.note, /Floor/);
    const r2 = await check({ 'site.css': '/* dk-allow T2: the client insists */\n.x { background: linear-gradient(#667eea, #764ba2); }\n' });
    assert.ok(r2.findings.some((x) => x.id === 'T2' && !x.allowed && x.level === 'FAIL'));
  });

  test('a FAIL cannot be allowed away (only WARNs)', async () => {
    const r = await check({ 'site.css': '/* dk-allow M1: it is fine */\n.x { transition: all .2s; }\n' });
    const f = r.findings.find((x) => x.id === 'M1');
    assert.ok(!f.allowed && f.level === 'FAIL');
    assert.match(f.note, /only a WARN/);
  });
});

describe('--existing and --motion', () => {
  test('--existing drops T1 from FAIL to WARN, and then it can be allowed', async () => {
    const css = '.card { color: #333; }\n/* dk-allow T1: their brand red, kept as it is */\n.logo { color: #c00; }\n';
    const plain = await check({ 'site.css': css });
    assert.ok(of(plain, 'T1').every((f) => f.level === 'FAIL'));
    const ex = await check({ 'site.css': css }, { existing: true });
    assert.ok(ex.findings.filter((f) => f.id === 'T1').every((f) => f.level === 'WARN'));
    assert.equal(ex.findings.find((f) => f.id === 'T1' && f.line === 3).allowed, true);
  });

  test('--existing leaves other FAILs alone', async () => {
    const r = await check({ 'site.css': '.x { transition: all .2s; }' }, { existing: true });
    assert.equal(of(r, 'M1')[0].level, 'FAIL');
  });

  test('the motion level comes from the option, then system.md, then quiet', async () => {
    const css = '@keyframes rise { from { opacity: 0 } to { opacity: 1 } }\n.a { animation: rise .4s; }\n@media (prefers-reduced-motion: reduce) { .a { animation: none } }\n';
    await silent('M14', { 'site.css': css });
    await fires('M14', { 'site.css': css }, { motion: 'still' });
    await fires('M14', { 'site.css': css }, { system: 'look: paper\nmotion: still\n' });
    await silent('M14', { 'site.css': css }, { system: 'motion: still\n', motion: 'quiet' });
  });
});

// ---------- readers ----------

describe('readers', () => {
  test('selector matching: balanced :not(), unknown :where(), child combinator', () => {
    const doc = parseHtml('<main><div class="a"><p class="b">x</p></div></main>');
    const p = doc.elements.find((e) => e.tag === 'p');
    assert.equal(matchSelector(p, '.a:not(.c, .d) > p.b'), true);
    assert.equal(matchSelector(p, ':where([data-slot]:not(a, span, td))'), null);
    assert.equal(matchSelector(p, ')'), null);
    assert.equal(matchSelector(p, 'main > p'), false);
  });

  test('CSS: rules, nested @media, keyframes, comments and strings, with original line numbers', () => {
    const src = `/* a { color: red } */\n.a { content: "}{;"; color: #111; }\n@media (min-width: 40em) {\n  @supports (display: grid) {\n    .b { gap: 1rem; }\n  }\n}\n@keyframes k { from { width: 0 } }\n`;
    const css = parseCss(src);
    const a = css.rules.find((r) => r.selector === '.a');
    assert.equal(a.line, 2);
    assert.deepEqual(a.decls.map((d) => d.prop), ['content', 'color']);
    const b = css.rules.find((r) => r.selector === '.b');
    assert.equal(b.line, 5);
    assert.deepEqual(b.context, ['@media (min-width: 40em)', '@supports (display: grid)']);
    assert.equal(css.keyframes[0].name, 'k');
    assert.equal(css.rules.find((r) => r.keyframes === 'k').decls[0].line, 8);
  });

  test('SCSS nesting resolves & and parents', () => {
    const css = parseCss('.card {\n  color: #000;\n  &:hover { color: #111; }\n  .title { margin: 0; }\n  // a comment { }\n}\n', { scss: true });
    assert.deepEqual(css.rules.map((r) => r.selector), ['.card', '.card:hover', '.card .title']);
    assert.equal(css.rules[1].decls[0].line, 3);
  });

  test('a <style> block in HTML keeps file line numbers', async () => {
    const html = page('', '<style>\n  .x {\n    color: #123456;\n  }\n</style>');
    const f = await fires('T1', { 'index.html': html });
    assert.equal(f[0].line, lineOf(html, 'color: #123456'));
  });

  test('HTML: implicit closes and text blocks', () => {
    const doc = parseHtml('<ul><li>One<li>Two</ul><p>A <b>bold</b> move<p>Next');
    assert.deepEqual(doc.elements.filter((e) => e.tag === 'li').map((e) => e.children.length), [1, 1]);
    assert.deepEqual(textBlocks(doc).map((b) => b.text.trim()), ['One', 'Two', 'A bold move', 'Next']);
  });

  test('JSX: className, text and expressions; generics are not tags', async () => {
    const jsx = `import { useState } from 'react';\nexport default function Hero() {\n  const [a] = useState<string>('');\n  return (\n    <section className="transition-all">\n      <h2>Unlock {a} growth</h2>\n      <img src="/x.png" />\n    </section>\n  );\n}\n`;
    const r = await check({ 'Hero.tsx': jsx });
    assert.equal(of(r, 'M1')[0].line, 5);
    assert.equal(of(r, 'C1')[0].line, 6);
    assert.equal(of(r, 'A3')[0].line, 7);
  });

  test('Vue and Svelte: template and style blocks', async () => {
    const vue = '<template>\n  <div class="card">\n    <img src="a.png">\n  </div>\n</template>\n<script setup>\nconst x = 1;\n</script>\n<style scoped>\n.card { color: #333; }\n</style>\n';
    const r = await check({ 'Card.vue': vue });
    assert.equal(of(r, 'T1')[0].line, 10);
    assert.equal(of(r, 'A3')[0].line, 3);
    const svelte = '<script>\n  let n = 0;\n</script>\n<button on:click={() => n++}>{n}</button>\n<style>\n  button { transition: all .2s; }\n</style>\n';
    const r2 = await check({ 'Counter.svelte': svelte });
    assert.equal(of(r2, 'M1')[0].line, 6);
    assert.equal(of(r2, 'A6').length, 0, 'a button with an expression inside has a name we cannot read');
  });

  test('broken input never crashes', async () => {
    const r = await check({
      'a.css': '}}} .x { color: ; ;; } @media { .y { } /* never closed',
      'b.html': '<div <p class=">< <img src= <a href="x"',
      'c.scss': '.a { &:hover { #{$x}: 1 } @include foo; $v: #fff',
      'd.jsx': 'const x = a < b ? <div>{c}</div> : null; const y = `${<p>}`;',
      'e.js': 'gsap.to(".a", { width: ',
    });
    assert.ok(Array.isArray(r.findings));
  });
});

// ---------- checks added from the 2026 tell lists and Hallmark's gates ----------

describe('new checks: colour and surfaces (T9 to T14)', () => {
  test('T8 message allows deliberate black and white', async () => {
    const f = await fires('T8', { 'a.css': 'body { background: #000; color: #fff; }' });
    assert.match(f[0].fix, /can be deliberate/);
  });
  test('T9 Tailwind stock colours as brand colours', async () => {
    await fires('T9', { 'a.css': ':root { --brand: #6366f1; }' });
    await fires('T9', { 'index.html': page('<a class="bg-emerald-500 text-white" href="/x">Order</a>') });
  });
  test('T9 not for mixed colours or state tokens', async () => {
    await silent('T9', { 'a.css': ':root { --brand: oklch(52% 0.13 262); --success: #10b981; }', 'index.html': page('<p class="text-stone-600">x</p>') });
  });
  test('T10 button text against its fill', async () => {
    const f = await fires('T10', { 'a.css': ':root { --a: #f6d365; }\n.btn { background: var(--a); color: #ffffff; }' });
    assert.equal(f[0].level, 'FAIL');
  });
  test('T10 not for a readable pair, gradients or hover states', async () => {
    await silent('T10', { 'a.css': '.btn { background: #7a3e1d; color: #fbf8f2; }\n.cta { background: linear-gradient(#fff, #eee); color: #fff; }\n.btn:hover { background: #fff; color: #fff; }' });
  });
  test('T11 ghost cards', async () => {
    await fires('T11', { 'a.css': '.card { border: 1px solid var(--line); box-shadow: 0 20px 60px rgb(0 0 0 / .12); }' });
    await fires('T11', { 'a.css': '.card { border: 1px solid var(--line); box-shadow: 0 4px 10px rgb(0 0 0 / .1); background: rgb(255 255 255 / .6); }' });
  });
  test('T11 not for one edge per surface', async () => {
    await silent('T11', { 'a.css': '.card { border: 1px solid var(--line); box-shadow: 0 1px 2px rgb(0 0 0 / .08); background: var(--paper); }\n.panel { box-shadow: 0 20px 60px rgb(0 0 0 / .12); }' });
  });
  test('T12 hard offset shadows, unless the look is brutal or poster', async () => {
    await fires('T12', { 'a.css': '.card { box-shadow: 4px 4px 0 var(--ink); }' });
    await silent('T12', { 'a.css': '.card { box-shadow: 4px 4px 0 var(--ink); }' }, { system: 'look: poster-brutal\n' });
    await silent('T12', { 'a.css': '.card { box-shadow: 0 4px 12px rgb(0 0 0 / .1); }\n.x { box-shadow: inset 0 0 0 1px var(--line); }' });
  });
  test('T13 gradient and rotating conic borders', async () => {
    await fires('T13', { 'a.css': '.card { border: 2px solid transparent; background: linear-gradient(var(--paper), var(--paper)) padding-box, linear-gradient(90deg, var(--a), var(--b)) border-box; }' });
    await fires('T13', { 'a.css': '.ring { background: conic-gradient(from var(--angle), var(--a), var(--b)); }' });
    await fires('T13', { 'a.css': '.box { border-image: linear-gradient(var(--a), var(--b)) 1; }' });
    await silent('T13', { 'a.css': '.card { border: 1px solid var(--line); background: var(--paper); }' });
  });
  test('T14 stripes, grids and grain, unless the system declares a texture', async () => {
    await fires('T14', { 'a.css': '.hero { background-image: repeating-linear-gradient(45deg, var(--a) 0 2px, transparent 2px 12px); }' });
    await fires('T14', { 'a.css': ".hero { background-image: url(\"data:image/svg+xml,<svg><filter id='n'><feTurbulence baseFrequency='.8'/></filter></svg>\"); }" });
    await silent('T14', { 'a.css': '.hero { background-image: repeating-linear-gradient(45deg, var(--a) 0 2px, transparent 2px 12px); }' }, { system: 'texture: paper grain\n' });
    await silent('T14', { 'a.css': '.ticks { height: 14px; background: repeating-linear-gradient(to right, var(--line) 0 1px, transparent 1px 1rem); }\n.progress { background: repeating-linear-gradient(45deg, var(--a) 0 4px, transparent 4px 8px); }' });
  });
});

describe('new checks: type and chrome (F2, F9 to F18)', () => {
  test('F2 covers the 2026 faces, mono faces only beyond code', async () => {
    for (const face of ['Fraunces', 'Newsreader', 'IBM Plex Sans', 'Instrument Sans', 'Cormorant Garamond', 'Syne'])
      await fires('F2', { 'a.css': `:root { --font-display: "${face}", serif; }` });
    await silent('F2', { 'a.css': ':root { --font-mono: "IBM Plex Mono", monospace; }\ncode, pre { font-family: "Space Mono", monospace; }' });
    await fires('F2', { 'a.css': 'body { font-family: "Space Mono", monospace; }' });
    await silent('F2', { 'a.css': '.route__label { font-family: "IBM Plex Mono", monospace; }' });
    await silent('F2', { 'a.css': ':root { --font-display: "Young Serif", serif; --font-body: "Source Sans 3", sans-serif; }' });
  });
  test('F9 two-tone headline (colour, weight, italic, highlight)', async () => {
    await fires('F9', { 'index.html': page('<h2>Coffee that <span class="accent">tastes</span> like home</h2>'), 'a.css': '.accent { color: var(--accent); }' });
    await fires('F9', { 'index.html': page('<h2>Bread for the <em>whole</em> street</h2>') });
    await fires('F9', { 'index.html': page('<h2>Build <span class="text-indigo-600">faster</span> today</h2>') });
  });
  test('F9 not for a heading set one way, or a whole-heading span', async () => {
    await silent('F9', { 'index.html': page('<h2>Bread for the whole street</h2><h2><span class="x">All of it</span></h2><h2>A <span>plain</span> span here</h2>') });
  });
  test('F10 monospace as costume on labels and prices', async () => {
    await fires('F10', { 'a.css': '.price { font-family: ui-monospace, monospace; }' });
    await fires('F10', { 'index.html': page('<span class="font-mono">₹520</span>') });
  });
  test('F10 not for code, or on a technical site', async () => {
    await silent('F10', { 'a.css': 'code, .terminal { font-family: ui-monospace, monospace; }' });
    await silent('F10', { 'a.css': '.price { font-family: ui-monospace, monospace; }', 'index.html': page('<pre><code>npm i logline</code></pre>') });
    await silent('F10', { 'a.css': '.stat__label { font-family: ui-monospace, monospace; }' }, { system: 'look: terminal\n' });
    // a look with its own mono face (Sport: race times) uses it for measured figures on purpose
    await silent('F10', { 'a.css': '.result__time { font-family: ui-monospace, monospace; }' }, { system: 'look: sport\n' });
    await fires('F10', { 'a.css': '.result__time { font-family: ui-monospace, monospace; }' }, { system: 'look: clay\n' });
  });
  test('F11 arrows glued to link and button text', async () => {
    await fires('F11', { 'index.html': page('<a href="/a">Read the story →</a><a class="btn" href="/b">See the menu ›</a>') });
    await silent('F11', { 'index.html': page('<a href="/a">Read the story →</a><a href="/b">See the menu</a>') });
  });
  test('F12 01 / 02 / 03 markers outside an ordered list', async () => {
    await fires('F12', { 'index.html': page('<div class="card"><span>01</span><h3>Sourcing</h3></div><div class="card"><span>02</span><h3>Roasting</h3></div>') });
    await silent('F12', { 'index.html': page('<ol class="steps"><li><span>01</span> Soak</li><li><span>02</span> Grind</li></ol><p>Open 01 to 31 March.</p>') });
  });
  test('F13 meta strings joined with middle dots', async () => {
    await fires('F13', { 'index.html': page('<p>Essay · 12 min · 2026</p><p>Notes · 4 min · 2025</p><p>Review · 8 min · 2024</p>') });
    await silent('F13', { 'index.html': page('<p>Essay · 12 min · 2026</p><p>Bramble Bakery · Kerr Street</p>') });
  });
  test('F14 "WORD — fragment" labels', async () => {
    await fires('F14', { 'index.html': page('<p>FAST — under a second</p><p>SAFE — encrypted at rest</p>') });
    await silent('F14', { 'index.html': page('<p>FAST — under a second</p><p>Monday — closed for baking</p>') });
  });
  test('F15 running text at weight 600 or more', async () => {
    await fires('F15', { 'a.css': 'p { font-weight: 600; }' });
    await silent('F15', { 'a.css': 'p { font-weight: 400; }\nh2 { font-weight: 700; }\n.lead strong { font-weight: 700; }' });
  });
  test('F16 capital display heads leaded under 1.0', async () => {
    await fires('F16', { 'a.css': 'h1 { text-transform: uppercase; line-height: 0.9; }' });
    await silent('F16', { 'a.css': 'h1 { text-transform: uppercase; line-height: 1.05; }\nh2 { line-height: 0.9; }' });
  });
  test('F17 running text leaded tighter than 1.3', async () => {
    await fires('F17', { 'a.css': 'body { line-height: 1.2; }' });
    await silent('F17', { 'a.css': 'body { line-height: 1.6; }\nh1 { line-height: 1.05; }' });
  });
  test('F18 justified text without hyphens', async () => {
    await fires('F18', { 'a.css': 'p { text-align: justify; }' });
    await silent('F18', { 'a.css': 'p { text-align: justify; hyphens: auto; }' });
  });
});

describe('new checks: layout and motion (L8 to L10, M15, M16)', () => {
  test('L8 a one-sided accent bar on a rounded box', async () => {
    await fires('L8', { 'a.css': '.note { border-left: 4px solid var(--accent); border-radius: 8px; }' });
    await fires('L8', { 'a.css': '.note { box-shadow: inset 3px 0 0 var(--accent); border-radius: 8px; }' });
    await silent('L8', { 'a.css': 'blockquote { border-left: 3px solid var(--line); }\n.nav a[aria-current] { border-left: 3px solid; border-radius: 4px; }\n.box { border: 1px solid var(--line); border-radius: 8px; }' });
  });
  test('L9 two sticky bars at top: 0', async () => {
    await fires('L9', { 'a.css': '.site-header { position: sticky; top: 0; }\n.section-head { position: sticky; top: 0; }' });
    await silent('L9', { 'a.css': '.site-header { position: sticky; top: 0; }\n.section-head { position: sticky; top: var(--header-h); }\nthead th { position: sticky; top: 0; }' });
  });
  const split = (img, t) => `<section><div class="grid"><div>${img ? '<img src="a.jpg" alt="A" width="10" height="10">' : `<h2>${t}</h2><p>Text about ${t}.</p>`}</div><div>${img ? `<h2>${t}</h2><p>Text about ${t}.</p>` : '<img src="b.jpg" alt="B" width="10" height="10">'}</div></div></section>`;
  test('L10 three picture-and-text splits in a row', async () => {
    await fires('L10', { 'index.html': page(split(true, 'One') + split(false, 'Two') + split(true, 'Three')) });
    await silent('L10', { 'index.html': page(split(true, 'One') + split(false, 'Two') + '<section><h2>Prices</h2><table><tr><td>Bread</td></tr></table></section>' + split(true, 'Three')) });
  });
  test('M15 the same hover everywhere; a photo zooming on hover', async () => {
    await fires('M15', { 'a.css': '.card:hover { transform: translateY(-4px); }\n.btn:hover { transform: translateY(-4px); }\n.tile:hover { transform: translateY(-4px); }' });
    const z = await fires('M15', { 'a.css': '.card:hover img { transform: scale(1.05); }' });
    assert.match(z[0].message, /photo zooms/);
    await silent('M15', { 'a.css': '.card:hover { transform: translateY(-2px); }\n.btn:hover { background: var(--accent-2); }\na:hover { text-decoration-thickness: 2px; }' });
  });
  test('M16 slides that change by themselves', async () => {
    await fires('M16', { 'a.js': 'let i = 0;\nsetInterval(() => { slides[i].classList.remove("active"); i = (i + 1) % slides.length; slides[i].classList.add("active"); }, 5000);' });
    await fires('M16', { 'a.js': "import Swiper from 'swiper';\nnew Swiper('.s', { autoplay: { delay: 3000 } });" });
    await silent('M16', { 'a.js': 'let i = 0;\nconst t = setInterval(() => { i = (i + 1) % slides.length; show(i); }, 5000);\nroot.addEventListener("mouseenter", () => clearInterval(t));' });
    await silent('M16', { 'a.js': "import Swiper from 'swiper';\nnew Swiper('.s', { autoplay: { delay: 3000, pauseOnMouseEnter: true } });\nsetInterval(saveDraft, 30000);" });
  });
});

describe('new checks: access, launch, copy, images, one fact (A4, A10, A11, C1, C2, C8 to C10, I7 to I10, S3)', () => {
  test('A4 zoom turned off in the viewport', async () => {
    const f = await fires('A4', { 'index.html': page().replace('initial-scale=1', 'initial-scale=1, maximum-scale=1, user-scalable=no') });
    assert.match(f[0].message, /turns off zoom/);
    await silent('A4', { 'index.html': page().replace('initial-scale=1', 'initial-scale=1, maximum-scale=5') });
  });
  const launch = (head) => page('<p>' + 'A full page of real words about the bakery, its bread and the street it stands on. '.repeat(3) + '</p>', head);
  test('A10 the launch layer', async () => {
    const f = await fires('A10', { 'index.html': launch('') });
    assert.match(f[0].message, /meta description, og:image, a favicon link/);
    assert.equal(f[0].level, 'WARN');
    await fires('A10', { 'index.html': launch('<meta name="description" content="Bread on Kerr Street."><meta property="og:image" content="/og.jpg"><link rel="icon" href="/i.svg">') });
    const dup = '<meta name="description" content="Bread on Kerr Street."><meta property="og:image" content="/og.jpg"><meta property="og:image:alt" content="The counter"><link rel="icon" href="/i.svg">';
    const d = await fires('A10', { 'index.html': launch(dup), 'about.html': launch(dup) }, { system: 'motion: quiet' });
    assert.match(d[0].message, /same meta description/);
  });
  test('A10 not for a complete head, an app shell, or a dk-allow (it is not Floor)', async () => {
    await silent('A10', { 'index.html': launch('<meta name="description" content="Bread on Kerr Street."><meta property="og:image" content="/og.jpg"><meta property="og:image:alt" content="The counter"><link rel="icon" href="/i.svg">') });
    await silent('A10', { 'index.html': '<!doctype html><html lang="en"><head><title>App</title><script src="a.js" defer></script></head><body><main><p>Loading…</p></main></body></html>' });
    const r = await check({ 'index.html': launch('<!-- dk-allow-file A10: a private preview, never shared -->') });
    assert.ok(r.findings.find((x) => x.id === 'A10').allowed);
  });
  test('A11 a focus ring that fades in', async () => {
    await fires('A11', { 'a.css': 'a { transition: color .2s, outline-offset .2s; }' });
    await silent('A11', { 'a.css': 'a { transition: color .2s; }\n:focus-visible { outline: 2px solid; }' });
  });
  test('C1 the 2026 words', async () => {
    await fires('C1', { 'index.html': page('<p>We delve into a rich tapestry of bespoke, robust and powerful flavours.</p>') });
    await silent('C1', { 'index.html': page('<p>The Old Testament, a robin and a kingdom.</p>') });
  });
  test('C2 the placeholder cast in testimonials and logo rows', async () => {
    await fires('C2', { 'index.html': page('<div class="testimonial"><p>"They fixed our roof in a single afternoon and cleaned up."</p><cite>Sarah Johnson</cite></div>') });
    await fires('C2', { 'index.html': page('<div class="logos"><img src="a.svg" alt="Northwind"><img src="b.svg" alt="Kestrel"><span>Halcyon</span></div>') });
    await fires('C2', { 'index.html': page('<p>Used by TechCorp every day.</p>') });
  });
  test('C2 the cast is fine outside those places, or as the site\'s own name', async () => {
    await silent('C2', { 'index.html': page('<p>A kestrel hovered over the apex of the roof on halcyon days.</p><p class="note">Our baker Maria Garcia opens at 7.</p>') });
    await silent('C2', { 'index.html': page('<div class="logos"><span>Zenith</span></div>').replace('<title>A test page</title>', '<title>Zenith Bakery</title>') });
  });
  test('C8 second-generation copy tells', async () => {
    const cases = [
      '<h2>Fresh bread. Every morning.</h2><h2>Real butter. No shortcuts.</h2>',
      '<h2>Four projects, four very different problems</h2>',
      '<p>It isn\'t a bakery, it\'s a habit. We bake rather than buy, and use butter instead of oil.</p>',
      '<p>No forms, no back-and-forth. No apps, no waiting.</p>',
      '<p>We are honest about flour and genuinely care.</p>',
      '<p>We bake twice a day, ensuring every loaf is fresh.</p>',
      '<p>We proof the dough for two days. The result? A crust that crackles.</p>',
      '<p>Below, you\'ll find our opening hours.</p>',
      '<p>Nestled in the heart of the old town.</p>',
      '<p>Fresh bread may help you start the day.</p>',
    ];
    for (const c of cases) await fires('C8', { 'index.html': page(c) });
  });
  test('C8 not for plain copy', async () => {
    await silent('C8', { 'index.html': page('<h2>Bread from 7am, soup by noon</h2><p>We bake sourdough and rye every morning. Questions about an order? Call the shop. The bread is not sliced. Open Tuesday to Saturday.</p><p>Our journey to the market takes ten minutes.</p>') });
  });
  test('C9 the fake send', async () => {
    const f = await fires('C9', { 'a.js': "form.addEventListener('submit', (e) => {\n  e.preventDefault();\n  form.innerHTML = '<p>Thanks! We will be in touch.</p>';\n});" });
    assert.equal(f[0].level, 'FAIL');
    await silent('C9', { 'a.js': "form.addEventListener('submit', async (e) => {\n  e.preventDefault();\n  await fetch('/api/order', { method: 'POST', body: new FormData(form) });\n  form.innerHTML = '<p>Thanks, your order is in.</p>';\n});" });
    await silent('C9', { 'a.js': "form.addEventListener('submit', (e) => { if (!ok()) { e.preventDefault(); err.textContent = 'Please check the phone number'; } });" });
  });
  test('C10 a stale copyright year', async () => {
    const y = new Date().getFullYear();
    await fires('C10', { 'index.html': page(`<footer><p>© ${y - 1} Bramble Bakery</p></footer>`) });
    await silent('C10', { 'index.html': page(`<footer><p>© 2019–${y} Bramble Bakery</p><p>Baking since 1987.</p></footer>`) });
  });
  test('I7 a drawn browser bar', async () => {
    await fires('I7', { 'index.html': page('<div class="browser-bar"><span></span><span></span><span></span></div>') });
    await fires('I7', { 'index.html': page('<div class="window"><div class="bar"><i class="dot red"></i><i class="dot yellow"></i><i class="dot green"></i></div></div>') });
    await silent('I7', { 'index.html': page('<figure><img src="shot.webp" alt="The dashboard" width="10" height="10"></figure><div class="dots"><button aria-label="1"></button></div>') });
  });
  test('I8 autoplay with sound, I9 a background video without a poster', async () => {
    const f = await fires('I8', { 'index.html': page('<video autoplay loop src="a.mp4"></video>') });
    assert.equal(f[0].level, 'FAIL');
    await silent('I8', { 'index.html': page('<video autoplay muted loop playsinline src="a.mp4" poster="a.jpg"></video>') });
    await fires('I9', { 'index.html': page('<video autoplay muted loop playsinline src="a.mp4"></video>') });
    await silent('I9', { 'index.html': page('<video controls src="talk.mp4"></video>') });
  });
  test('I10 two icon libraries', async () => {
    await fires('I10', { 'index.html': page('<i class="fa fa-star"></i><i class="bi-heart"></i>', '<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">') });
    await fires('I10', { 'a.jsx': "import { FaStar } from 'react-icons/fa';\nimport { MdHome } from 'react-icons/md';" });
    await silent('I10', { 'a.jsx': "import { Star, Home } from 'lucide-react';" });
  });
  test('S3 one fact, one wording', async () => {
    await fires('S3', { 'index.html': page('<p>Call +1 (416) 555-0148.</p>'), 'about.html': page('<p>Call 416-555-0199.</p>') }, { system: 'motion: quiet' });
    await fires('S3', { 'index.html': page('<p>Open Tue–Sat, 7am–3pm.</p><footer><p>Tue–Sat 8am–4pm</p></footer>') });
    await fires('S3', { 'index.html': page('<table><tr><td>House Blend</td><td>₹420</td></tr></table><select><option>House Blend - ₹450</option></select>') });
    await fires('S3', { 'index.html': page('<a class="btn" href="/order">Order now</a><a class="btn" href="/order">Get started</a>') });
  });
  test('S3 not for one fact said the same way', async () => {
    await silent('S3', { 'index.html': page('<p>Call +1 (416) 555-0148 or <a href="tel:+14165550148">tap to call</a>.</p><p>Open Tue–Sat, 7am–3pm.</p><footer><p>Tue–Sat 7am–3pm</p></footer><a class="btn" href="/order">Order coffee</a><a class="btn" href="/order">Order coffee →</a><a href="/order">Order</a>') });
  });
});

// ---------- server templates and other stacks ----------

describe('templates and stacks', () => {
  const T = (name) => join(FIX, 'templates', name);
  const expectOnly = async (name, want) => {
    const r = await checkFiles([T(name)]);
    assert.deepEqual(r.errors, []);
    const got = r.findings.filter((f) => !f.allowed).map((f) => `${f.id} ${f.file.slice(f.file.indexOf('/check/templates/') + 17)}:${f.line}`);
    assert.deepEqual(got, want, `${name}: ${got.join(' | ')}`);
    return r;
  };
  test('Django: a layout with blocks and a page that extends it', async () => {
    await expectOnly('django', ['A3 django/templates/menu.html:19']);
  });
  test('Rails ERB: layout, page and partial', async () => {
    await expectOnly('erb', ['M1 erb/app/assets/stylesheets/application.css:14']);
  });
  test('Laravel Blade: layout component, @directives, CSS at-rules kept', async () => {
    await expectOnly('blade', ['T2 blade/resources/css/app.css:15']);
  });
  test('Thymeleaf: th:text, th:alt, th:field, [[…]]', async () => {
    await expectOnly('thymeleaf', ['A3 thymeleaf/src/main/resources/templates/index.html:28']);
  });
  test('Razor: @Model, @if blocks, @@media, asp-for labels', async () => {
    await expectOnly('razor', ['A4 razor/Pages/Shared/_Layout.cshtml:2']);
  });
  test('Go templates', async () => {
    await expectOnly('go', ['C3 go/templates/index.gohtml:26']);
  });
  test('Angular: {{ }}, [alt], [attr.aria-label], @if / @for blocks', async () => {
    await expectOnly('angular', ['A3 angular/src/app/hero/hero.component.html:15']);
  });
  test('Shopify Liquid: {% stylesheet %} is read as CSS, {% schema %} ignored', async () => {
    await expectOnly('liquid', ['M2 liquid/sections/featured.liquid:14']);
  });
  test('plain PHP: <?php ?> and <?= ?> blocks', async () => {
    await expectOnly('php', ['C2 php/index.php:24']);
  });
  test('Pug / Slim / Haml are noted, not read; generated folders (.venv) are skipped', async () => {
    const r = await checkFiles([T('pug')]);
    assert.deepEqual(r.skipped.map((p) => p.split('/').pop()), ['index.pug']);
    const { out } = await quietly(() => run([T('pug')]));
    assert.match(out, /1 Pug \/ Slim \/ Haml file not read/);
    const d = await checkFiles([T('django')]);
    assert.ok(!d.findings.some((f) => f.file.includes('.venv')));
  });
  test('template expressions show as {…} in messages', async () => {
    const r = await checkFiles([T('django')]);
    assert.match(r.findings[0].message, /\{…\}/);
  });

  const quiet = ['A3', 'A6', 'A9', 'A7', 'C1', 'C2', 'C3', 'C4', 'C5', 'C7', 'F8', 'L4'];
  const noFalseAlarms = async (name, text) => {
    const r = await check({ [name]: text });
    const bad = r.findings.filter((f) => quiet.includes(f.id));
    assert.deepEqual(bad.map((f) => `${f.id} ${f.line} ${f.message}`), [], name);
  };
  const body = (o, c) => `<nav>${o}link.title${c}</nav>
<a href="${o}link.url${c}">${o}link.title${c}</a>
<a href="${o}a${c}">${o}b${c}</a><a href="${o}c${c}">${o}d${c}</a><a href="${o}e${c}">${o}f${c}</a>
<img src="${o}photo.url${c}" alt="${o}photo.alt${c}" width="10" height="10">
<h2>${o}section.title${c}</h2>
<button type="submit">${o}label${c}</button>
<p>${o}count${c}+ ${o}noun${c}</p>`;
  test('template syntax is unknown text, never empty: Jinja, Twig, Nunjucks, Handlebars, Mustache, Go, Liquid', async () => {
    for (const name of ['a.j2', 'a.jinja', 'a.twig', 'a.njk', 'a.hbs', 'a.mustache', 'a.gohtml', 'a.tmpl', 'a.liquid', 'a.html'])
      await noFalseAlarms(name, `{# c #}{% if x %}\n${body('{{ ', ' }}')}\n{% endif %}`);
    await noFalseAlarms('b.hbs', `{{!-- c --}}{{#each items}}${body('{{{', '}}}')}{{/each}}`);
  });
  test('template syntax is unknown text: ERB, EJS, EEx, JSP, PHP, HEEx, Smarty, templ', async () => {
    for (const name of ['a.erb', 'a.html.erb', 'a.ejs', 'a.eex', 'a.leex']) await noFalseAlarms(name, `<%# c %><% if x %>${body('<%= ', ' %>')}<% end %>`);
    await noFalseAlarms('a.jsp', `<%-- c --%><c:if test="\${x}">${body('${', '}')}</c:if><a href="#"><c:out value="\${t}"/></a>`);
    await noFalseAlarms('a.php', `<?php $x = 1; ?>${body('<?= ', ' ?>')}`);
    await noFalseAlarms('a.heex', `<%# c %>${body('{@', '}')}<.link navigate={~p"/x"}>Home</.link><a href="/x"><.icon name="hero-x"/></a>`);
    await noFalseAlarms('a.tpl', `{* c *}{if $x}${body('{$', '}')}{/if}`);
    await noFalseAlarms('a.templ', `package views\n\ntempl Card(t string) {\n  ${body('{ ', ' }')}\n  if t != "" {\n    <p>{ t }</p>\n  }\n}\n`);
  });
  test('Blade components and Razor tag helpers are unknown content', async () => {
    await noFalseAlarms('a.blade.php', `{{-- c --}}@foreach($xs as $x)${body('{{ ', ' }}')}@endforeach<a href="/"><x-logo/></a>`);
    await noFalseAlarms('a.cshtml', `@model M\n@foreach (var x in Model.Xs) {\n${body('@(', ')')}\n}\n<a href="/"><partial name="_Logo" /></a>`);
  });
  test('a real problem in a template is still found, on the right line', async () => {
    const t = '{% extends "base.html" %}\n{% block content %}\n<h1>{{ title }}</h1>\n<img src="{{ img }}">\n{% endblock %}\n';
    const f = await fires('A3', { 'page.html': t });
    assert.equal(f[0].line, 4);
    await fires('A3', { 'p.html.erb': '<h1><%= t %></h1>\n<%= image_tag x %>\n<img src="<%= y %>">' });
    await fires('C3', { 'v.blade.php': '<h1>{{ $t }}</h1>\n<button>Go 🚀</button>' });
  });
  test('partials never get the full-document checks; a layout with <html> does', async () => {
    await silent('A4', { 'card.html': '{% for c in cards %}<h1>{{ c }}</h1><h1>x</h1>{% endfor %}' });
    await silent('A5', { 'card.html': '<h1>{{ a }}</h1><h1>{{ b }}</h1>' });
    await silent('A5', { 'base.html': '<!doctype html><html lang="{{ l }}"><head><title>{% block t %}{% endblock %}</title></head><body><header><nav><a href="/">Home</a> <a href="/a">About us and our story</a></nav></header>{% block content %}{% endblock %}<footer>Address, phone and the opening hours of the shop on Kerr Street</footer></body></html>' });
    const f = await fires('A4', { 'base.html.erb': '<!DOCTYPE html>\n<html>\n<head><title><%= t %></title></head><body><main><%= yield %></main></body></html>' });
    assert.equal(f[0].line, 2);
  });
  test('Lit html`…` and css`…`, Angular inline template: `…`', async () => {
    const lit = "import { LitElement, html, css } from 'lit';\nclass Card extends LitElement {\n  static styles = css`\n    :host { transition: all .2s; }\n  `;\n  render() {\n    return html`<h2>${this.title}</h2>\n      <img src=${this.src}>\n      <a href=${this.href}>${this.label}</a>`;\n  }\n}\n";
    const r = await check({ 'card.js': lit });
    assert.equal(of(r, 'A3')[0].line, 8);
    assert.equal(of(r, 'M1')[0].line, 4);
    assert.equal(of(r, 'A6').length, 0);
    const ng = "@Component({\n  selector: 'app-x',\n  template: `\n    <h2>{{ title }}</h2>\n    <button (click)=\"go()\"><svg><path d=\"\"/></svg></button>\n  `,\n})\nexport class X {}\n";
    const a = await fires('A3', { 'x.component.ts': ng });
    assert.equal(a[0].line, 5);
  });
  test('Less, indented Sass and Stylus', async () => {
    await fires('T2', { 'a.less': '@dusk: #667eea;\n@plum: #764ba2;\n.col-@{i} { color: @dusk; }\n.hero { background: linear-gradient(@dusk, @plum); }\n' });
    const s = await fires('M1', { 'a.sass': '$ink: #222\n.card\n  color: $ink\n  &:hover\n    transition: all .2s\n' });
    assert.equal(s[0].line, 5);
    await fires('M1', { 'a.styl': '.card\n  transition: all .2s\n' });
    await fires('M1', { 'b.styl': '.card {\n  transition: all .2s;\n}\n' });
    await silent('T1', { 'a.less': '@ink: #222;\n.card { color: @ink; }\n' });
    await fires('M1', { 'C.vue': '<template><div class="card">x</div></template>\n<style lang="sass">\n.card\n  transition: all .2s\n</style>\n' });
  });
});

// ---------- T · colour ----------

describe('T colour and surfaces', () => {
  test('T1 literal colour outside the tokens', async () => {
    const f = await fires('T1', { 'a.css': '.card {\n  color: #333;\n}' });
    assert.equal(f[0].level, 'FAIL');
    assert.equal(f[0].line, 2);
    await fires('T1', { 'index.html': page('<p style="color: rebeccapurple">x</p>') });
    await fires('T1', { 'index.html': page('<div class="bg-[#1a1a2e] p-4">x</div>') });
  });
  test('T1 not inside token blocks, nor for transparent / currentColor / inherit / derived colours', async () => {
    await silent('T1', { 'a.css': `:root { --ink: #222; --paper: oklch(98% 0.01 90); }
@media (prefers-color-scheme: dark) { :root { --ink: #eee; } }
[data-theme="dark"] { --ink: #eee; }
:root:not([data-theme="light"]) { --ink: #eee; }
.theme-forest { --accent: #2f5d3a; }
@theme { --color-brand: #123456; }
.card { color: var(--ink); background: transparent; border: 1px solid currentColor; fill: inherit;
  box-shadow: 0 1px 2px rgb(var(--shadow-rgb) / .2); outline-color: color-mix(in oklab, var(--ink), white 20%); }
.btn { --btn-bg: #fff; font-family: "Gold", serif; animation-name: red; }
@media print { body { color: #000; } }` });
  });
  test('T1 SVG fill attributes are WARN, currentColor is fine', async () => {
    const f = await fires('T1', { 'index.html': page('<svg><path fill="#ff0000" d="M0 0"/></svg>') });
    assert.equal(f[0].level, 'WARN');
    await silent('T1', { 'index.html': page('<svg><path fill="currentColor" stroke="none" d="M0 0"/></svg>') });
  });

  test('T2 the purple-to-blue gradient (hex, hsl, tokens, Tailwind)', async () => {
    await fires('T2', { 'a.css': '.hero { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }' });
    await fires('T2', { 'a.css': '.hero { background-image: linear-gradient(hsl(270 70% 55%), hsl(220 80% 55%)); }' });
    await fires('T2', { 'a.css': ':root { --a: #8b5cf6; --b: #3b82f6; }\n.x { background: linear-gradient(var(--a), var(--b)); }' });
    await fires('T2', { 'a.css': '.x { background: radial-gradient(circle, oklch(0.6 0.2 300), oklch(0.6 0.15 250)); }' });
    await fires('T2', { 'index.html': page('<div class="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500">x</div>') });
  });
  test('T2 not for warm, dark, or blue-to-cyan gradients', async () => {
    await silent('T2', { 'a.css': `.a { background: linear-gradient(#f6d365, #fda085); }
.b { background: linear-gradient(#0b0b1a, #1a1033); }
.c { background: linear-gradient(90deg, #2563eb, #06b6d4); }
.d { background: linear-gradient(to bottom, rgb(0 0 0 / 0), rgb(0 0 0 / .6)); }` });
    await silent('T2', { 'index.html': page('<div class="bg-gradient-to-r from-amber-200 to-orange-300">x</div>') });
  });

  test('T3 gradient text', async () => {
    await fires('T3', { 'a.css': '.t { background: linear-gradient(90deg, #e66, #36c); -webkit-background-clip: text; color: transparent; }' });
    await fires('T3', { 'index.html': page('<h2 class="bg-clip-text text-transparent bg-gradient-to-r from-pink-500 to-yellow-500">x</h2>') });
  });
  test('T3 not for image text or a padding-box clip', async () => {
    await silent('T3', { 'a.css': '.t { background: url(stone.jpg); background-clip: text; }\n.u { background: linear-gradient(#fff, #eee); background-clip: padding-box; }' });
  });

  test('T4 coloured glow: WARN, FAIL on a dark page', async () => {
    const f = await fires('T4', { 'a.css': '.c { box-shadow: 0 0 40px rgba(139, 92, 246, .6); }' });
    assert.equal(f[0].level, 'WARN');
    const g = await fires('T4', { 'a.css': 'body { background: #0b0b0b; }\n.c { box-shadow: 0 0 40px rgba(139, 92, 246, .6); }' });
    assert.equal(g[0].level, 'FAIL');
    await fires('T4', { 'index.html': page('<div class="shadow-lg shadow-cyan-500/50">x</div>') });
  });
  test('T4 not for neutral or small shadows', async () => {
    await silent('T4', { 'a.css': '.c { box-shadow: 0 10px 30px rgba(0, 0, 0, .2); }\n.d { box-shadow: 0 0 4px #8b5cf6; }\n.e:focus-visible { box-shadow: 0 0 0 3px #8b5cf6; }' });
  });

  test('T5 glass cards', async () => {
    await fires('T5', { 'a.css': '.card { backdrop-filter: blur(12px); }' });
    await fires('T5', { 'index.html': page('<div class="rounded-xl backdrop-blur-md bg-white/10">x</div>') });
  });
  test('T5 not for a sticky header or a dialog backdrop', async () => {
    await silent('T5', { 'a.css': '.site-header { position: sticky; top: 0; backdrop-filter: blur(12px); }\ndialog::backdrop { backdrop-filter: blur(4px); }\nnav { -webkit-backdrop-filter: blur(8px); }' });
    await silent('T5', { 'index.html': page('<header class="sticky top-0 backdrop-blur">x</header>') });
  });

  test('T6 blobs', async () => {
    await fires('T6', { 'a.css': '.x { filter: blur(80px); }' });
    await fires('T6', { 'index.html': page('<div class="hero-blob" aria-hidden="true"></div>') });
    await fires('T6', { 'a.css': '.o1 { position: absolute; background: radial-gradient(#f0f, transparent); }\n.o2 { position: absolute; background: radial-gradient(#0ff, transparent); }' });
  });
  test('T6 not for small blurs or a "spotlight" section with content', async () => {
    await silent('T6', { 'a.css': '.x { filter: blur(4px); }\n.v { background: radial-gradient(#fff, #eee); }' });
    await silent('T6', { 'index.html': page('<section class="spotlight"><h2>Customer spotlight</h2><p>Mira runs the shop.</p></section>') });
  });

  test('T7 palette too big', async () => {
    await fires('T7', { 'a.css': ':root { --a: #e11d48; --b: #16a34a; --c: #2563eb; --d: #f59e0b; --paper: #faf7f2; --ink: #1d1b18; }' });
    await fires('T7', { 'a.css': ':root { ' + Array.from({ length: 18 }, (_, i) => `--g${i}: #${(16 + i * 12).toString(16).repeat(3)};`).join(' ') + ' }' });
    await fires('T7', { 'a.css': '.a { color: #e11d48; }\n.b { color: #16a34a; }\n.c { color: #2563eb; }' });
  });
  test('T7 not for the twelve roles dk init writes (neutral steps plus one accent and its band)', async () => {
    await silent('T7', { 'a.css': ':root { --bg: oklch(97.5% 0.008 95); --bg-2: oklch(95% 0.012 92); --bg-3: oklch(92% 0.015 90); --text: oklch(21% 0.01 80); --text-2: oklch(36% 0.01 80); --text-3: oklch(46% 0.01 80); --line: oklch(87% 0.012 85); --line-2: oklch(60% 0.015 85); --accent: oklch(45% 0.13 262); --on-accent: oklch(98% 0.005 262); --band: oklch(93% 0.025 95); --on-band: oklch(21% 0.01 80); }' });
  });
  test('T7 not for a small palette with state colours', async () => {
    await silent('T7', { 'a.css': ':root { --paper: #f4f0e8; --ink: #1d1b18; --muted: #5c564d; --line: #d9d1c3; --accent: #7a3e1d; --accent-2: #2f5d3a; --success: #1a7f37; --danger: #c62828; --warning: #b26a00; }' });
  });

  test('T8 pure white on pure black', async () => {
    await fires('T8', { 'a.css': 'body { background: #000; color: #fff; }' });
    await fires('T8', { 'a.css': ':root { --bg: #000000; --text: #ffffff; }' });
  });
  test('T8 not for near-black and off-white', async () => {
    await silent('T8', { 'a.css': 'body { background: #111214; color: #f2f0eb; }\n:root { --bg: #111214; --text: #f2f0eb; }' });
  });
});

// ---------- F · fonts ----------

const gf = (q) => `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${q}&display=swap">`;

describe('F fonts and type', () => {
  test('F1 more than two families', async () => {
    const f = await fires('F1', { 'index.html': page('', gf('family=Fraunces:wght@600&family=Source+Sans+3:wght@400')), 'a.css': 'h3 { font-family: "Lora", serif; }' });
    assert.match(f[0].message, /3 font families/);
  });
  test('F1 not for two families plus a monospace on a page with code, or system stacks', async () => {
    await silent('F1', { 'index.html': page('<pre><code>npm i</code></pre>', gf('family=Fraunces:wght@600&family=Source+Sans+3:wght@400')), 'a.css': ':root { --font-mono: "JetBrains Mono", monospace; }\ncode { font-family: var(--font-mono); }\nbutton { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }' });
  });

  test('F2 an AI-default face as the main face', async () => {
    await fires('F2', { 'a.css': ':root { --font-body: "Inter", sans-serif; }' });
    await fires('F2', { 'index.html': page('', gf('family=Poppins:wght@600')) });
  });
  test('F2 not when the AI face is only a fallback', async () => {
    await silent('F2', { 'a.css': ':root { --font-body: "Söhne", "Inter", Roboto, sans-serif; }\nbody { font-family: system-ui, -apple-system, Roboto, sans-serif; }' });
  });

  test('F3 body text under 16px', async () => {
    await fires('F3', { 'a.css': 'p { font-size: 14px; }' });
    await fires('F3', { 'a.css': 'body { font-size: 0.875rem; }' });
    await fires('F3', { 'a.css': 'article p { font-size: clamp(0.8rem, 1vw, 1rem); }' });
    await fires('F3', { 'a.css': '.prose li { font-size: 15px; }' });
    await fires('F3', { 'a.css': 'figcaption { font-size: 11px; }' });
    await fires('F3', { 'a.css': 'html { font-size: 62.5%; }' });
    await fires('F3', { 'index.html': page('<p class="text-sm">' + 'A long paragraph of reading text that goes on for a good while. '.repeat(3) + '</p>') });
  });
  const longP = 'Every batch is small-roasted on Tuesdays and Fridays, so the beans arrive fresh.';
  test('F3 small text (WARN) in card and footer paragraphs on a marketing page', async () => {
    const card = (t) => `<div class="feature-card"><h3>${t}</h3><p>${longP}</p></div>`;
    const html = page(`<section class="features">${card('Fresh')}${card('Sourced')}${card('Shipped')}</section><footer><div class="footer-col"><p>${longP}</p></div></footer>`);
    const f = await fires('F3', { 'index.html': html, 'a.css': '.feature-card p { font-size: 15px; }\n.footer-col p { font-size: 0.875rem; }\n.coffee-desc { font-size: 15px; }' });
    assert.equal(f.length, 2);
    assert.ok(f.every((x) => x.level === 'WARN' && /small text/.test(x.message)));
    const c = await fires('F3', { 'index.html': page(`<p class="coffee-desc">${longP}</p><p>${longP}</p><p>${longP}</p>`), 'a.css': '.coffee-desc { font-size: 15px; }' });
    assert.equal(c[0].level, 'WARN');
    const reading = await fires('F3', { 'index.html': html, 'a.css': 'article p { font-size: 15px; }' });
    assert.equal(reading[0].level, 'FAIL', 'reading text stays FAIL');
  });
  test('F3 small text not for app shells, captions, labels, author lines or 13px hints', async () => {
    const shell = '<!doctype html><html lang="en"><head><title>App</title><script src="app.js" defer></script></head><body><main id="main" class="page"><p class="muted">Loading…</p></main></body></html>';
    await silent('F3', { 'index.html': shell, 'a.css': '.card p { font-size: 14px; }' });
    await silent('F3', { 'index.html': page(`<p class="hero__next">${longP}</p><div class="testimonial-author"><strong>Mira Patel</strong><span>Hamilton, a regular since the day we opened</span></div><p class="price-note">${longP}</p><p class="intro">${longP}</p>`),
      'a.css': '.hero__next { font-size: 13px; }\n.testimonial-author span { font-size: 14px; }\n.price-note { font-size: 14px; }\n.card p { font-size: 14px; }\n:where([data-slot]:not(a, span, td)) { font-size: 14px; }' });
  });
  test('F3 not for 16px+ text, captions at 13px, footer small print, or the 62.5% trick done right', async () => {
    await silent('F3', { 'a.css': 'p { font-size: 1.125rem; }\nsmall, figcaption, .caption { font-size: 13px; }\nfooter p { font-size: 14px; }\n.badge { font-size: 12px; }\n.card p { font-size: 14px; }\np.meta { font-size: 14px; }' });
    await silent('F3', { 'a.css': 'html { font-size: 62.5%; }\nbody { font-size: 1.8rem; }' });
    await silent('F3', { 'index.html': page('<p class="text-sm">Posted 3 May</p>') });
  });

  test('F4 font-family outside the tokens', async () => {
    await fires('F4', { 'a.css': '.x { font-family: "Lora", serif; }' });
  });
  test('F4 not for tokens, var(), inherit, or system monospace stacks', async () => {
    await silent('F4', { 'a.css': ':root { --font-body: "Lora", serif; }\nbody { font-family: var(--font-body); }\ncode { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }\nbutton { font: inherit; }\n.icon { font-family: "Material Symbols Outlined"; }' });
  });

  test('F5 font-display', async () => {
    await fires('F5', { 'a.css': '@font-face { font-family: X; src: url(x.woff2) format("woff2"); }' });
    await fires('F5', { 'index.html': page('', '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces">') });
  });
  test('F5 not when font-display / display=swap is there', async () => {
    await silent('F5', { 'a.css': '@font-face { font-family: X; src: url(x.woff2); font-display: swap; }', 'index.html': page('', gf('family=Fraunces')) });
  });

  test('F6 more than four weights', async () => {
    await fires('F6', { 'index.html': page('', gf('family=Fraunces:wght@300;400;500;600;700;800')) });
  });
  test('F6 not for four styles, a variable range counts once', async () => {
    await silent('F6', { 'index.html': page('', gf('family=Fraunces:wght@300..900&family=Source+Sans+3:ital,wght@0,400;0,600;1,400')) });
  });

  test('F7 line length', async () => {
    await fires('F7', { 'a.css': 'p { max-width: 90ch; }' });
    await fires('F7', { 'index.html': page('<p>' + 'This sentence is long enough to need a reading width on any wide screen. '.repeat(5) + '</p>'), 'a.css': 'body { margin: 0; }' });
  });
  test('F7 not with a measure', async () => {
    await silent('F7', { 'a.css': 'p { max-width: 65ch; }', 'index.html': page('<p>' + 'This sentence is long enough to need a reading width on any wide screen. '.repeat(5) + '</p>') });
    await silent('F7', { 'a.css': '.container { max-width: 1200px; }' });
  });

  test('F8 eyebrow labels above headings', async () => {
    const f = await fires('F8', { 'a.css': '.kicker { text-transform: uppercase; letter-spacing: .15em; }', 'index.html': page('<span class="kicker">Features</span>\n<h2>Built for teams</h2>\n<span class="kicker">Pricing</span>\n<h2>Simple plans</h2>') });
    assert.equal(f.length, 2);
    await fires('F8', { 'index.html': page('<p class="text-xs uppercase tracking-widest">One</p><h2>A</h2><p class="text-xs uppercase tracking-widest">Two</p><h2>B</h2>') });
  });
  test('F8 capitals typed in the HTML, spaced out (px read against the font size)', async () => {
    const html = page('<section><p class="strip-title">TRUSTED BY COFFEE LOVERS AT</p><div class="logos"><span>A</span></div></section>\n<span class="eyebrow">WHY CHOOSE US</span>\n<h2>Why people choose us</h2>');
    const f = await fires('F8', { 'index.html': html, 'a.css': '.strip-title { font-size: 13px; letter-spacing: 3px; }\n.eyebrow { font-size: 13px; letter-spacing: 2px; }' });
    assert.equal(f.length, 2);
    assert.ok(f.some((x) => /TRUSTED BY/.test(x.message)));
  });
  test('F8 not for slight spacing on large type, logos, or one-word capitals', async () => {
    const html = page('<header><a class="logo" href="/">KAAPI WORKS</a></header><p class="strip-title">TRUSTED BY COFFEE LOVERS AT</p><div class="logos"><span>A</span></div>\n<span class="tag">NEW</span>\n<h2>Our coffees</h2>');
    await silent('F8', { 'index.html': html, 'a.css': '.strip-title { font-size: 32px; letter-spacing: 1px; }\n.logo { letter-spacing: 4px; }\n.tag { letter-spacing: 2px; }' });
  });
  test('F8 not for one kicker, or small text that is not spaced capitals', async () => {
    await silent('F8', { 'a.css': '.kicker { text-transform: uppercase; letter-spacing: .15em; }', 'index.html': page('<span class="kicker">Menu</span>\n<h2>Lunch</h2>\n<p class="date">3 May</p>\n<h2>Dinner</h2>') });
  });
});

// ---------- M · motion ----------

describe('M motion', () => {
  test('M1 transition: all, implicit all, transition-all', async () => {
    await fires('M1', { 'a.css': '.a { transition: all .3s ease; }' });
    await fires('M1', { 'a.css': '.a { transition: .3s ease-in-out; }' });
    await fires('M1', { 'index.html': page('<a class="transition-all" href="/x">x</a>') });
  });
  test('M1 not for named properties', async () => {
    await silent('M1', { 'a.css': '.a { transition: transform .2s ease, opacity .2s; }\n.b { transition: none; }\n.c { transition-property: color, background-color; }' });
  });

  test('M2 layout animation (transition, keyframes, GSAP)', async () => {
    await fires('M2', { 'a.css': '.a { transition: width .3s; }' });
    await fires('M2', { 'a.css': '@keyframes open { from { height: 0 } to { height: 200px } }' });
    await fires('M2', { 'a.js': "gsap.to('.panel', { height: 200, duration: .4 });" });
    await fires('M2', { 'b.js': "const intro = gsap.timeline();\nintro.from('.hero', { top: 40 });" });
  });
  test('M2 not for transform and opacity', async () => {
    await silent('M2', { 'b.js': "import { gsap } from 'gsap';\nconst items = Array.from({ length: 3, width: 2 });" });
    await silent('M2', { 'a.css': '.a { transition: transform .3s; }\n@keyframes rise { from { transform: translateY(8px) } to { transform: none } }', 'a.js': "gsap.to('.p', { x: 100, opacity: 1, scrollTrigger: { start: 'top top', end: 'bottom top' } });" });
  });

  test('M3 motion with no reduced-motion handling', async () => {
    await fires('M3', { 'a.css': '@keyframes spin { to { transform: rotate(1turn) } }\n.s { animation: spin 1s; }' });
    await fires('M3', { 'a.js': "gsap.to('.hero', { y: -20 });" });
    await fires('M3', { 'a.css': '.card { transition: transform .4s; }\n.card:hover { transform: translateY(-4px); }' });
  });
  test('M3 not when reduced motion is handled, or for short colour transitions', async () => {
    await silent('M3', { 'a.css': '@keyframes spin { to { transform: rotate(1turn) } }\n.s { animation: spin 1s; }\n@media (prefers-reduced-motion: reduce) { .s { animation: none; } }' });
    await silent('M3', { 'a.js': "const mm = gsap.matchMedia();\nmm.add('(prefers-reduced-motion: no-preference)', () => { gsap.to('.hero', { y: -20 }); });" });
    await silent('M3', { 'a.css': '.link { transition: color .15s; }\n.btn { transition: transform .12s; }' });
    await silent('M3', { 'App.jsx': "import { MotionConfig } from 'motion/react';\nexport const App = ({ children }) => <MotionConfig reducedMotion=\"user\">{children}</MotionConfig>;", 'Card.jsx': "import { motion } from 'motion/react';\nexport const Card = () => <motion.div animate={{ y: 0 }}>Hi</motion.div>;" });
  });

  test('M4 content hidden until script runs', async () => {
    await fires('M4', { 'a.css': '.reveal { opacity: 0; }' });
    await fires('M4', { 'a.css': '[data-aos] { opacity: 0; }' });
    await fires('M4', { 'a.css': '.fade-up { visibility: hidden; }' });
    await fires('M4', { 'a.js': "gsap.from('.card', { opacity: 0, y: 30 });" });
  });
  test('M4 not when scoped under a script class, or for non-reveal selectors', async () => {
    await silent('M4', { 'a.css': '.js .reveal { opacity: 0; }\nhtml.motion-ok .fade-in { opacity: 0; }\n.modal { opacity: 0; }\n@media (scripting: enabled) { .reveal { opacity: 0; } }\n.reveal.is-visible { opacity: 1; }' });
    await silent('M4', { 'a.js': "document.documentElement.classList.add('js');\ngsap.from('.card', { opacity: 0 });" });
  });

  test('M5 debug left in', async () => {
    await fires('M5', { 'a.js': "ScrollTrigger.create({ trigger: '.a', markers: true });" });
    await fires('M5', { 'a.js': 'GSDevTools.create();' });
    await fires('M5', { 'a.js': "gsap.to('.a', { x: 10, onUpdate: () => { console.log('tick'); } });" });
  });
  test('M5 not for markers: false or logging outside callbacks', async () => {
    await silent('M5', { 'a.js': "ScrollTrigger.create({ trigger: '.a', markers: false });\nconsole.log('ready');" });
  });

  test('M6 unpinned CDN versions', async () => {
    await fires('M6', { 'index.html': page('<script src="https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js" defer></script>') });
    await fires('M6', { 'index.html': page('<script src="https://unpkg.com/lenis/dist/lenis.min.js" defer></script>') });
    await fires('M6', { 'a.js': "import x from 'https://esm.sh/motion@latest';" });
  });
  test('M6 not for exact versions', async () => {
    await silent('M6', { 'index.html': page('<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js" defer></script>\n<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r134/three.min.js" defer></script>\n<script src="https://unpkg.com/@studio-freight/lenis@1.0.42/dist/lenis.min.js" defer></script>') });
  });

  test('M7 overshoot', async () => {
    await fires('M7', { 'a.js': "gsap.to('.a', { y: 0, ease: 'elastic.out(1, 0.3)' });" });
    await fires('M7', { 'a.css': '.a { transition: transform .3s cubic-bezier(.34, 1.56, .64, 1); }' });
    await fires('M7', { 'a.jsx': "import { motion } from 'motion/react';\nconst t = { type: 'spring', bounce: 0.4 };" });
  });
  test('M7 not for settling eases', async () => {
    await silent('M7', { 'a.js': "gsap.to('.a', { y: 0, ease: 'power2.out' });", 'a.css': '.a { transition: transform .3s cubic-bezier(.2, .7, .2, 1); }' });
  });

  test('M8 banned libraries', async () => {
    const f = await fires('M8', { 'index.html': page('<div data-aos="fade-up">x</div>') });
    assert.equal(f[0].level, 'FAIL');
    await fires('M8', { 'index.html': page('<script src="https://cdn.jsdelivr.net/npm/typed.js@2.1.0/dist/typed.umd.js" defer></script>') });
    await fires('M8', { 'a.js': "const scroll = new LocomotiveScroll({ el: document.querySelector('main') });" });
    const t = await fires('M8', { 'index.html': page('<div class="card" data-tilt>x</div>') });
    assert.equal(t[0].level, 'WARN');
  });
  test('M8 not for look-alike names', async () => {
    await silent('M8', { 'index.html': page('<p>Chaos and typed notes.</p><script src="/js/vantage.js" defer></script>') });
  });

  test('M9 endless animation', async () => {
    await fires('M9', { 'a.css': '.dot { animation: pulse 2s infinite; }' });
    await fires('M9', { 'index.html': page('<svg class="animate-bounce"></svg><span class="animate-ping">New</span>') });
  });
  test('M9 not for loaders or a marquee with a pause', async () => {
    await silent('M9', { 'a.css': '.spinner { animation: spin 1s linear infinite; }\n.marquee__track { animation: scroll 30s linear infinite; }\n.marquee:hover .marquee__track { animation-play-state: paused; }\n.skeleton { animation: shimmer 1.5s infinite; }' });
  });

  test('M10 will-change in a class rule', async () => {
    await fires('M10', { 'a.css': '.card { will-change: transform; }' });
  });
  test('M10 not for auto or a state class', async () => {
    await silent('M10', { 'a.css': '.card { will-change: auto; }\n.card.is-animating { will-change: transform; }' });
  });

  test('M11 parallax', async () => {
    await fires('M11', { 'index.html': page('<div data-speed="0.8">x</div>') });
    await fires('M11', { 'a.css': '.hero { background-attachment: fixed; }' });
    await fires('M11', { 'a.js': "window.addEventListener('scroll', () => { bg.style.transform = `translateY(${window.scrollY * 0.5}px)`; });" });
  });
  test('M11 not for a plain background or a fixed-position element', async () => {
    await silent('M11', { 'a.css': '.hero { background: url(a.jpg) center / cover no-repeat; }\n.bar { position: fixed; }', 'a.js': "window.addEventListener('scroll', () => header.classList.toggle('is-scrolled', window.scrollY > 10));" });
  });

  test('M12 cursor tricks', async () => {
    await fires('M12', { 'a.css': 'body { cursor: none; }' });
    await fires('M12', { 'a.js': "document.addEventListener('mousemove', (e) => { dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; });" });
  });
  test('M12 not for pointer cursors or a spotlight variable', async () => {
    await silent('M12', { 'a.css': '.btn { cursor: pointer; }', 'a.js': "card.addEventListener('pointermove', (e) => { card.style.setProperty('--x', e.offsetX + 'px'); });" });
  });

  test('M13 smooth scrolling ignoring the setting', async () => {
    await fires('M13', { 'a.css': 'html { scroll-behavior: smooth; }' });
  });
  test('M13 not when guarded or reset for reduced motion', async () => {
    await silent('M13', { 'a.css': '@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }' });
    await silent('M13', { 'a.css': 'html { scroll-behavior: smooth; }\n@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }' });
  });

  test('M14 the motion budget for each level', async () => {
    await fires('M14', { 'a.js': "const mm = gsap.matchMedia(); mm.add('(prefers-reduced-motion: no-preference)', () => gsap.to('.a', { x: 1 }));" }, { motion: 'quiet' });
    await fires('M14', { 'a.css': '.reveal { transition: transform .5s; }\n@media (prefers-reduced-motion: reduce) { * { transition: none; } }', 'index.html': '<!doctype html><html lang="en"><head><title>x</title></head><body><main><h1 class="reveal">Hi</h1></main></body></html>' }, { motion: 'still' });
    await silent('M14', { 'a.css': '.motion [data-reveal].is-in { transition: opacity .7s, transform .7s; }\n@media (prefers-reduced-motion: reduce) { * { transition: none; } }', 'index.html': '<!doctype html><html lang="en"><head><title>x</title></head><body><main><h1>Hi</h1></main></body></html>' }, { motion: 'still' });
    await fires('M14', { 'a.js': "gsap.matchMedia();\nScrollTrigger.create({ pin: true });\nScrollTrigger.create({ pin: true });" }, { motion: 'cinematic' });
    await fires('M14', { 'a.css': '.js .fade-up { opacity: 0 }\n.js .slide-in { opacity: 0 }\n@media (prefers-reduced-motion: reduce) {}' }, { motion: 'quiet' });
  });
  test('M14 not within budget', async () => {
    await silent('M14', { 'a.js': "gsap.matchMedia();\nScrollTrigger.create({ pin: true });" }, { motion: 'cinematic' });
    await silent('M14', { 'a.css': '.js [data-reveal] { opacity: 0; transition: opacity .6s; }\n.js [data-reveal].is-in { opacity: 1; }' }, { motion: 'quiet' });
  });
});

// ---------- L · layout ----------

describe('L layout', () => {
  test('L1 overflow-x hidden on the page, 100vw', async () => {
    await fires('L1', { 'a.css': 'body { overflow-x: hidden; }' });
    await fires('L1', { 'a.css': '.full { width: 100vw; }' });
    await fires('L1', { 'index.html': page('<div class="w-screen">x</div>') });
  });
  test('L1 not for clip, or 100vw on a fixed overlay', async () => {
    await silent('L1', { 'a.css': 'body { overflow-x: clip; }\n.overlay { position: fixed; inset: 0; width: 100vw; }\n.table-wrap { overflow-x: hidden; }' });
  });

  test('L2 no capped container', async () => {
    await fires('L2', { 'index.html': page('<p>x</p>'), 'a.css': 'body { margin: 0; }' });
  });
  test('L2 not with a container', async () => {
    await silent('L2', { 'index.html': page('<p>x</p>'), 'a.css': '.wrap { max-width: 70rem; margin-inline: auto; }' });
    await silent('L2', { 'index.html': page('<div class="max-w-5xl mx-auto">x</div>') });
  });

  test('L3 centred everything', async () => {
    await fires('L3', { 'a.css': '.a { text-align: center }\n.b { text-align: center }\n.c { text-align: center }\n.d { text-align: center }\n.e { text-align: left }' });
  });
  test('L3 not for one centred moment', async () => {
    await silent('L3', { 'a.css': '.hero { text-align: center }\n.a { text-align: left }\n.b { text-align: left }\n.c { text-align: start }' });
  });

  const card = (title, icon = '<svg viewBox="0 0 24 24"><path d="M0 0"/></svg>') => `<div class="feature">${icon}<h3>${title}</h3><p>A short line about ${title.toLowerCase()}.</p></div>`;
  test('L4 the three-card feature row', async () => {
    await fires('L4', { 'index.html': page(`<section><h2>Features</h2><div class="grid">${card('Fast')}${card('Secure')}${card('Simple')}</div></section>`) });
    await fires('L4', { 'index.html': page(`<div class="grid">${card('Fast', '<span>⚡</span>')}${card('Secure', '<span>🔒</span>')}${card('Simple', '<span>✨</span>')}${card('Open', '<span>📂</span>')}</div>`) });
  });
  test('L4 in JSX with icons from an icon package', async () => {
    const card = (I, t) => `<div className="p-6 rounded-xl"><${I} className="w-6 h-6" /><h3>${t}</h3><p>Short line about ${t}.</p></div>`;
    await fires('L4', { 'F.jsx': `import { Zap, Lock, Star } from 'lucide-react';\nexport const F = () => (\n  <section className="grid">${card('Zap', 'Fast')}${card('Lock', 'Safe')}${card('Star', 'Loved')}</section>\n);` });
  });
  test('L4 not for a 3-item nav or footer, or photo cards', async () => {
    await silent('L4', { 'index.html': page(`<nav><ul><li><a href="/a"><svg></svg>A</a></li><li><a href="/b"><svg></svg>B</a></li><li><a href="/c"><svg></svg>C</a></li></ul></nav>
<footer><div class="cols">${card('Company')}${card('Support')}${card('Legal')}</div></footer>
<div class="team"><div class="person"><img src="a.jpg" alt="Ana" width="400" height="400"><h3>Ana</h3><p>Baker</p></div><div class="person"><img src="b.jpg" alt="Ben" width="400" height="400"><h3>Ben</h3><p>Barista</p></div><div class="person"><img src="c.jpg" alt="Cy" width="400" height="400"><h3>Cy</h3><p>Owner</p></div></div>`) });
  });

  test('L5 100vh without svh', async () => {
    await fires('L5', { 'a.css': '.hero { min-height: 100vh; }' });
    await fires('L5', { 'index.html': page('<section class="h-screen">x</section>') });
  });
  test('L5 not with an svh version', async () => {
    await silent('L5', { 'a.css': '.hero { min-height: 100vh; min-height: 100svh; }\n.a { height: 20vh; }' });
    await silent('L5', { 'index.html': page('<section class="h-screen h-svh">x</section>') });
  });

  test('L6 a card inside a card', async () => {
    await fires('L6', { 'a.css': '.card { border: 1px solid var(--line); border-radius: 8px; }', 'index.html': page('<div class="card"><div class="card">x</div></div>') });
    await fires('L6', { 'index.html': page('<div class="rounded-xl border p-6"><div class="rounded-lg shadow p-4">x</div></div>') });
  });
  test('L6 not for a button or badge inside a card', async () => {
    await silent('L6', { 'a.css': '.card { border: 1px solid var(--line); border-radius: 8px; }\n.btn { border: 1px solid; border-radius: 6px; }', 'index.html': page('<div class="card"><a class="btn" href="/x">Go</a><span class="badge rounded border">New</span></div>') });
  });

  test('L7 too many radii or shadows', async () => {
    await fires('L7', { 'a.css': '.a { border-radius: 4px }\n.b { border-radius: 8px }\n.c { border-radius: 12px }\n.d { border-radius: 20px }' });
    await fires('L7', { 'a.css': '.a { box-shadow: 0 1px 2px #0001 }\n.b { box-shadow: 0 4px 8px #0002 }\n.c { box-shadow: 0 10px 30px #0003 }' });
  });
  test('L7 not for circles, pills and focus rings', async () => {
    await silent('L7', { 'a.css': '.a { border-radius: 6px }\n.b { border-radius: 12px }\n.avatar { border-radius: 50% }\n.pill { border-radius: 9999px }\n.c { box-shadow: var(--shadow) }\n:focus-visible { box-shadow: 0 0 0 3px blue }\n.d { box-shadow: inset 0 0 0 1px var(--line) }' });
  });
});

// ---------- A · access ----------

describe('A access', () => {
  test('A1 no focus-visible style anywhere', async () => {
    const f = await fires('A1', { 'index.html': page('<a href="/menu">See the menu</a>'), 'a.css': 'body { margin: 0; }' });
    assert.equal(f[0].level, 'FAIL');
    await silent('A1', { 'partial.html': '<a href="/menu">See the menu</a>' }); // no stylesheet read: unknown
  });
  test('A1 not with a focus-visible style', async () => {
    await silent('A1', { 'index.html': page('<a href="/menu">See the menu</a>'), 'a.css': ':focus-visible { outline: 2px solid var(--accent); }' });
    await silent('A1', { 'index.html': page('<a class="focus-visible:ring-2" href="/menu">See the menu</a>') });
  });

  test('A2 outline removed without a replacement', async () => {
    await fires('A2', { 'a.css': '.btn:focus { outline: none; }' });
    await fires('A2', { 'a.css': 'button { outline: 0; }' });
    await fires('A2', { 'index.html': page('<button class="focus:outline-none">Send</button>') });
  });
  test('A2 not for the :not(:focus-visible) pattern or a replaced family', async () => {
    await silent('A2', { 'a.css': ':focus:not(:focus-visible) { outline: none; }\n.btn:focus { outline: none; }\n.btn:focus-visible { outline: 2px solid; }\n.input:focus { outline: none; box-shadow: 0 0 0 3px var(--focus); }' });
    await silent('A2', { 'index.html': page('<button class="focus:outline-none focus-visible:ring-2">Send</button>') });
  });

  test('A3 images without alt, icon-only buttons', async () => {
    await fires('A3', { 'index.html': page('<img src="a.jpg" width="10" height="10">') });
    await fires('A3', { 'index.html': page('<a href="/x"><svg viewBox="0 0 1 1"><path d="M0 0"/></svg></a>') });
  });
  test('A3 not for alt="" or named icons', async () => {
    await silent('A3', { 'index.html': page('<img src="a.jpg" alt="">\n<button aria-label="Close"><svg></svg></button>\n<a href="/x"><svg><title>Home</title></svg></a>') });
  });

  test('A4 lang, viewport, title', async () => {
    const f = await fires('A4', { 'index.html': '<!doctype html><html><head></head><body><h1>x</h1></body></html>' });
    assert.equal(f.length, 3);
  });
  test('A4 not for a complete page or a fragment', async () => {
    await silent('A4', { 'index.html': page(), 'partial.html': '<div class="x"><p>Fragment</p></div>' });
  });

  test('A5 one h1, no skipped levels', async () => {
    await fires('A5', { 'index.html': '<!doctype html><html lang="en"><head><title>x</title></head><body><main><h2>x</h2></main></body></html>' });
    const two = await fires('A5', { 'index.html': page('<h1>Again</h1>') });
    assert.equal(two[0].level, 'FAIL');
    const skip = await fires('A5', { 'index.html': page('<h2>Two</h2><h4>Four</h4>') });
    assert.equal(skip[0].level, 'WARN');
  });
  test('A5 not for good order, nor for components', async () => {
    await silent('A5', { 'index.html': page('<h2>Two</h2><h3>Three</h3><h2>Two</h2>'), 'Card.jsx': 'export const C = () => <div><h3>Card</h3></div>;' });
  });

  test('A6 nameless links and fields', async () => {
    await fires('A6', { 'index.html': page('<a href="/x"></a>') });
    await fires('A6', { 'index.html': page('<input type="email" placeholder="Email">') });
    await fires('A6', { 'index.html': page('<a href="/x"><img src="a.png" alt=""></a>') });
  });
  test('A6 not for labelled fields and named controls', async () => {
    await silent('A6', { 'index.html': page('<label for="e">Email</label><input id="e" type="email">\n<label>Name <input type="text"></label>\n<input type="search" aria-label="Search">\n<input type="hidden" name="t">\n<button type="submit">Send</button>\n<a href="/x" aria-label="Home"></a>\n<a href="/y"><img src="logo.svg" alt="Bramble Bakery"></a>\n<a href="/post" tabindex="-1" aria-hidden="true"><img src="p.jpg" alt=""></a>') });
    await silent('A6', { 'Link.jsx': 'export const L = ({ children }) => <a href="/x">{children}</a>;' });
  });

  test('A7 vague link text, untitled iframes', async () => {
    await fires('A7', { 'index.html': page('<a href="/story">Read more</a>') });
    await fires('A7', { 'index.html': page('<iframe src="https://example.org/map"></iframe>') });
  });
  test('A7 not for descriptive links or titled iframes', async () => {
    await silent('A7', { 'index.html': page('<a href="/story">Read the case study</a><a href="/more" aria-label="More recipes">More</a><iframe title="Map to the bakery" src="x"></iframe>') });
  });

  test('A8 main landmark and skip link', async () => {
    await fires('A8', { 'index.html': '<!doctype html><html lang="en"><head><title>x</title></head><body><h1>x</h1></body></html>' });
    const links = Array.from({ length: 6 }, (_, i) => `<a href="/p${i}">Page ${i}</a>`).join('');
    await fires('A8', { 'index.html': page(`<nav>${links}</nav>`) });
  });
  test('A9 links that go nowhere, three or more', async () => {
    const f = await fires('A9', { 'index.html': page('<footer><a href="#">Gift Cards</a><a href="#">Careers</a><a href="javascript:void(0)">Blog</a><a href="" aria-label="Instagram"><svg></svg></a></footer>') });
    assert.equal(f[0].level, 'WARN');
    assert.match(f[0].message, /4 links go nowhere/);
    assert.match(f[0].message, /"Gift Cards"/);
  });
  test('A9 not for two, for in-page anchors, or for script controls', async () => {
    await silent('A9', { 'index.html': page('<a href="#">Top</a><a href="#">Back</a><a href="#menu">Menu</a><a href="#hours">Hours</a><a href="#find">Find us</a>') });
    await silent('A9', { 'index.html': page('<a href="#" aria-controls="nav" aria-expanded="false">Menu</a><a href="#" onclick="openCart()">Cart</a><a href="#" role="button">More</a><a href="#">Top</a>') });
  });
  test('A8 not with main and a skip link', async () => {
    const links = Array.from({ length: 6 }, (_, i) => `<a href="/p${i}">Page ${i}</a>`).join('');
    await silent('A8', { 'index.html': page(`<a class="skip-link" href="#main">Skip to content</a><nav>${links}</nav>`) });
  });
});

// ---------- C · copy ----------

describe('C content and copy', () => {
  test('C1 AI phrasing, on the right line', async () => {
    const html = page('<p>We bake bread.</p>\n<p>Unlock seamless\n  growth with our next-gen platform.</p>');
    const f = await fires('C1', { 'index.html': html });
    assert.equal(f[0].line, lineOf(html, 'Unlock seamless'));
    assert.match(f[0].message, /"unlock", "seamless", "next-gen"/);
    await fires('C1', { 'index.html': page("<p>In today’s fast-paced world, take your business to the next level.</p>") });
  });
  test('C1 not for plain copy', async () => {
    await silent('C1', { 'index.html': page('<p>The lock on the side door opens with the brass key. We bake from 7am.</p><script>const unlock = 1;</script>') });
  });

  test('C2 placeholders and invented proof', async () => {
    await fires('C2', { 'index.html': page('<p>Lorem ipsum dolor sit amet.</p>') });
    await fires('C2', { 'index.html': page('<p>Jane Doe, Marketing lead</p>') });
    await fires('C2', { 'index.html': page('<p>Trusted by Acme and Globex.</p>') });
    await fires('C2', { 'index.html': page('<a href="mailto:hello@example.com">Write to us</a>') });
    await fires('C2', { 'index.html': page('<div class="review"><p>★★★★★</p><p>Best purchase of my life, would buy again.</p></div>') });
    await fires('C2', { 'index.html': page('<div class="testimonial"><p>"This product changed how our whole team works every single day."</p></div>') });
    await fires('C2', { 'index.html': page('<footer><p>© 2025 Your Company</p></footer>') });
  });
  test('C2 a reviewer signed "Firstname X." (FAIL) and a logo or press strip (WARN)', async () => {
    const t = await fires('C2', { 'index.html': page('<section id="testimonials"><div class="testimonial-card"><p>"Super fresh beans and lightning-fast delivery every time."</p><strong>Priya S.</strong><span>Bangalore</span></div></section>') });
    assert.ok(t.some((f) => f.level === 'FAIL' && /Priya S\./.test(f.message)));
    const s = await fires('C2', { 'index.html': page('<section class="logo-strip"><p>TRUSTED BY COFFEE LOVERS AT</p><div class="logos"><span>BrewDaily</span><span>The Bean Journal</span><span>UrbanSip</span></div></section>') });
    assert.ok(s.some((f) => f.level === 'WARN' && /permission and proof/.test(f.message)));
    await fires('C2', { 'index.html': page('<h2>As seen in</h2><ul><li><img src="a.svg" alt="Paper A"></li><li><img src="b.svg" alt="Paper B"></li><li><img src="c.svg" alt="Paper C"></li></ul>') });
  });
  test('C2 not for initials outside testimonials, full names, sourced reviews, or press strips that link to the articles', async () => {
    await silent('C2', { 'index.html': page(`<p class="byline">Photos by Dana W.</p>
<div class="testimonial"><p>"They fixed our roof in a day and left the yard cleaner."</p><strong>Mira Patel</strong></div>
<div class="review" data-source="Google review, 3 May 2025"><p>"Best filter coffee we have had outside Mysore."</p><strong>Anand R.</strong></div>
<p>Trusted by our neighbours since 1987, and we would like to keep it that way.</p>
<h2>As seen in</h2><ul><li><a href="https://paper-a.example.org/story">Paper A</a></li><li><a href="https://paper-b.example.org/story">Paper B</a></li><li><a href="https://paper-c.example.org/story">Paper C</a></li></ul>`) });
  });
  test('C2 not for real names, the site\'s own name, marked slots, or sourced stars', async () => {
    await silent('C2', { 'index.html': page('<div class="testimonial"><p>"They fixed our roof in a day and left the yard cleaner than they found it."</p><p class="name">Mira Patel, Hamilton</p></div><div class="testimonial" data-slot="testimonial"><p>A quote from a real customer goes here, with their name.</p></div><p>★★★★★ on Google reviews</p><p>Grow your company with better bread.</p>') });
    await silent('C2', { 'index.html': page('<p>Acme Bricks has made bricks since 1921.</p>').replace('<title>A test page</title>', '<title>Acme Bricks</title>') });
  });

  test('C3 emoji as icons', async () => {
    await fires('C3', { 'index.html': page('<h2>🚀 Launch faster</h2>') });
    await fires('C3', { 'index.html': page('<button>Send ✉️</button>') });
    await fires('C3', { 'index.html': page('<nav><a href="/">🏠 Home</a></nav>') });
    await fires('C3', { 'index.html': page('<ul><li>✅ Free shipping</li></ul>') });
    await fires('C3', { 'index.html': page('<div class="feature"><div class="icon">⚡</div><h3>Fast</h3></div>') });
  });
  test('C3 emoji in short UI text: badges, logos, footer lines', async () => {
    const b = await fires('C3', { 'index.html': page('<span class="hero-badge">✨ Freshly roasted in Chikmagalur</span>') });
    assert.match(b[0].message, /short label/);
    const l = await fires('C3', { 'index.html': page('<footer><a href="/" class="logo">☕ Kaapi<span>Works</span></a></footer>') });
    assert.match(l[0].message, /logo/);
    const m = await fires('C3', { 'index.html': page('<footer><p>© 2025 Kaapi Works. All rights reserved. Made with ❤️ in India.</p></footer>') });
    assert.match(m[0].message, /footer/);
  });
  test('C3 not for emoji in running text, or ©, ®, ™ and ★', async () => {
    await silent('C3', { 'index.html': page('<p>We closed early on Friday 🎉 and will open at 7 tomorrow.</p><footer><p>© 2025 Bramble™ ★ Registered®</p></footer>') });
  });

  test('C4 big number claims', async () => {
    for (const claim of ['Trusted by 10,000+ teams', 'Over 2M+ users', '99.9% uptime', '5x faster onboarding', 'The #1 rated app', 'We raised $1B', '500+ customers', '3 million users'])
      await fires('C4', { 'index.html': page(`<p>${claim}.</p>`) });
  });
  test('C4 ratings, "N+ <noun>", bare stats, crowd claims and popularity badges', async () => {
    for (const claim of ['4.9★ average rating', 'Rated 4.9/5 by guests', '4.9 stars on average', 'rated 4.8 by readers', '50+ Cities Served', 'Join thousands of coffee lovers', 'Trusted by millions of teams', 'Loved by designers everywhere'])
      await fires('C4', { 'index.html': page(`<p>${claim}.</p>`) });
    const stat = await fires('C4', { 'index.html': page('<div class="stat"><h3>50+</h3><p>Cities Served</p></div>') });
    assert.match(stat[0].message, /"50\+"/);
    const badge = await fires('C4', { 'index.html': page('<div class="card"><span class="badge">Most Popular</span><h3>Monsoon Malabar</h3></div>') });
    assert.match(badge[0].message, /badge "Most Popular"/);
    await fires('C4', { 'index.html': page('<div class="card"><span>Best Seller</span><h3>House Blend</h3></div>') });
  });
  test('C4 not for years, prices, phone numbers, dates, versions and the like', async () => {
    await silent('C4', { 'index.html': page(`<p>Baking since 1987.</p><p>$49/month, or $490 a year. Projects from $10,000.</p>
<p>Call +1 (416) 555-0148 or 1-800-555-0199.</p><p>Opens 12 March 2025, 7:30am.</p><p>Version 2.4.1 (v3.0 soon).</p>
<p>Room 101, Ages 18+, 50% off, 100% cotton, 1920x1080 screens, issue #12, 21+ only.</p>
<p>Open 7 days a week, 3–5 days to ship, ₹1,000 minimum.</p><nav><a href="/best-sellers">Best Seller</a></nav><h2>Most popular questions</h2>`) });
    await silent('C4', { 'index.html': page('<p>Used by 10,000+ readers <cite>(publisher\'s 2024 report)</cite>.</p>') });
  });

  test('C5 generic calls to action', async () => {
    await fires('C5', { 'index.html': page('<a class="btn btn-primary" href="/signup">Get started</a>') });
    await fires('C5', { 'index.html': page('<button>Learn more →</button>') });
  });
  test('C5 not for named actions', async () => {
    await silent('C5', { 'index.html': page('<button>Book a table</button><a class="button" href="/menu">See the menu</a><a href="/about">Learn more about our flour</a>') });
  });

  test('C6 em dashes', async () => {
    await fires('C6', { 'index.html': page('<h2>Fast — really fast</h2><h2>Safe — really safe</h2><h2>Easy — really easy</h2>') });
    await fires('C6', { 'index.html': page('<p>Bread — the good kind — every day — no matter what.</p>') });
  });
  test('C6 not for a rare aside', async () => {
    await silent('C6', { 'index.html': page('<p>' + 'We bake every morning and the bread is ready at seven. '.repeat(8) + 'Our rye — made with a 40-year-old starter — sells out first.</p>') });
  });

  test('C7 exclamation marks', async () => {
    await fires('C7', { 'index.html': page('<h2>We are open!</h2>') });
    await fires('C7', { 'index.html': page('<p>Fresh bread! Hot coffee! Come by.</p>') });
  });
  test('C7 not for one in running text', async () => {
    await silent('C7', { 'index.html': page('<p>The rye is back!</p><p>Open from 7am.</p>') });
  });
});

// ---------- I · images ----------

describe('I images and loading', () => {
  test('I1 the hero image', async () => {
    const f = await fires('I1', { 'index.html': page('<img src="hero.jpg" alt="The shop" width="1600" height="900" loading="lazy">') });
    assert.match(f[0].message, /lazy/);
    await fires('I1', { 'index.html': page('<img src="hero.jpg" alt="The shop" width="1600" height="900">') });
  });
  test('I1 not with fetchpriority, or for a logo', async () => {
    await silent('I1', { 'index.html': page('<img class="logo" src="logo.svg" alt="Bramble" width="120" height="40"><img src="hero.jpg" alt="The shop" width="1600" height="900" fetchpriority="high"><h2>Menu</h2><img src="b.jpg" alt="Bread" width="800" height="600" loading="lazy">') });
  });

  test('I2 images without a size', async () => {
    await fires('I2', { 'index.html': page('<img src="a.jpg" alt="Bread">') });
  });
  test('I2 not with width/height, an aspect-ratio rule, or Tailwind aspect', async () => {
    await silent('I2', { 'index.html': page('<img src="a.jpg" alt="A" width="800" height="600"><figure class="photo"><img src="b.jpg" alt="B"></figure><div class="aspect-video"><img class="w-full h-full object-cover" src="c.jpg" alt="C"></div>'), 'a.css': '.photo img { aspect-ratio: 4 / 3; width: 100%; }' });
  });

  test('I3 fake people and hotlinked stock', async () => {
    const f = await fires('I3', { 'index.html': page('<img src="https://i.pravatar.cc/150?img=3" alt="x">') });
    assert.equal(f[0].level, 'FAIL');
    await fires('I3', { 'a.css': '.hero { background: url(https://source.unsplash.com/random/1600x900); }' });
    const w = await fires('I3', { 'index.html': page('<img src="https://images.unsplash.com/photo-123?w=800" alt="x">') });
    assert.equal(w[0].level, 'WARN');
  });
  test('I3 not for the site\'s own images', async () => {
    await silent('I3', { 'index.html': page('<img src="img/team/mira.webp" alt="Mira at the oven" width="600" height="800">') });
  });

  test('I4 heavy media files', async () => {
    await fires('I4', { 'index.html': page() }, { media: [{ path: 'img/hero.jpg', size: 900 * 1024 }] });
    await fires('I4', { 'index.html': page() }, { media: [{ path: 'media/intro.mp4', size: 6 * 1024 * 1024 }] });
  });
  test('I4 not for files within budget', async () => {
    await silent('I4', { 'index.html': page() }, { media: [{ path: 'img/hero.avif', size: 300 * 1024 }, { path: 'media/loop.mp4', size: 3 * 1024 * 1024 }] });
  });

  test('I5 render-blocking scripts in head', async () => {
    await fires('I5', { 'index.html': page('', '<script src="js/app.js"></script>') });
  });
  test('I5 not for defer, async, modules or body scripts', async () => {
    await silent('I5', { 'index.html': page('<script src="js/late.js"></script>', '<script src="js/a.js" defer></script><script src="js/b.js" async></script><script type="module" src="js/c.js"></script><script type="application/ld+json">{}</script><script>document.documentElement.className="js"</script>') });
  });

  test('I6 decorative 3D or canvas', async () => {
    await fires('I6', { 'index.html': page('<canvas id="hero-bg" aria-hidden="true"></canvas>') });
    await fires('I6', { 'index.html': page('', '<script type="module" src="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"></script>') });
  });
  test('I6 not for a chart canvas, or allowed 3D with a still image', async () => {
    await silent('I6', { 'index.html': page('<canvas id="sales-chart" role="img" aria-label="Sales by month"></canvas>') });
    await silent('I6', { 'index.html': page('<div class="viewer"><canvas class="webgl"></canvas><img src="still.webp" alt="The chair" width="800" height="800"></div>', '<script type="module" src="js/three.module.js"></script>') }, { system: 'look: studio\n3d: yes\n' });
  });
});

// ---------- S · system ----------

describe('S the design system', () => {
  const header = (extra = '') => `<header class="site-header"><a href="/">Home</a><a href="/about"${extra}>About</a></header>`;
  // the site header sits before <main>
  const page = (top = '', head = '') => `<!doctype html>\n<html lang="en">\n<head>\n<title>Page</title>\n${head}\n</head>\n<body>\n${top}\n<main>\n<h1>Page</h1>\n</main>\n</body>\n</html>`;
  test('S1 several pages and no system.md', async () => {
    await fires('S1', { 'index.html': page(header()), 'about.html': page(header()) });
  });
  test('S1 not with a system file, or for one page', async () => {
    await silent('S1', { 'index.html': page(header()), 'about.html': page(header()) }, { system: 'look: paper\nmotion: quiet\n' });
    await silent('S1', { 'index.html': page(header()) });
  });
  test('S1 pages on different token files', async () => {
    await fires('S1', { 'index.html': page('', '<link rel="stylesheet" href="css/tokens.css">'), 'about.html': page('', '<link rel="stylesheet" href="css/tokens-old.css">') }, { system: 'motion: quiet\n' });
  });

  test('S2 headers that differ', async () => {
    const f = await fires('S2', { 'index.html': page(header()), 'about.html': page('<header class="site-header"><a href="/">Home</a><a href="/blog">Blog</a></header>') }, { system: 'motion: quiet' });
    assert.ok(f[0].file === 'about.html');
  });
  test('S2 not when only the current-page marker changes', async () => {
    await silent('S2', { 'index.html': page(header(' class="active" aria-current="page"')), 'about.html': page(header()) }, { system: 'motion: quiet' });
  });
});

test('a Flask-style app (templates/ beside static/) is checked as one site, not two', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'dk-flask-'));
  try {
    mkdirSync(join(dir, 'templates'), { recursive: true });
    mkdirSync(join(dir, 'static', 'css'), { recursive: true });
    writeFileSync(join(dir, 'templates', 'base.html'), '<!doctype html><html lang="en"><head><link rel="stylesheet" href="{{ url_for(\'static\', filename=\'css/site.css\') }}"></head><body>{% block content %}{% endblock %}</body></html>');
    writeFileSync(join(dir, 'templates', 'index.html'), '{% extends "base.html" %}{% block content %}<main><h1>Kaapi</h1><p>Coffee.</p></main>{% endblock %}');
    writeFileSync(join(dir, 'static', 'css', 'site.css'), 'body { margin: 0; }');
    const r = (await quietly(() => checkFiles([dir]))).code;
    assert.equal(r.sites.length, 1, `one site, got roots: ${r.sites.map((s) => s.root).join(', ')}`);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('A10 judges a template layout\'s <head> even though its h1 and text live in the pages', async () => {
  const layout = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{% block title %}{% endblock %}</title></head><body>{% include "nav.html" %}{% block content %}{% endblock %}</body></html>';
  await fires('A10', { 'templates/base.html': layout });
  const done = layout.replace('</head>', '<meta name="description" content="{% block description %}{% endblock %}"><meta property="og:image" content="https://[domain]/share.png"><meta property="og:image:alt" content="The counter"><link rel="icon" href="/favicon.svg"></head>');
  await silent('A10', { 'templates/base.html': done });
});
