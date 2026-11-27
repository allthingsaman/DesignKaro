// dk doctor: Node version, the browser, ffmpeg, and what works with what is installed.

import { spawnSync } from 'node:child_process';
import { c } from './util.mjs';
import { findBrowser, launch, NO_BROWSER_MESSAGE } from './browser.mjs';
import { findFfmpeg } from './seams.mjs';

const yes = (s) => c.green(s);
const no = (s) => c.red(s);

export async function run() {
  const lines = [c.bold('DesignKaro doctor'), ''];
  const nodeOk = Number(process.versions.node.split('.')[0]) >= 22;
  const W = 26;
  lines.push(`  Node.js   ${process.versions.node.padEnd(W)}${nodeOk ? yes('ok (22 or newer needed)') : no('too old: DesignKaro needs Node.js 22 or newer (https://nodejs.org)')}`);

  // The browser: found, and does it really start headless?
  const found = findBrowser();
  let browserOk = false;
  if (!found) {
    lines.push(`  Browser   ${no('none found')}`);
    lines.push(...NO_BROWSER_MESSAGE.split('\n').map((l) => c.dim(`            ${l}`)));
  } else if (found.missing) {
    lines.push(`  Browser   ${no(`CHROME_PATH points to ${found.path}, but there is no program there`)}`);
  } else {
    let started = '';
    try {
      const b = await launch();
      try {
        const p = await b.newPage({ width: 400, height: 300 });
        const two = await p.evaluate('1 + 1');
        browserOk = two === 2;
        started = (/\/(\d+)/.exec(b.version || '')?.[1]) || '';
      } finally { await b.close(); }
    } catch (e) {
      lines.push(`  Browser   ${found.path}`);
      lines.push(`            ${no(`found, but it did not start headless: ${e.message.split('\n')[0]}`)}`);
    }
    if (browserOk) {
      const label = found.fromEnv ? 'from CHROME_PATH' : found.name;
      lines.push(`  Browser   ${`${label} ${started}`.trim().padEnd(W)}${yes('ok, starts headless')}`);
      lines.push(c.dim(`            ${found.path}`));
      if (!found.fromEnv) lines.push(c.dim('            (set CHROME_PATH to use another Chrome, Edge, Chromium or Brave)'));
    }
  }

  // ffmpeg
  const ffmpeg = findFfmpeg();
  let ffVersion = '';
  if (ffmpeg) {
    const r = spawnSync(ffmpeg, ['-version'], { encoding: 'utf8', windowsHide: true, timeout: 10000 });
    ffVersion = /ffmpeg version (\S+)/.exec(r.stdout || '')?.[1] || '';
  }
  if (ffmpeg && ffVersion) {
    lines.push(`  ffmpeg    ${ffVersion.slice(0, W - 1).padEnd(W)}${yes('ok')}`);
    lines.push(c.dim(`            ${ffmpeg}`));
  }
  else if (ffmpeg) lines.push(`  ffmpeg    ${no(`found at ${ffmpeg}, but it did not run`)}`);
  else {
    lines.push(`  ffmpeg    ${no('not found')}`);
    lines.push(c.dim('            needed by: dk footage encode, dk footage demo, and the scores in dk footage seams'));
    lines.push(c.dim(`            install it from https://ffmpeg.org (or ${process.platform === 'win32' ? 'winget install ffmpeg' : process.platform === 'darwin' ? 'brew install ffmpeg' : 'your package manager'}), or set FFMPEG_PATH`));
  }
  const ffOk = !!(ffmpeg && ffVersion);

  lines.push('', c.bold('  What works'));
  const row = (ok, what, why) => lines.push(`    ${ok ? yes('yes') : no('no ')}  ${what.padEnd(38)}${c.dim(why)}`);
  row(nodeOk, 'dk looks, dk init, dk check', 'Node.js only');
  row(nodeOk && browserOk, 'dk shots (screenshots + R checks)', 'needs the browser');
  row(nodeOk && browserOk, 'dk footage seams (join pictures)', 'needs the browser');
  row(nodeOk && browserOk && ffOk, 'dk footage seams scores', 'needs the browser and ffmpeg');
  row(nodeOk && ffOk, 'dk footage encode, dk footage demo', 'needs ffmpeg');
  console.log(lines.join('\n'));
  return nodeOk ? 0 : 1;
}
