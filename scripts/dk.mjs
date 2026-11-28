#!/usr/bin/env node
// DesignKaro's command-line tool. `node scripts/dk.mjs help` lists the commands.
import { c } from './lib/util.mjs';

const COMMANDS = {
  looks: ['./lib/looks.mjs', 'list the looks, show one, or suggest three for a brief'],
  init: ['./lib/init.mjs', 'write tokens.css and base.css for a look into a project'],
  check: ['./lib/check/index.mjs', 'find what makes a site look AI-made, broken or careless'],
  shots: ['./lib/shots.mjs', 'screenshots on desktop, phone, reduced motion and no JavaScript, with browser checks'],
  deal: ['./lib/deal.mjs', 'deal a page shape, hero, navigation and footer not used for your recent sites'],
  tokens: ['./lib/tokens.mjs', 'export a look or a tokens.css to SCSS, Tailwind, JSON, Flutter, Compose, SwiftUI and more'],
  gsap: ['./lib/gsap.mjs', 'add pinned GSAP files to a site, or list the tested GSAP recipes'],
  slots: ['./lib/slots.mjs', 'list the photos, facts and links still to give (every data-slot)'],
  footage: ['./lib/footage.mjs', 'encode video for scroll scrubbing, check its joins, or make a demo'],
  doctor: ['./lib/doctor.mjs', 'check Node, the browser and ffmpeg'],
};

const [major] = process.versions.node.split('.').map(Number);
if (major < 22) {
  console.error(`DesignKaro needs Node.js 22 or newer (this is ${process.versions.node}). Get it from https://nodejs.org`);
  process.exit(2);
}

const [cmd, ...rest] = process.argv.slice(2);
if (!cmd || cmd === 'help' || cmd === '--help' || cmd === '-h' || !COMMANDS[cmd]) {
  if (cmd && !['help', '--help', '-h'].includes(cmd)) console.error(c.red(`unknown command: ${cmd}\n`));
  console.log(c.bold('DesignKaro') + ' · your personal UI/UX designer\n');
  for (const [name, [, what]] of Object.entries(COMMANDS)) console.log(`  ${name.padEnd(8)} ${what}`);
  console.log('\n  docs: docs/checks.md (every check), docs/architecture.md (how it is built)');
  process.exit(cmd && !COMMANDS[cmd] && !['help', '--help', '-h'].includes(cmd) ? 2 : 0);
}

const mod = await import(COMMANDS[cmd][0]);
process.exitCode = await mod.run(rest);
