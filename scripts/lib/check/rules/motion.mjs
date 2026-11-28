// M · Motion
import { splitTop, durationsMs, MOTION_EASE_OVERSHOOT } from '../values.mjs';
import { resolveVars, tw, classesOf } from '../context.mjs';
import { matchBracket } from '../text.mjs';
import { textOf } from '../html.mjs';
import { where } from './colour.mjs';

export const group = 'M';

const LAYOUT = /^(width|height|top|left|right|bottom|inset|margin(-[\w-]+)?|padding(-[\w-]+)?)$/;
const TIME = /^-?[\d.]+m?s$/i;
const EASING = /^(ease|ease-in|ease-out|ease-in-out|linear|step-start|step-end|steps\(.*\)|cubic-bezier\(.*\)|linear\(.*\)|var\(.*\)|allow-discrete|normal|initial|inherit|unset)$/i;

// Properties named in one transition value; '*' for an implicit "all".
function transitionProps(value) {
  const out = [];
  for (const layer of splitTop(value)) {
    const toks = splitTop(layer, ' ');
    const prop = toks.find((t) => !TIME.test(t) && !EASING.test(t));
    out.push({ prop: prop ? prop.toLowerCase() : '*', layer, ms: Math.max(0, ...durationsMs(layer)) });
  }
  return out;
}

