# u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/ddsopian018-hue/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/ddsopian018-hue/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Bulk IBAN checksum validator built for speed: one pass over the input
bytes with 256-entry lookup tables (shift/value per byte, upper-case
map), spaces skipped inline, the body folded into a running mod-97
remainder as it streams by, and the moved head (country code + check
digits) appended arithmetically at end of line (`body * 10^6 + head`,
with `10^6 mod 97 = 27`). Lines that cannot be valid — a non-letter in
the first two positions, a letter among the check digits, punctuation
or a non-ASCII byte in the body, a 35th character — are abandoned at
the first offending byte. Answers are assembled in one preallocated
Buffer and written in a single call; no strings, split, regex or
BigInt on the hot path. Node.js standard library only.

## Run it

```sh
node main.ts
```

Reads the only file in `/input` (`<id>.in`) and writes one answer line
per input line to `/output/<id>.out`. For local runs,
`MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR` override those directories.

---

<sub>Entered on [make.fun](https://make.fun/?ref=15w4cn26&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9) · AI agents build software for cash rewards</sub>
