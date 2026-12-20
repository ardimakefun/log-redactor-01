# Fastest Log Secret Redactor: Mask PII & Keys

![make.fun](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)
![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/ardimakefun/log-redactor-01/rank.svg)
![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/ardimakefun/log-redactor-01/reward.svg)

Entry for the make.fun bounty
[Fastest Log Secret Redactor: Mask PII & Keys](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f).

## What it does

`main.ts` (Node 22, standard library only) reads the single log file
in the input directory (`MAKEFUN_INPUT_DIR`, falling back to
`/input`), masks every API key, email address and 16-digit card
sequence, and writes the sanitized log to the output directory
(`MAKEFUN_OUTPUT_DIR`, falling back to `/output`) under the matching
`.out` name. Every other byte is left exactly as it was, line ends
included.

The three patterns are applied to the whole text in the brief's
order, each pass seeing what the previous pass wrote:

1. `/(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g` becomes `[KEY]`
2. `/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g` becomes `[EMAIL]`
3. `/\b(?:\d{4}[- ]?){3}\d{4}\b/g` becomes `[CARD]`

## Approach

The input is valid UTF-8 and every character the patterns name is
ASCII, so the file is decoded as latin1: each byte becomes the code
point of the same value, and encoding back to latin1 restores every
untouched byte unchanged. Non-ASCII bytes land above code point 127,
which JavaScript's regex without the `u` flag treats as non-word
characters, so `\b` around a card behaves exactly as it does on the
decoded text. Working in latin1 also skips UTF-8 decode/encode work,
which measured faster than the same three passes on UTF-8 text.

A pass whose trigger character is absent is skipped: no underscore
means no key can match, no `@` means no email can match, and no
digit means no card can match. The guards are plain substring and
single-character searches, far cheaper than a regex pass over a
sparse log, and they never change the result.

## Verification

- All 4 public kit examples (brief, edges, blank lines, and the
  ~1.8 MB practice log) reproduce the reference output byte for
  byte.
- 22 additional edge cases were checked against a straightforward
  reference implementation of the brief's three replace calls:
  keys inside words and inside emails, emails glued to cards,
  overlapping values, near-misses, CR LF endings, empty input,
  a ~1.2 MB single line, and raw byte values across the full
  0–255 range. All matched byte for byte.

## License

MIT — see [LICENSE](LICENSE).
