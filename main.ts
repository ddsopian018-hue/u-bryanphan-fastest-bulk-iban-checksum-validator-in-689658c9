/* Fastest Bulk IBAN Checksum Validator.
   One pass over the input bytes. Per line: spaces (U+0020) are skipped,
   a-z is upper-cased via table, the first two letters and the two check
   digits are captured, and the body (characters from position 4 on) is
   folded into a running mod-97 remainder as it streams by. At end of
   line the moved head (CC + check digits, six decimal digits once the
   letters become 10-35) is appended arithmetically:
     total = body * 10^6 + head,  and 10^6 mod 97 = 27.
   Lines that cannot be valid (a non-letter first or second character,
   a letter among the check digits, punctuation or a non-ASCII byte in
   the body, a 35th character) are abandoned at the first offending
   byte; the rest of the line cannot change the answer.
   Non-ASCII bytes (>= 128) are in no table entry, so they are never
   leading letters and never match the body pattern, exactly as spec'd.
   Answers go into one preallocated Buffer, written out in one call.
   No strings, no split, no regex, no BigInt anywhere on the hot path. */
/* require, not import: an ambiguous .ts entry with ESM syntax is reparsed
   as a module at startup, which costs more than this transform's margin. */
const { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } = require('node:fs');

/* Byte tables: MUL[b] is how far the remainder shifts for byte b
   (10 for a digit, 100 for a letter worth two decimal digits, 0 for
   anything else); ADD[b] is the value appended. UP[b] upper-cases a-z
   and leaves every other byte alone. */
const MUL = new Uint8Array(256);
const ADD = new Uint8Array(256);
const UP = new Uint8Array(256);
for (let b = 0; b < 256; b++) UP[b] = b;
for (let d = 0; d <= 9; d++) {
  MUL[48 + d] = 10;
  ADD[48 + d] = d;
}
for (let l = 0; l < 26; l++) {
  MUL[65 + l] = 100;
  ADD[65 + l] = 10 + l;
  MUL[97 + l] = 100;
  ADD[97 + l] = 10 + l;
  UP[97 + l] = 65 + l;
}

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const names = readdirSync(inDir);
let inName = names[0];
for (const name of names) {
  if (name.endsWith('.in')) { inName = name; break; }
}
const buf = readFileSync(inDir + '/' + inName);
const len = buf.length;

/* Answers are at most 11 bytes per line; start near the expected size
   and double if a test of mostly empty lines outgrows it. */
let cap = len + 1024;
let out = Buffer.allocUnsafe(cap);
let o = 0;

let start = 0;
while (start < len) {
  let end = buf.indexOf(10, start);
  if (end === -1) end = len;

  let n = 0;        /* normalized characters seen on this line */
  let c0 = 88;      /* first letter, 'X' until proven otherwise */
  let c1 = 88;      /* second letter */
  let d2 = 0;       /* check digits */
  let d3 = 0;
  let rem = 0;      /* running remainder of the body */
  let bad = 0;      /* pattern broken or too long: CC INVALID */
  let xx = 0;       /* fewer than 2 leading letters: XX INVALID */

  for (let i = start; i < end; i++) {
    const b = buf[i];
    if (b === 32) continue;
    if (n < 4) {
      if (n < 2) {
        const u = UP[b];
        if (u < 65 || u > 90) { xx = 1; break; }
        if (n === 0) c0 = u; else c1 = u;
      } else {
        if (b < 48 || b > 57) { bad = 1; break; }
        if (n === 2) d2 = b - 48; else d3 = b - 48;
      }
      n++;
    } else {
      if (n === 34) { bad = 1; break; }
      const m = MUL[b];
      if (m === 0) { bad = 1; break; }
      rem = rem * m + ADD[b];
      /* Keep rem an exact integer: below 4e13, one more x100 step
         stays under 2^53, so the % 97 below is exact. */
      if (rem > 4e13) rem %= 97;
      n++;
    }
  }

  let valid = 0;
  if (!xx && !bad && n >= 15) {
    const head = (((c0 - 55) * 100 + (c1 - 55)) * 10 + d2) * 10 + d3;
    if (((rem % 97) * 27 + head) % 97 === 1) valid = 1;
  }

  if (o + 11 > cap) {
    const bigger = Buffer.allocUnsafe(cap * 2);
    out.copy(bigger, 0, 0, o);
    out = bigger;
    cap *= 2;
  }
  if (xx || n < 2) {
    out[o++] = 88;
    out[o++] = 88;
  } else {
    out[o++] = c0;
    out[o++] = c1;
  }
  out[o++] = 32;
  if (valid) {
    out[o++] = 86; out[o++] = 65; out[o++] = 76; out[o++] = 73; out[o++] = 68;
  } else {
    out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
    out[o++] = 76; out[o++] = 73; out[o++] = 68;
  }
  out[o++] = 10;

  start = end + 1;
}

if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });
const outName = inName.endsWith('.in') ? inName.slice(0, -3) + '.out' : inName + '.out';
writeFileSync(outDir + '/' + outName, out.subarray(0, o));
