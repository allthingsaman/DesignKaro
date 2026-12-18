// Tests for `dk shots` (checks R1–R17 on fixtures, squint views, --share) and `dk footage seams`
// (on a stand-in engine).
// Skipped when no Chrome, Edge, Chromium or Brave is installed.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, existsSync, readFileSync, rmSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findBrowser } from '../scripts/lib/browser.mjs';
import { seams, verdict, findFfmpeg } from '../scripts/lib/seams.mjs';
import { browserLock, QUEUE } from './helpers/browser-lock.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DK = join(ROOT, 'scripts', 'dk.mjs');
const noBrowser = (() => { const f = findBrowser(); return !f || f.missing; })();
const skip = noBrowser ? 'no Chrome, Edge, Chromium or Brave on this computer' : false;

function runDk(args) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [DK, ...args], { cwd: ROOT, env: { ...process.env, NO_COLOR: '1' } });
    let stdout = ''; let stderr = '';
    child.stdout.on('data', (d) => { stdout += d; });
    child.stderr.on('data', (d) => { stderr += d; });
    child.on('close', (code) => resolve({ code, stdout, stderr }));
  });
}

test('seam verdicts follow the limits', () => {
  assert.equal(verdict(0.95), 'ok');
  assert.equal(verdict(0.8), 'ok');
  assert.equal(verdict(0.7), 'check by eye');
  assert.equal(verdict(0.6), 'check by eye');
  assert.equal(verdict(0.59), 'jump');
  assert.equal(verdict(null), 'check by eye');
});