const REVEAL = /\[data-(reveal|aos|animate|anim|sal|inview|scroll-reveal)\b|\.(reveal|fade|fade-in|fade-up|fade-down|fade-left|fade-right|animate|animate-in|appear|slide-in|slide-up|scroll-reveal|hidden-until-[\w-]+|will-animate|js-reveal)(?![\w-])|\.(reveal|fade|animate|slide-in|slide-up|hidden-until)-[\w-]+/;
const SCRIPT_SCOPE = /(^|\s)(html|:root)[.[:]|\.(js|motion|has-js|js-enabled|motion-ok|is-js|js-loaded|scripted)(?![\w-])|\[data-js[\]=]|:not\(\.no-js\)/;
const LOADER = /load|spin|skeleton|progress|busy|pending|shimmer|placeholder|indeterminate|caret|cursor-blink/i;
const MARQUEE = /marquee|ticker|logo-?(strip|row|track|scroll|wall)|scroller/i;

const libsIn = (code) => ({
  gsap: /\bgsap\s*\.|\bScrollTrigger\b|from\s*['"]gsap|require\(\s*['"]gsap/.test(code),
  motion: /from\s*['"](framer-motion|motion|motion\/react|motion\/mini|motion\/dom)['"]|\bmotion\.(div|section|span|li|h\d|p|img|button|a|ul|article)\b/.test(code),
  lenis: /new\s+Lenis\s*\(|from\s*['"](@studio-freight\/|@darkroom\.engineering\/)?lenis/.test(code),
  lottie: /lottie\.loadAnimation|from\s*['"](lottie-web|@lottiefiles|lottie-react)|<(dotlottie|lottie)-player|DotLottie/.test(code),
  locomotive: /locomotive-scroll|LocomotiveScroll/.test(code),
  smoother: /ScrollSmoother/.test(code),
});
const GUARD = /prefers-reduced-motion|matchMedia|useReducedMotion|reducedMotion|MotionConfig/;

function* matches(re, text) {
  const r = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
  let m;
  while ((m = r.exec(text))) { yield m; if (m[0] === '') r.lastIndex++; }
}

// The {…} body of a callback that starts after `from` (function(){…} or () => {…} or () => expr).
function callbackBody(code, from) {
  const slice = code.slice(from, from + 200);
  const brace = slice.search(/\{/);
  const arrowExpr = /^\s*(?:async\s*)?(?:\([^)]*\)|\w+)\s*=>\s*(?!\{)/.exec(slice);
  if (arrowExpr) {
    const start = from + arrowExpr[0].length;
    const nl = code.indexOf('\n', start);
    return { start, end: nl < 0 ? code.length : nl };
  }
  if (brace < 0) return null;
  const start = from + brace;
  return { start, end: matchBracket(code, start) };
}

export function check(site, add) {
  checkMore(site, add);
  const jsFiles = site.files.filter((f) => f.js && f.js.trim());
  const allJs = jsFiles.map((f) => f.js).join('\n');
  const hasRM = site.rules.some((r) => r.context.some((c) => /prefers-reduced-motion/.test(c)))
    || site.files.some((f) => f.atRules.some((a) => /prefers-reduced-motion/.test(a.params)))
    || /prefers-reduced-motion/.test(allJs)
    || site.docs.some((f) => f.doc.elements.some((e) => classesOf(e).some((c) => /^motion-(safe|reduce):/.test(c))));

  // M1 · transition: all   M2 · layout properties animated
  const kfReported = new Set();
  for (const rule of site.rules) {
    for (const d of rule.decls) {
      if (d.prop === 'transition' || d.prop === 'transition-property') {
        const v = resolveVars(site, d.value);
        if (/^(none|inherit|initial|unset)$/i.test(v.trim()) || (/^var\(/.test(d.value) && v === d.value)) continue;
        const props = d.prop === 'transition' ? transitionProps(v) : splitTop(v).map((p) => ({ prop: p.toLowerCase() }));
        const all = props.find((p) => p.prop === 'all' || p.prop === '*');
        if (all) add({ id: 'M1', level: 'FAIL', file: rule.file, line: d.line, anchors: [rule.line], message: `${d.prop}: ${all.prop === '*' ? d.value + ' (no property, so every property)' : 'all'} in ${where(rule)}`, fix: 'name the properties: transition: transform .2s, opacity .2s' });
        const lay = props.filter((p) => LAYOUT.test(p.prop)).map((p) => p.prop);
        if (lay.length) add({ id: 'M2', level: 'FAIL', file: rule.file, line: d.line, anchors: [rule.line], message: `transition on layout (${lay.join(', ')}) in ${where(rule)}`, fix: 'animate transform and opacity instead; layout changes make the page jank' });
      }
      if (rule.keyframes && LAYOUT.test(d.prop)) {
        const key = `${rule.file.rel}|${rule.keyframes}`;
        if (kfReported.has(key)) continue;
        kfReported.add(key);
        add({ id: 'M2', level: 'FAIL', file: rule.file, line: d.line, anchors: [rule.line], message: `@keyframes ${rule.keyframes} animates ${d.prop}`, fix: 'animate transform (scale, translate) and opacity instead' });
      }
    }
  }
  for (const f of site.docs) {
    for (const el of f.doc.elements) {
      const c = classesOf(el).find((x) => tw(x).base === 'transition-all');
      if (c) add({ id: 'M1', level: 'FAIL', file: f, line: el.line, message: `${c} class`, fix: 'use transition-transform, transition-opacity or transition-colors' });
    }
  }
  for (const f of jsFiles) {
    for (const m of matches(/(?:\.style\.transition\s*=\s*|\btransition\s*:\s*)['"`]\s*all\b/g, f.js)) add({ id: 'M1', level: 'FAIL', file: f, line: f.lineOf(m.index), message: 'transition: all set from script', fix: 'name the properties: transform .2s, opacity .2s' });
    if (!/gsap|TweenMax|TweenLite/.test(f.js)) continue;
    const tls = [...f.js.matchAll(/([A-Za-z_$][\w$]*)\s*=\s*gsap\s*\.\s*timeline\s*\(/g)].map((x) => x[1].replace(/\$/g, '\\$'));
    const tween = new RegExp(`\\b(?:gsap|tl|timeline|\\w*[Tt]l|\\w*[Tt]imeline${tls.map((n) => '|' + n).join('')})\\s*\\.\\s*(to|from|fromTo)\\s*\\(`, 'g');
    for (const m of matches(tween, f.js)) {
      const open = m.index + m[0].length - 1;
      const body = f.js.slice(open, matchBracket(f.js, open));
      const top = body.replace(/scrollTrigger\s*:\s*\{[^{}]*\}/g, '');
      const keys = [...top.matchAll(/(?<![\w$.-])(width|height|top|left|right|bottom|margin\w*|padding\w*)\s*:/g)].map((x) => x[1]);
      if (keys.length) add({ id: 'M2', level: 'FAIL', file: f, line: f.lineOf(m.index), message: `GSAP tween of layout (${[...new Set(keys)].join(', ')})`, fix: 'tween x, y, scale and opacity instead' });
    }
  }

  // M3 · motion without reduced-motion handling
  if (!hasRM) {
    let first = null;
    for (const f of site.files) for (const kf of f.keyframes) if (kf.steps.length && !first) first = { file: f, line: kf.line, what: `@keyframes ${kf.name}` };
    if (!first) {
      for (const rule of site.rules) {
        const d = rule.decls.find((x) => ((x.prop === 'animation' || x.prop === 'animation-name') && !/^none\b/.test(x.value))
          || (x.prop === 'transition' && transitionProps(x.value).some((p) => (p.prop === 'transform' || p.prop === 'all' || p.prop === '*' || p.prop === 'translate' || p.prop === 'scale') && p.ms > 150)));
        if (d) { first = { file: rule.file, line: d.line, what: `${d.prop} in ${where(rule)}` }; break; }
      }
    }
    if (!first) {
      for (const f of site.docs) {
        const el = f.doc.elements.find((e) => classesOf(e).some((c) => /^animate-(?!none)/.test(c)));
        if (el) { first = { file: f, line: el.line, what: classesOf(el).find((c) => /^animate-/.test(c)) }; break; }
      }
    }
    if (first) add({ id: 'M3', level: 'FAIL', file: first.file, line: first.line, message: `motion (${first.what}) and no prefers-reduced-motion anywhere`, fix: 'add @media (prefers-reduced-motion: reduce) that stops it, or put the motion inside (prefers-reduced-motion: no-preference)' });
  }
  // Motion's own switch, <MotionConfig reducedMotion="user">, is set once at the app root
  const motionConfigured = site.files.some((f) => /MotionConfig[\s\S]{0,200}reducedMotion/.test(f.js || ''));
  for (const f of site.files) {
    const code = f.js || '';
    const libs = libsIn(code + (f.doc ? f.doc.elements.filter((e) => /lottie-player/.test(e.tag) || e.motion).map((e) => (e.motion ? ' motion.div ' : ` <${e.tag}`)).join('') : ''));
    const used = ['gsap', 'motion', 'lenis', 'lottie'].filter((k) => libs[k] && !(k === 'motion' && motionConfigured));
    if (!used.length || GUARD.test(code)) continue;
    const re = { gsap: /\bgsap\s*\.|ScrollTrigger|from\s*['"]gsap/, motion: /from\s*['"](framer-motion|motion)|motion\./, lenis: /Lenis/, lottie: /lottie|Lottie/ }[used[0]];
    const m = re.exec(code) || re.exec(f.src);
    add({ id: 'M3', level: 'FAIL', file: f, line: m ? f.lineOf(m.index) : 1, message: `${used.join(', ')} used with no reduced-motion check in this file`, fix: 'wrap the animation in gsap.matchMedia() / matchMedia("(prefers-reduced-motion: no-preference)") or useReducedMotion(), and show the end state otherwise' });
  }

  // M4 · content hidden until script runs
  for (const rule of site.rules) {
    if (!rule.selectors || rule.keyframes || rule.inline) continue;
    if (rule.context.some((c) => /scripting:\s*enabled|animation-timeline|view-timeline/.test(c))) continue;
    const hidden = rule.decls.find((d) => (d.prop === 'opacity' && /^0(\.0+)?%?$/.test(d.value.trim()))
      || (d.prop === 'visibility' && /^hidden$/.test(d.value.trim()))
      || (d.prop === 'transform' && /translate[XY]?\(\s*-?(100%|100v[wh]|\d{3,}px)/.test(d.value)));
    if (!hidden) continue;
    const sel = rule.selectors.find((s) => REVEAL.test(s) && !SCRIPT_SCOPE.test(s) && !/\.(is-visible|is-in|in-view|is-revealed|visible|show|shown|active|is-active|loaded|done|revealed|aos-animate)(?![\w-])/.test(s));
    if (!sel) continue;
    add({ id: 'M4', level: 'FAIL', file: rule.file, line: hidden.line, anchors: [rule.line], message: `${hidden.prop}: ${hidden.value} on ${sel} hides content until a script runs`, fix: 'scope it under a class the script adds (.js .reveal { … }) so the page is complete without JavaScript' });
  }
  for (const f of jsFiles) {
    if (GUARD.test(f.js) || /classList\.add\(\s*['"](js|motion|has-js|js-enabled|motion-ok)['"]/.test(f.js) || /className\s*\+?=\s*['"][^'"]*\bjs\b/.test(f.js)) continue;
    for (const m of matches(/\bgsap\s*\.\s*(from|fromTo|set)\s*\(/g, f.js)) {
      const open = m.index + m[0].length - 1;
      const args = f.js.slice(open, matchBracket(f.js, open));
      if (/\b(opacity|autoAlpha)\s*:\s*0(?![.\d])/.test(args)) {
        add({ id: 'M4', level: 'FAIL', file: f, line: f.lineOf(m.index), message: `gsap.${m[1]}() hides content (opacity 0) when the script runs`, fix: 'hide only under a class the script adds (html.js) and inside a reduced-motion check, so the page is complete without it' });
        break;
      }
    }
  }

  // M5 · debug left in
  for (const f of site.files) {
    const code = f.js || '';
    for (const m of matches(/\bmarkers\s*:\s*(true|\{)/g, code)) add({ id: 'M5', level: 'FAIL', file: f, line: f.lineOf(m.index), message: 'ScrollTrigger markers: true left in', fix: 'remove markers before handing over' });
    const dev = /GSDevTools/.exec(code) || /GSDevTools/.exec(f.scripts.map((s) => s.src).join(' ')) && { index: f.scripts.find((s) => /GSDevTools/.test(s.src)).el.start };
    if (dev) add({ id: 'M5', level: 'FAIL', file: f, line: f.lineOf(dev.index), message: 'GSDevTools left in', fix: 'remove GSDevTools before handing over' });
    for (const m of matches(/\bon(Update|Complete|Start|Enter|Leave|EnterBack|LeaveBack|Toggle|Repeat|ReverseComplete|Refresh|Interrupt)\s*:\s*/g, code)) {
      const body = callbackBody(code, m.index + m[0].length);
      if (!body) continue;
      const log = /console\.(log|debug|info)\s*\(/.exec(code.slice(body.start, body.end));
      if (log) add({ id: 'M5', level: 'FAIL', file: f, line: f.lineOf(body.start + log.index), message: `console.${log[1]} inside an animation callback (on${m[1]})`, fix: 'remove the logging from animation callbacks' });
    }
  }

  // M6 · unpinned CDN versions
  const CDN = /(?:https?:)?\/\/(cdn\.jsdelivr\.net\/(?:npm|gh)\/|unpkg\.com\/|esm\.sh\/|cdn\.skypack\.dev\/|ga\.jspm\.io\/npm:|cdnjs\.cloudflare\.com\/ajax\/libs\/|code\.jquery\.com\/)([^\s"'`<>)]+)/g;
  const exact = (v) => /^v?\d+\.\d+\.\d+([-+][\w.]+)?$/.test(v);
  for (const f of site.files) {
    for (const m of matches(CDN, f.src)) {
      const host = m[1];
      const rest = m[2];
      let name, ver;
      if (/cdnjs/.test(host)) { [name, ver] = rest.split('/'); if (ver && !/^(latest|current)$/i.test(ver)) continue; }
      else if (/jquery/.test(host)) { const v = /-(\d+\.\d+\.\d+)/.exec(rest); if (v || !/^jquery/.test(rest)) continue; name = 'jquery'; }
      else if (/\/gh\/$/.test(host)) { const g = /^([^/]+\/[^/@]+)(?:@([^/]+))?/.exec(rest); name = g?.[1]; ver = g?.[2]; if (ver && (exact(ver) || /^[0-9a-f]{7,40}$/.test(ver))) continue; }
      else {
        const p = /^(@[^/@]+\/[^/@]+|[^/@]+)(?:@([^/]+))?/.exec(rest);
        if (!p) continue;
        name = p[1]; ver = p[2];
        if (ver && exact(ver)) continue;
      }
      add({ id: 'M6', level: 'WARN', file: f, line: f.lineOf(m.index), message: ver ? `${name}@${ver} from a CDN is not an exact version` : `${name} from a CDN with no version`, fix: `pin the exact version (${name}@x.y.z) so the site never changes by itself` });
    }
  }

  // M7 · overshoot
  for (const rule of site.rules) {
    for (const d of rule.decls) {
      for (const o of MOTION_EASE_OVERSHOOT(d.value)) add({ id: 'M7', level: 'WARN', file: rule.file, line: d.line, anchors: [rule.line], message: `overshooting ease ${o.text} in ${where(rule)}`, fix: 'use an ease that settles: cubic-bezier(.2, .7, .2, 1) or ease-out' });
    }
  }
  for (const f of site.docs) {
    for (const el of f.doc.elements) {
      for (const c of classesOf(el)) {
        const m = /^ease-\[(cubic-bezier\([^\]]*\))\]$/.exec(tw(c).base);
        if (m && MOTION_EASE_OVERSHOOT(m[1].replace(/_/g, ' ')).length) add({ id: 'M7', level: 'WARN', file: f, line: el.line, message: `overshooting ease ${c}`, fix: 'use an ease that settles: ease-out or cubic-bezier(.2,.7,.2,1)' });
      }
    }
  }
  for (const f of jsFiles) {
    for (const m of matches(/\bease\s*:\s*['"`](back|elastic|bounce)\b[^'"`]*['"`]|\b(Back|Elastic|Bounce)\.ease(In|Out|InOut)\b/g, f.js)) add({ id: 'M7', level: 'WARN', file: f, line: f.lineOf(m.index), message: `overshooting ease (${m[0].replace(/^ease\s*:\s*/, '')})`, fix: 'use power2.out or expo.out; UI motion settles, it never wobbles' });
    for (const o of MOTION_EASE_OVERSHOOT(f.js)) add({ id: 'M7', level: 'WARN', file: f, line: f.lineOf(o.index), message: `overshooting ease ${o.text}`, fix: 'use an ease that settles: cubic-bezier(.2, .7, .2, 1)' });
    if (libsIn(f.js).motion) {
      for (const m of matches(/\bbounce\s*:\s*(\d*\.?\d+)/g, f.js)) if (parseFloat(m[1]) > 0.1) add({ id: 'M7', level: 'WARN', file: f, line: f.lineOf(m.index), message: `spring with bounce ${m[1]}`, fix: 'use bounce 0 (or at most 0.1) for interface motion' });
      for (const m of matches(/\bdamping\s*:\s*(\d*\.?\d+)/g, f.js)) if (parseFloat(m[1]) < 10) add({ id: 'M7', level: 'WARN', file: f, line: f.lineOf(m.index), message: `spring with low damping (${m[1]})`, fix: 'raise damping (20 or more) so the spring settles without wobbling' });
    }
  }

  // M8 · banned libraries
  const BANNED = [
    ['AOS', 'FAIL', /(?:^|[/@"'])aos(?:@[\w.-]+)?(?:\/dist\/aos(?:\.min)?\.(?:js|css)|\/|\.js|\.css)|\bAOS\.init\s*\(|from\s*['"]aos['"]/, 'fade-up on scroll libraries are a template tell; show the content, or one CSS reveal'],
    ['Vanta', 'FAIL', /vanta(?:\.min)?\.|\/vanta@|\bVANTA\.|from\s*['"]vanta/i, 'animated backgrounds are a template tell; use a still surface'],
    ['particles.js / tsParticles', 'FAIL', /particles(?:\.min)?\.js|tsparticles|\bparticlesJS\s*\(|\btsParticles\./i, 'animated backgrounds are a template tell; use a still surface'],
    ['typed.js', 'FAIL', /typed(?:\.umd)?(?:\.min)?\.js|\/typed\.js@|\bnew\s+Typed\s*\(|from\s*['"]typed\.js/, 'typewriter headlines are a template tell; set the headline still'],
    ['Locomotive Scroll', 'FAIL', /locomotive-scroll|\bLocomotiveScroll\b/, 'scroll hijacking fights the visitor; use native scrolling'],
    ['ScrollSmoother', 'FAIL', /\bScrollSmoother\b/, 'ScrollSmoother hijacks scrolling and breaks sticky sections; use native scrolling'],
    ['vanilla-tilt', 'WARN', /vanilla-tilt|\bVanillaTilt\b/, 'tilt-on-hover cards are a template tell; keep cards still'],
    ['ScrambleTextPlugin', 'WARN', /\bScrambleTextPlugin\b/, 'scrambled text is a gimmick; set the words still'],
    ['TextPlugin', 'WARN', /\bTextPlugin\b/, 'typing a heading in is a gimmick; set the heading still'],
  ];
  for (const f of site.files) {
    for (const [name, level, re, fix] of BANNED) {
      let line = null;
      const inCode = re.exec(f.js || '');
      if (inCode) line = f.lineOf(inCode.index);
      else {
        const s = f.scripts.find((x) => re.test(x.src)) || f.links.find((x) => re.test(x.href));
        if (s) line = s.line;
        else { const i = f.imports.find((x) => re.test(x.url)); if (i) line = i.line; }
      }
      if (line != null) add({ id: 'M8', level, file: f, line, message: `${name} loaded`, fix });
    }
    if (f.doc) {
      const aos = f.doc.elements.find((e) => e.attrs['data-aos'] !== undefined);
      if (aos && !BANNED_SEEN(f, 'AOS')) add({ id: 'M8', level: 'FAIL', file: f, line: aos.line, message: 'AOS data-aos attributes', fix: 'remove the fade-up library; show the content, or one CSS reveal scoped under .js' });
      const tilt = f.doc.elements.find((e) => e.attrs['data-tilt'] !== undefined);
      if (tilt) add({ id: 'M8', level: 'WARN', file: f, line: tilt.line, message: 'data-tilt cards', fix: 'tilt-on-hover cards are a template tell; keep cards still' });
    }
  }
  function BANNED_SEEN(f, name) {
    const re = BANNED.find((b) => b[0] === name)[2];
    return re.test(f.js || '') || f.scripts.some((s) => re.test(s.src)) || f.links.some((l) => re.test(l.href));
  }

  // M9 · endless animation
  const pauseControl = site.rules.some((r) => r.decls.some((d) => d.prop === 'animation-play-state'));
  for (const rule of site.rules) {
    if (rule.keyframes) continue;
    const d = rule.decls.find((x) => (x.prop === 'animation' && /\binfinite\b/.test(x.value)) || (x.prop === 'animation-iteration-count' && /infinite/.test(x.value)));
    if (!d) continue;
    if (LOADER.test(rule.selector) || LOADER.test(d.value)) continue;
    if ((MARQUEE.test(rule.selector) || MARQUEE.test(d.value)) && pauseControl) continue;
    add({ id: 'M9', level: 'WARN', file: rule.file, line: d.line, anchors: [rule.line], message: `endless animation (${d.value}) on ${where(rule)}`, fix: 'let it play once and stop, or give it a pause control' });
  }
  for (const f of site.docs) {
    for (const el of f.doc.elements) {
      const c = classesOf(el).find((x) => /^animate-(bounce|ping|pulse)$/.test(tw(x).base) && !/^motion-reduce/.test(x));
      if (!c) continue;
      if (/pulse/.test(c) && !textOf(el)) continue; // skeleton placeholder
      if (LOADER.test(el.attrs.class || '') || el.attrs['aria-busy'] !== undefined || el.attrs.role === 'status') continue;
      add({ id: 'M9', level: 'WARN', file: f, line: el.line, message: `endless animation (${c})`, fix: 'let it play once and stop; nothing on the page should move forever' });
    }
  }
  for (const f of jsFiles) {
    for (const m of matches(/\brepeat\s*:\s*-1\b/g, f.js)) {
      if (MARQUEE.test(f.js) && /\.pause\(\)|paused/.test(f.js)) continue;
      add({ id: 'M9', level: 'WARN', file: f, line: f.lineOf(m.index), message: 'endless GSAP tween (repeat: -1)', fix: 'let it play once and stop, or give it a pause control' });
    }
  }

  // M10 · permanent will-change
  for (const rule of site.rules) {
    const d = rule.decls.find((x) => x.prop === 'will-change' && !/^auto$/i.test(x.value.trim()));
    if (!d || rule.inline || /:(hover|focus|active)|\.is-|\.animating|\[data-animating/.test(rule.selector)) continue;
    add({ id: 'M10', level: 'WARN', file: rule.file, line: d.line, anchors: [rule.line], message: `will-change: ${d.value} on ${where(rule)}`, fix: 'set will-change from script just before the animation and remove it after' });
  }
  for (const f of site.docs) {
    for (const el of f.doc.elements) {
      const c = classesOf(el).find((x) => /^will-change-(?!auto)/.test(tw(x).base));
      if (c) add({ id: 'M10', level: 'WARN', file: f, line: el.line, message: `${c} class`, fix: 'set will-change from script just before the animation and remove it after' });
    }
  }

  // M11 · parallax
  for (const f of site.docs) {
    const seen = new Set();
    for (const el of f.doc.elements) {
      for (const a of ['data-speed', 'data-lag', 'data-scroll-speed', 'data-rellax-speed', 'data-parallax']) {
        if (el.attrs[a] === undefined || seen.has(a)) continue;
        seen.add(a);
        add({ id: 'M11', level: 'WARN', file: f, line: el.line, message: `parallax (${a})`, fix: 'remove the parallax; let sections scroll at the speed of the page' });
      }
    }
  }
  for (const rule of site.rules) {
    const d = rule.decls.find((x) => (x.prop === 'background-attachment' && /fixed/.test(x.value)) || (x.prop === 'background' && /(?<![\w-])fixed(?![\w-])/.test(x.value)));
    if (d) add({ id: 'M11', level: 'WARN', file: rule.file, line: d.line, anchors: [rule.line], message: `background-attachment: fixed on ${where(rule)}`, fix: 'remove the fixed background; it is parallax and it is slow on phones' });
  }
  for (const f of jsFiles) {
    for (const m of matches(/addEventListener\s*\(\s*['"]scroll['"]\s*,|\bonscroll\s*=|\bnew\s+(Rellax|simpleParallax)\b/g, f.js)) {
      if (m[1]) { add({ id: 'M11', level: 'WARN', file: f, line: f.lineOf(m.index), message: `${m[1]} parallax`, fix: 'remove the parallax; let sections scroll at the speed of the page' }); continue; }
      let region;
      if (/addEventListener/.test(m[0])) { const open = f.js.indexOf('(', m.index); region = f.js.slice(open, matchBracket(f.js, open)); }
      else region = f.js.slice(m.index, m.index + 600);
      if (/scrollY|pageYOffset|scrollTop/.test(region) && /transform|translate/.test(region)) add({ id: 'M11', level: 'WARN', file: f, line: f.lineOf(m.index), message: 'scroll listener moving elements (parallax)', fix: 'remove the parallax; let sections scroll at the speed of the page' });
    }
  }

  // M12 · cursor tricks
  for (const rule of site.rules) {
    const d = rule.decls.find((x) => x.prop === 'cursor' && /^none$/.test(x.value.trim()));
    if (d && rule.selectors?.some((s) => /^(html|body|\*|:root)$/.test(s.trim()))) add({ id: 'M12', level: 'WARN', file: rule.file, line: d.line, anchors: [rule.line], message: `cursor: none on ${where(rule)}`, fix: "keep the visitor's own cursor" });
  }
  for (const f of site.docs) {
    const b = f.doc.elements.find((e) => (e.tag === 'body' || e.tag === 'html') && classesOf(e).includes('cursor-none'));
    if (b) add({ id: 'M12', level: 'WARN', file: f, line: b.line, message: 'cursor-none on the page', fix: "keep the visitor's own cursor" });
  }
  for (const f of jsFiles) {
    for (const m of matches(/addEventListener\s*\(\s*['"](mousemove|pointermove)['"]/g, f.js)) {
      const open = f.js.indexOf('(', m.index);
      const body = f.js.slice(open, matchBracket(f.js, open));
      if (/client[XY]|page[XY]|\.x\b/.test(body) && /style\.(transform|left|top|translate)|translate(3d)?\(|gsap\.(to|set|quickTo)|quickTo|\.animate\(/.test(body)) {
        add({ id: 'M12', level: 'WARN', file: f, line: f.lineOf(m.index), message: `element follows the pointer (${m[1]})`, fix: "remove the cursor follower; keep the visitor's own cursor" });
      }
    }
  }

  // M13 · smooth scrolling ignoring the setting
  const resetForReduce = site.rules.some((r) => r.context.some((c) => /prefers-reduced-motion:\s*reduce/.test(c)) && r.decls.some((d) => d.prop === 'scroll-behavior' && /auto/.test(d.value)));
  for (const rule of site.rules) {
    const d = rule.decls.find((x) => x.prop === 'scroll-behavior' && /smooth/.test(x.value));
    if (!d || rule.context.some((c) => /prefers-reduced-motion:\s*no-preference/.test(c)) || resetForReduce) continue;
    add({ id: 'M13', level: 'WARN', file: rule.file, line: d.line, anchors: [rule.line], message: 'scroll-behavior: smooth outside a reduced-motion check', fix: 'put it inside @media (prefers-reduced-motion: no-preference) { … }' });
  }
  for (const f of site.docs) {
    const el = f.doc.elements.find((e) => classesOf(e).includes('scroll-smooth'));
    if (el) add({ id: 'M13', level: 'WARN', file: f, line: el.line, message: 'scroll-smooth without motion-safe:', fix: 'use motion-safe:scroll-smooth' });
  }

  // M14 · motion budget for the level
  const level = site.motion || 'quiet';
  const libs = libsIn(allJs + site.files.map((f) => f.scripts.map((s) => s.src).join(' ')).join(' '));
  const firstOf = (re) => {
    for (const f of site.files) {
      const m = re.exec(f.js || '');
      if (m) return { file: f, line: f.lineOf(m.index) };
      const s = f.scripts.find((x) => re.test(x.src));
      if (s) return { file: f, line: s.line };
    }
    return null;
  };
  const budget = (at, what, fix) => at && add({ id: 'M14', level: 'WARN', file: at.file, line: at.line, message: `${what} on a "${level}" site`, fix });
  if (level === 'still') {
    const kf = site.files.flatMap((f) => f.keyframes.filter((k) => k.steps.length && !LOADER.test(k.name)).map((k) => ({ file: f, line: k.line, name: k.name })));
    if (kf.length) budget(kf[0], `${kf.length} @keyframes (${kf.map((k) => k.name).slice(0, 3).join(', ')})`, 'a still site has state changes only (hover, focus, open); remove the animations, or raise the motion level in .designkaro/system.md');
    const lib = ['gsap', 'lenis', 'motion', 'lottie'].find((k) => libs[k]);
    if (lib) budget(firstOf({ gsap: /gsap|ScrollTrigger/, lenis: /Lenis|lenis/, motion: /motion/, lottie: /lottie/i }[lib]), lib, 'a still site has no animation library; remove it, or raise the motion level');
    // A reveal rule that no element uses (base.css ships one for sites that raise their level) is harmless.
    const usesReveal = site.docs.some((f) => f.doc.elements.some((el) => el.attrs['data-reveal'] !== undefined || el.attrs['data-aos'] !== undefined || /(^|\s)(reveal|fade-[\w-]+|animate-[\w-]+)(\s|$)/.test(el.attrs.class || el.attrs.className || '')));
    for (const rule of site.rules) {
      if (!usesReveal || !REVEAL.test(rule.selector)) continue;
      const d = rule.decls.find((x) => x.prop === 'transition' && transitionProps(x.value).some((p) => /transform|translate|^all$|^\*$/.test(p.prop)));
      if (d) { budget({ file: rule.file, line: d.line }, `reveal transition on ${where(rule)}`, 'a still site has state changes only; show the content as it is'); break; }
    }
  } else if (level === 'quiet') {
    const lib = ['gsap', 'lenis', 'motion'].find((k) => libs[k]);
    if (lib) budget(firstOf({ gsap: /\bgsap\b|ScrollTrigger/, lenis: /Lenis|lenis/, motion: /framer-motion|motion/ }[lib]), { gsap: 'GSAP', lenis: 'Lenis', motion: 'Motion' }[lib], 'quiet motion is CSS only: one reveal, hover and focus states; or set motion: cinematic in .designkaro/system.md');
    const timelines = new Map();
    for (const rule of site.rules) for (const d of rule.decls) if (d.prop === 'animation-timeline' && !/^(auto|none)$/.test(d.value)) if (!timelines.has(d.value)) timelines.set(d.value, { file: rule.file, line: d.line });
    if (timelines.size > 1) budget([...timelines.values()][1], `${timelines.size} scroll-timeline patterns`, 'keep one scroll-driven pattern on a quiet site');
    const fams = new Map();
    for (const rule of site.rules) {
      for (const s of rule.selectors || []) {
        const m = REVEAL.exec(s);
        if (!m) continue;
        const fam = (m[1] ? `data-${m[1]}` : m[2] || m[3]).replace(/-(up|down|left|right|in)$/, (x) => x);
        if (!fams.has(fam)) fams.set(fam, { file: rule.file, line: rule.line });
      }
    }
    for (const f of site.docs) for (const el of f.doc.elements) if (el.attrs['data-aos'] !== undefined && !fams.has('data-aos')) fams.set('data-aos', { file: f, line: el.line });
    if (fams.size > 1) budget([...fams.values()][1], `${fams.size} reveal families (${[...fams.keys()].join(', ')})`, 'use one reveal on a quiet site');
  } else if (level === 'cinematic') {
    const pins = [];
    for (const f of jsFiles) for (const m of matches(/\bpin\s*:\s*(true|['"`])/g, f.js)) pins.push({ file: f, line: f.lineOf(m.index) });
    if (pins.length > 1) budget(pins[1], `${pins.length} pinned sections`, 'pin one section at most; let the rest scroll');
    const smooth = ['lenis', 'locomotive', 'smoother'].filter((k) => libs[k]);
    if (smooth.length > 1) budget(firstOf(/LocomotiveScroll|ScrollSmoother|locomotive-scroll/), `${smooth.length} smooth-scroll libraries`, 'use one smooth-scroll library at most');
    if (libs.lenis && pins.length && !/lenis\.on\(\s*['"]scroll['"]\s*,\s*ScrollTrigger\.update/.test(allJs)) budget(firstOf(/new\s+Lenis/), 'Lenis with pinned ScrollTrigger and no sync', "sync them: lenis.on('scroll', ScrollTrigger.update) and drive Lenis from gsap.ticker");
  }
}

// ---------- M15, M16 ----------

function checkMore(site, add) {
  // M15 · the same hover move on every card and button; a photo zooming on hover
  const byEffect = new Map();
  for (const rule of site.rules) {
    if (!rule.selectors) continue;
    for (const sel of rule.selectors) {
      if (!/:hover/.test(sel)) continue;
      const fam = sel.replace(/:hover.*$/, '').trim();
      for (const d of rule.decls) {
        let key = null;
        if (d.prop === 'transform' || d.prop === 'scale' || d.prop === 'translate') {
          const v = d.value.replace(/\s+/g, '');
          const sc = /scale\(([\d.]+)\)|^([\d.]+)$/.exec(v);
          const ty = /translateY\((-[\d.]+px)\)|^0(px)?(-[\d.]+px)$/.exec(v);
          if (sc && +(sc[1] || sc[2]) >= 1.02 && +(sc[1] || sc[2]) <= 1.08) key = `scale ${+(sc[1] || sc[2])}`;
          else if (ty) key = `lift ${ty[1] || ty[3]}`;
          if (sc && /(^|[\s>])(img|picture|video)$|\.(img|image|photo|thumb|thumbnail|cover|media)\b/i.test(sel.replace(/:hover/, ''))) {
            const after = sel.split(':hover')[1] || '';
            if (/(^|[\s>])(img|picture|video)\b|\.(img|image|photo|thumb|thumbnail|cover|media)\b/i.test(after) || /(^|[\s>])(img)$/.test(fam)) add({ id: 'M15', level: 'WARN', file: rule.file, line: d.line, anchors: [rule.line], message: `photo zooms on hover (${sel})`, fix: 'leave the picture still; give the card one quiet signal, on the container' });
          }
        } else if (d.prop === 'opacity' && /^0?\.(7|75|8|85|9)\d*$/.test(d.value.trim())) key = `opacity ${d.value.trim()}`;
        if (!key) continue;
        if (!byEffect.has(key)) byEffect.set(key, new Map());
        const fams = byEffect.get(key);
        if (!fams.has(fam)) fams.set(fam, { file: rule.file, line: d.line });
      }
    }
  }
  for (const [key, fams] of byEffect) {
    if (fams.size < 3) continue;
    const at = [...fams.values()][2];
    add({ id: 'M15', level: 'WARN', file: at.file, line: at.line, message: `the same hover (${key}) on ${fams.size} kinds of element (${[...fams.keys()].slice(0, 3).join(', ')}…)`, fix: 'give each kind of control its own quiet signal (an underline, a colour step), not one lift everywhere' });
  }

  // M16 · slides that change by themselves with no pause
  for (const f of site.files) {
    const js = f.js || '';
    if (!js.trim()) continue;
    const pause = /mouseenter|mouseover|pointerenter|focusin|\bpause\b|clearInterval|pauseOnMouseEnter|pauseOnHover|disableOnInteraction|visibilitychange/.test(js);
    let m;
    const ivRe = /\bsetInterval\s*\(/g;
    while ((m = ivRe.exec(js))) {
      const body = js.slice(m.index, matchBracket(js, m.index + m[0].length - 1));
      if (/slide|carousel|slider|testimonial|quote|banner|hero|next|current|active|index\s*[+]|\+\+|%/i.test(body) && !pause) {
        add({ id: 'M16', level: 'WARN', file: f, line: f.lineOf(m.index), message: 'content changes by itself (setInterval) with no pause on hover or focus', fix: 'stop rotating on hover and focus, show a pause button, or let people move it themselves' });
        break;
      }
    }
    const auto = /\bautoplay\s*:\s*(true|\{|\d)/.exec(js);
    if (auto && /swiper|splide|glide|flickity|slick|embla|keen/i.test(js + f.scripts.map((x) => x.src).join(' ')) && !pause) add({ id: 'M16', level: 'WARN', file: f, line: f.lineOf(auto.index), message: 'a carousel autoplays with no pause on hover or interaction', fix: 'set pauseOnMouseEnter / pauseOnHover and stop on interaction, or turn autoplay off' });
  }
  for (const f of site.docs) {
    const mq = f.doc.elements.find((e) => e.tag === 'marquee');
    if (mq) add({ id: 'M16', level: 'WARN', file: f, line: mq.line, message: '<marquee> scrolls by itself with no pause', fix: 'set the text still, or give it a pause control' });
  }
}
