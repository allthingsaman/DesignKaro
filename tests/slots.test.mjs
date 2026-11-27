// dk slots: every data-slot is listed with its description, file and line; filled picture slots are not.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { findSlots } from '../scripts/lib/slots.mjs';

test('slots: pictures, inline facts and forms are found; a filled picture slot is marked filled', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dk-slots-'));
  try {
    writeFileSync(join(dir, 'index.html'), [
      '<!doctype html><html lang="en"><body>',
      '<figure data-slot="Photo of the counter, 4:5, at least 1600&nbsp;&times;&nbsp;2000"></figure>',
      '<p>Read <a data-slot="web address of the piece">the piece</a>.</p>',
      '<form data-slot="form service for sign-ups" action=""><input></form>',
      '<figure data-slot="The team"><img src="team.jpg" alt="The team"></figure>',
      '</body></html>'].join('\n'));
    const s = findSlots([dir]);
    assert.equal(s.length, 4);
    assert.equal(s[0].what, 'Photo of the counter, 4:5, at least 1600 × 2000');
    assert.equal(s[0].line, 2);
    assert.deepEqual(s.map((x) => x.tag), ['figure', 'a', 'form', 'figure']);
    assert.deepEqual(s.map((x) => x.filled), [false, false, false, true]);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