test('dk shots: the right checks fire on the messy and layout pages and none on the clean one', { skip, timeout: QUEUE }, async () => {
  const out = mkdtempSync(join(tmpdir(), 'dk-shots-test-'));
  const release = await browserLock();
  let res;
  try {
    res = await runDk(['shots', join('tests', 'fixtures', 'shots'), '--json', '--out', out]);
  } finally { release(); }
  assert.equal(res.code, 1, `exit code (stderr: ${res.stderr})`);
  const report = JSON.parse(res.stdout);
  const byPage = Object.fromEntries(report.pages.map((p) => [p.page, p]));

  const messy = byPage['messy.html'];
  const ids = new Set(messy.findings.map((f) => f.id));
  for (const id of ['R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7', 'R8', 'R9', 'R10']) assert.ok(ids.has(id), `${id} should fire on messy.html; got ${[...ids].join(', ')}`);
  assert.ok(!ids.has('R11'), 'R11 should not fire on a tiny page');
  const find = (id) => messy.findings.find((f) => f.id === id);
  assert.match(find('R1').message, /390px.*div\.wide/);
  assert.match(find('R3').details[0], /This grey sentence/);
  assert.match(find('R6').details.join('\n'), /notAFunction/);
  assert.match(find('R6').details.join('\n'), /missing\.png/);
  assert.match(find('R10').details[0], /missing\.png/);
  assert.equal(find('R1').level, 'FAIL');
  assert.equal(find('R7').level, 'WARN');

  // layout.html is fine on R1–R12 and has exactly one of each layout problem R13–R17.
  const layout = byPage['layout.html'];
  assert.deepEqual([...new Set(layout.findings.map((f) => f.id))].sort(), ['R13', 'R14', 'R15', 'R16', 'R17'],
    layout.findings.map((f) => `${f.id} ${f.message}`).join('\n'));
  const lf = (id) => layout.findings.filter((f) => f.id === id);
  assert.match(lf('R13')[0].message, /1440 × 900/);
  assert.match(lf('R13')[0].details[0], /div\.card.*50px of \d+px showing/);
  assert.equal(lf('R14').length, 1, 'only the empty section, not the hero or the card row');
  assert.match(lf('R14')[0].message, /section#visit.*9\d% empty/);
  assert.equal(lf('R14')[0].level, 'FAIL');
  assert.match(lf('R15')[0].message, /[6-9] different left edges/);
  assert.match(lf('R16')[0].message, /lines at 390px/);
  assert.match(lf('R17')[0].details.join('\n'), /#story.*under the header/);

  const clean = byPage['clean.html'];
  assert.deepEqual(clean.findings.map((f) => `${f.id} ${f.message}`), [], 'clean.html should pass every check');

  for (const p of report.pages) {
    const names = p.shots.map((s) => s.path.split(/[\\/]/).pop()).sort();
    const main = names.filter((n) => !/-\d+\.png$/.test(n));
    assert.deepEqual(main, ['desktop-1-squint.png', 'desktop-full.png', 'desktop.png', 'no-js-full.png', 'phone-1-squint.png', 'phone-full.png', 'phone.png', 'reduced-motion-full.png']);
    // The squint views are the first screens, the same size as the screenshots they come from.
    const size = (n) => p.shots.find((s) => s.path.endsWith(n));
    for (const [sq, from] of [['desktop-1-squint.png', 'desktop.png'], ['phone-1-squint.png', 'phone.png']]) {
      assert.deepEqual([size(sq).width, size(sq).height], [size(from).width, size(from).height], sq);
    }
    // Long pages also come as screen-sized pieces, numbered from 1 with no gaps.
    for (const prefix of ['desktop', 'phone']) {
      const nums = names.filter((n) => n.startsWith(`${prefix}-`) && /-\d+\.png$/.test(n)).map((n) => Number(/-(\d+)\.png$/.exec(n)[1])).sort((a, b) => a - b);
      assert.deepEqual(nums, nums.map((_, i) => i + 1));
    }
    for (const s of p.shots) assert.equal(readFileSync(s.path).toString('hex', 0, 4), '89504e47');
  }
  assert.equal(report.fail, report.pages.flatMap((p) => p.findings).filter((f) => f.level === 'FAIL').length);
  rmSync(out, { recursive: true, force: true });
});

test('dk shots: a clean page alone exits 0, --share makes a 1200 × 630 picture and the tags, text output ends with the count', { skip, timeout: QUEUE }, async () => {
  const out = mkdtempSync(join(tmpdir(), 'dk-shots-test-'));
  const release = await browserLock();
  let res;
  try {
    res = await runDk(['shots', join('tests', 'fixtures', 'shots', 'clean.html'), '--share', '--out', out]);
  } finally { release(); }
  assert.equal(res.code, 0, res.stdout + res.stderr);
  assert.match(res.stdout, /0 FAIL · 0 WARN\s*$/);
  assert.match(res.stdout, /desktop-full\.png/);
  assert.match(res.stdout, /desktop-1-squint\.png/);
  const share = readFileSync(join(out, 'clean', 'share.png'));
  assert.deepEqual([share.readUInt32BE(16), share.readUInt32BE(20)], [1200, 630]);
  assert.match(res.stdout, /<meta property="og:image" content="https:\/\/YOUR-DOMAIN\/share\.png">/);
  assert.match(res.stdout, /<meta property="og:title" content="Clean page \(test fixture\)">/);
  assert.match(res.stdout, /<meta name="twitter:card" content="summary_large_image">/);
  rmSync(out, { recursive: true, force: true });
});

test('dk footage seams: a smooth join is ok and a cut is a jump', { skip, timeout: QUEUE }, async () => {
  const out = mkdtempSync(join(tmpdir(), 'dk-seams-test-'));
  const logs = [];
  const log = console.log;
  const release = await browserLock();
  let code;
  try {
    console.log = (s) => logs.push(String(s));
    code = await seams(['seams', join(ROOT, 'tests', 'fixtures', 'seams', 'index.html'), '--out', out, '--json']);
  } finally { console.log = log; release(); }
  const report = JSON.parse(logs.join('\n'));
  assert.equal(report.seams.length, 2);
  // before and after for each join, plus the two motion pictures when ffmpeg can score them
  assert.equal(readdirSync(out).filter((f) => f.endsWith('.png')).length, findFfmpeg() ? 8 : 4);
  for (const s of report.seams) { assert.ok(existsSync(s.before)); assert.ok(existsSync(s.after)); }
  if (findFfmpeg()) {
    assert.deepEqual(report.seams.map((s) => s.verdict), ['ok', 'jump']);
    assert.ok(report.seams[0].score > 0.95);
    assert.ok(report.seams[1].score < 0.6 && report.seams[1].motion > 0.95, 'a cut in still footage is not motion');
    assert.equal(code, 1);
  } else {
    assert.deepEqual(report.seams.map((s) => s.verdict), ['by eye', 'by eye']);
    assert.equal(code, 0);
  }
  rmSync(out, { recursive: true, force: true });
});
