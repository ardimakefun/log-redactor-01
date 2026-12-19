import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

// Latin1 keeps a 1:1 byte<->char mapping, so non-ASCII bytes pass through
// untouched and the ASCII-only patterns match exactly as specified.
let name = null;
try {
  name = readdirSync('/input')[0] || null;
} catch {
  name = null;
}

const s = name ? readFileSync('/input/' + name, 'latin1') : readFileSync(0, 'latin1');

// Exact order from the brief: keys, then emails, then cards. Each pass is a
// single native regex replace over the whole text; no per-line splitting,
// no intermediate arrays.
const out = s
  .replace(/(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, '[KEY]')
  .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[EMAIL]')
  .replace(/\b(?:\d{4}[- ]?){3}\d{4}\b/g, '[CARD]');

if (name) {
  mkdirSync('/output', { recursive: true });
  writeFileSync('/output/' + name.replace(/\.in$/, '.out'), out, 'latin1');
} else {
  writeFileSync(1, out, 'latin1');
}
