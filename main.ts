// Fastest Log Secret Redactor: Mask PII & Keys
//
// Reads the single log file in the input directory, masks API keys,
// email addresses and 16-digit card sequences, and writes the result
// to the output directory under the matching .out name.
//
// The three patterns are applied to the whole text, in the brief's
// order, each pass seeing what the previous pass wrote:
//   1. /(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g            -> [KEY]
//   2. /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g -> [EMAIL]
//   3. /\b(?:\d{4}[- ]?){3}\d{4}\b/g                 -> [CARD]
//
// Byte-exactness: the input is valid UTF-8 and every character the
// patterns name is ASCII, so the buffer is decoded as latin1, which
// maps each byte to the code point of the same value. Non-ASCII
// bytes become code points above 127, which JavaScript's regex
// (without the u flag) treats as non-word characters, exactly as
// the corresponding UTF-8 bytes behave for \b. Encoding back to
// latin1 restores every untouched byte unchanged, CR LF included.

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const name = readdirSync(inputDir).find((entry) => entry.endsWith('.in'));
if (name === undefined) {
  throw new Error('no .in file in input directory');
}

let text = readFileSync(inputDir + '/' + name, 'latin1');

// A key cannot match without an underscore and an email cannot match
// without an @, so a pass whose trigger character is absent is
// skipped outright. The checks are plain substring searches, far
// cheaper than a regex pass over a sparse log, and they never change
// the result: the trigger is a necessary part of every match.
if (text.includes('_')) {
  text = text.replace(/(?:sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, '[KEY]');
}
if (text.includes('@')) {
  text = text.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[EMAIL]');
}
if (/\d/.test(text)) {
  text = text.replace(/\b(?:\d{4}[- ]?){3}\d{4}\b/g, '[CARD]');
}

writeFileSync(outputDir + '/' + name.slice(0, -3) + '.out', text, 'latin1');
