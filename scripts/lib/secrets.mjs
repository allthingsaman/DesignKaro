// Secrets in what `dk shots` prints and saves. A key in an address (?k=…, ?token=…) and the cookie and
// header values given on the command line are shown as ••• everywhere: findings, notes, the pages list,
// JSON output and every file written (assets.json). One redactor per run does it all.
//
//   const redact = makeRedactor([...secretParamValues(url), ...cookies.map((c) => c.value)]);
//   redact.text('http://x/?k=abc&page=2')  -> 'http://x/?k=•••&page=2'
//   redact.deep(result)                     -> a copy with every string redacted

export const SECRET_PARAMS = ['k', 'key', 'token', 'auth', 'sig', 'signature', 'secret', 'password', 'api_key', 'apikey', 'access_token', 'session'];
export const MASK = '•••';

const NAMES = new Set(SECRET_PARAMS);
// A secret parameter wherever it appears: in a query, in a fragment route's query (#/x?token=…), in text.
const PARAM_RE = new RegExp(`([?&#;])(${SECRET_PARAMS.join('|')})=([^&#\\s"'<>)]*)`, 'gi');

export const isSecretParam = (name) => NAMES.has(String(name).toLowerCase());

// An address with the values of secret parameters replaced by •••: ?k=abc -> ?k=•••.
export function redactUrl(u) {
  return String(u).replace(PARAM_RE, (m, sep, name) => `${sep}${name}=${MASK}`);
}

// The values of the secret parameters in an address (query and fragment), so they can be hidden even
// where a page repeats them in its own text (a console message, an error).
export function secretParamValues(u) {
  const out = [];
  for (const m of String(u).matchAll(PARAM_RE)) {
    try { out.push(decodeURIComponent(m[3])); } catch { /* not valid percent-encoding */ }
    out.push(m[3]);
  }
  return out.filter(Boolean);
}

// A query string ('?a=1&k=abc') without its secret parameters, for folder names: '?a=1'.
export function withoutSecrets(search) {
  if (!search || search === '?') return '';
  const kept = search.replace(/^\?/, '').split('&').filter((pair) => pair && !isSecretParam(pair.split('=')[0]));
  return kept.length ? `?${kept.join('&')}` : '';
}

// Every way a value may show up: as given, percent-encoded, and (for "Bearer abc…" style header values)
// each long word on its own.
function variants(v) {
  const s = String(v);
  const list = [s, encodeURIComponent(s)];
  for (const part of s.split(/\s+/)) if (part.length >= 8) list.push(part, encodeURIComponent(part));
  return list;
}

export function makeRedactor(values = []) {
  // Short plain values (a cookie "1", "dark", "en") would blank out unrelated text such as folder names
  // (index-dark), and are not secrets anyway; anything long, or short with digits or symbols, is hidden.
  const worth = (v) => v.length >= 8 || (v.length >= 4 && !/^[a-z]+$/i.test(v));
  const list = [...new Set(values.flatMap(variants))].filter(worth).sort((a, b) => b.length - a.length);
  const text = (s) => {
    let out = redactUrl(s);
    for (const v of list) if (out.includes(v)) out = out.split(v).join(MASK);
    return out;
  };
  const deep = (x) => {
    if (typeof x === 'string') return text(x);
    if (Array.isArray(x)) return x.map(deep);
    if (x && typeof x === 'object' && Object.getPrototypeOf(x) === Object.prototype) {
      return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, deep(v)]));
    }
    return x;
  };
  return { text, deep };
}

// Every value of a repeatable option, in order: --cookie a=1 --cookie=b=2 -> ['a=1', 'b=2'].
export function argList(argv, name) {
  const out = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === `--${name}`) { if (argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) out.push(argv[++i]); }
    else if (a.startsWith(`--${name}=`)) out.push(a.slice(name.length + 3));
  }
  return out;
}

// --cookie name=value -> { name, value }. Throws a plain-words error on anything else.
export function parseCookie(s) {
  const i = String(s).indexOf('=');
  const name = i > 0 ? s.slice(0, i).trim() : '';
  // The text given is never echoed: a mistyped option may be the secret itself.
  if (!name || /[\s;,]/.test(name)) throw new Error('--cookie needs name=value (the cookie\'s name, an equals sign, its value)');
  return { name, value: s.slice(i + 1).trim() };
}

// --header 'Name: value' -> ['Name', 'value']. Throws a plain-words error on anything else.
export function parseHeader(s) {
  const i = String(s).indexOf(':');
  const name = i > 0 ? s.slice(0, i).trim() : '';
  if (!name || !/^[!#$%&'*+.^`|~\w-]+$/.test(name)) throw new Error('--header needs \'Name: value\' (a header name, a colon, the value)');
  return [name, s.slice(i + 1).trim()];
}
