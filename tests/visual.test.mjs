// Tests for the layout checks of `dk shots`: R20 (text overlap), R21 (sticky parts
// piling up), R22 (words broken mid-word, squeezed titles), the 360px pass, and the noise fixes
// (R4 on app screens, R7/R8 and ::before hit areas, R8 widths named once, R13 on lists).
// Each fixture in tests/fixtures/shots/visual/ has exactly one thing to find, or none.
// Skipped when no Chrome, Edge, Chromium or Brave is installed.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findBrowser } from '../scripts/lib/browser.mjs';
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

test('dk shots: R20, R21 and R22 fire on their fixtures, at the right widths; hit areas, lists and app screens stay quiet', { skip, timeout: QUEUE }, async () => {
  const out = mkdtempSync(join(tmpdir(), 'dk-visual-test-'));
  const release = await browserLock();
  let res;
  try {
    res = await runDk(['shots', join('tests', 'fixtures', 'shots', 'visual'), '--json', '--out', out]);
  } finally { release(); }
  const report = JSON.parse(res.stdout);
  const byPage = Object.fromEntries(report.pages.map((p) => [p.page, p]));
  const ids = (page) => byPage[page].findings.map((f) => f.id);
  const all = (page) => byPage[page].findings.map((f) => `${f.id} ${f.message}\n  ${f.details.join('\n  ')}`).join('\n');
  const one = (page, id) => byPage[page].findings.find((f) => f.id === id);

  // (a) sticky sections with no background pile up while scrolling
  assert.deepEqual(ids('sticky-stack.html'), ['R21'], all('sticky-stack.html'));
  const r21 = one('sticky-stack.html', 'R21');
  assert.equal(r21.level, 'FAIL');
  assert.match(r21.message, /at 390px, 1440px$/);
  assert.match(r21.details[0], /div\.days: 5 sticky section\.day; "Monday" and "Tuesday" overlap by \d+px when both are stuck/);

  // (b) a title squeezed beside three buttons breaks a letter or syllable per line, and R8 stays quiet
  assert.deepEqual(ids('squeezed-title.html'), ['R22'], all('squeezed-title.html'));
  const r22 = one('squeezed-title.html', 'R22');
  assert.equal(r22.level, 'WARN');
  assert.match(r22.message, /^2 titles or words .* at 360px ×2, 390px ×2$/);
  assert.match(r22.details.join('\n'), /h2 "Today" breaks as "T[^"]* \/ [^"]*" and has room for about \d characters? \(\d+px\) at 360px, 390px/);
  assert.match(r22.details.join('\n'), /h2 "Scheduled" breaks as/);

  // (c) the status squares cover the last tab at 360px only
  assert.deepEqual(ids('tab-overlap.html'), ['R20'], all('tab-overlap.html'));
  const r20 = one('tab-overlap.html', 'R20');
  assert.equal(r20.level, 'FAIL');
  assert.equal(r20.message, '1 place where text overlaps other text or a control, at 360px');
  assert.match(r20.details[0], /^span\.dot "YT" overlaps a\.tab "Logs" by \d+ × \d+px at 360px$/);

  // (d) 24px controls with a 44 × 44 ::before hit area: no R7, no R8
  assert.deepEqual(ids('hit-area.html'), [], all('hit-area.html'));
  // (e) ten boxed rows crossing the fold: no R13
  assert.deepEqual(ids('long-list.html'), [], all('long-list.html'));
  // (f) a before/after divider: the filled top panel hides the lower panel's text, so no R20
  assert.deepEqual(ids('stacked-panels.html'), [], all('stacked-panels.html'));

  // An app screen with a <noscript> line: R4 is a WARN; repeated R8 boxes name each width once.
  assert.deepEqual(ids('app-screen.html'), ['R4', 'R8'], all('app-screen.html'));
  const r4 = one('app-screen.html', 'R4');
  assert.equal(r4.level, 'WARN');
  assert.match(r4.message, /an app screen its script fills, with a <noscript> line \("The queue needs JavaScript/);
  assert.match(r4.todo, /hand-over/);
  const r8 = one('app-screen.html', 'R8');
  assert.match(r8.details[0], /span\.when "Tonight at nine" cut off by \d+px at 390px ×3, 1440px ×3$/);
  assert.doesNotMatch(JSON.stringify(report), /390px and 390px/);

  // The 360px pass is checks only: the screenshots are the same set as before.
  for (const p of report.pages) {
    const names = p.shots.map((s) => s.path.split(/[\\/]/).pop()).filter((n) => !/-\d+\.png$/.test(n)).sort();
    assert.deepEqual(names, ['desktop-1-squint.png', 'desktop-full.png', 'desktop.png', 'no-js-full.png', 'phone-1-squint.png', 'phone-full.png', 'phone.png', 'reduced-motion-full.png']);
    assert.ok(!p.shots.some((s) => s.width === 360), 'no 360px pictures');
  }
  assert.equal(report.fail, 2);
  assert.equal(report.warn, 3);
  assert.equal(res.code, 1);
  rmSync(out, { recursive: true, force: true });
});
