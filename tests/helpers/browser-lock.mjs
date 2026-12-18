// One headless browser at a time across test files (node --test runs files in parallel, and two
// browsers at once is too much for a small laptop). A folder in the temp directory is the lock.

import { mkdirSync, rmSync, writeFileSync, readFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const LOCK = join(tmpdir(), 'designkaro-test-browser.lock');

// A test that takes the lock may first wait for every other browser test (about eight minutes of work in
// all on this laptop), and node:test counts that wait against its timeout: so every such test, and the
// wait itself, gets this long. A real hang still fails, only later.
export const QUEUE = 15 * 60 * 1000;
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };

export async function browserLock({ waitMs = QUEUE } = {}) {
  const start = Date.now();
  for (;;) {
    try {
      mkdirSync(LOCK);
      writeFileSync(join(LOCK, 'pid'), String(process.pid));
      break;
    } catch (e) {
      if (e.code !== 'EEXIST') throw e;
      let pid = 0;
      try { pid = Number(readFileSync(join(LOCK, 'pid'), 'utf8')); } catch { /* being written */ }
      let age = 0;
      try { age = Date.now() - statSync(LOCK).mtimeMs; } catch { /* just removed */ }
      if ((pid && !alive(pid)) || (!pid && age > 5000)) { rmSync(LOCK, { recursive: true, force: true }); continue; }
      if (Date.now() - start > waitMs) throw new Error('waited too long for another browser test to finish');
      await new Promise((r) => setTimeout(r, 200));
    }
  }
  let held = true;
  const release = () => { if (held) { held = false; rmSync(LOCK, { recursive: true, force: true }); } };
  process.once('exit', release);
  return release;
}
