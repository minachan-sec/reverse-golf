# Notes — First to pass: reverse the lines of a file

## Brief checklist (from competition.yaml + RULES.txt)
- [x] Program is `main.ts` at repo root, run `node /bot/main.ts` (Node 22), plain JS, built-ins only, one language.
- [x] Grader: no argument, reads the only `/input/<id>.in`, writes `/output/<id>.out` (same id). Brief mode (argv path -> stdout) also supported.
- [x] Only LF (0A) ends a line. CR, VT, FF, U+0085, U+2028, U+2029 are content, preserved byte for byte.
- [x] Trailing LF ends last line, no phantom empty line. Last line without LF still a line, gains LF in output.
- [x] Empty input -> empty output file, still written. LF -> LF. LF LF -> LF LF.
- [x] Every byte preserved: blanks/tabs at line ends, NUL and control chars, combining marks, U+FEFF (incl. first char) — so work on raw bytes, never decode text (TextDecoder would drop BOM).
- [x] Bounds: <=1,000,000 lines, <=10,000,000 bytes in tests; limits 10s largest, 7s empty-lines, 1.5s tiny. No quadratic unshift/splice, no per-line file open, no per-line awaited write.
- [x] Answer fully written before exit: writeFileSync only, no process.exit() racing a stream.
- [x] Stdout under 1,048,576 bytes in grader mode: print nothing.
- [x] Deterministic: same bytes both runs.
- [x] OSI LICENSE at root (MIT, from kit init), repo created after bounty opened, transcripts bundled.

## Candidate approaches
1. `readFileSync(path,'utf8').split('\n').reverse().join('\n')` — rejected: trailing-LF phantom line, BOM dropped by decoder, re-encode risk.
2. readline / filehandle readLines — rejected: drops CR before LF (RULES calls this out).
3. String split with trailing-piece fix + ignoreBOM decoder — workable but decode/re-encode of 10MB and 1M substrings is slower and risks byte drift.
4. Raw Buffer scan: collect line-start offsets via indexOf(0x0a), allocate one output Buffer, copy line slices in reverse. Chosen: byte-exact by construction, O(n), one allocation, no decode.

## Revision round
- v1 copied slices with subarray+set in a loop from the end; revised to precomputed starts array + Buffer.copy with explicit lengths and a single output allocation sized exactly (input size, +1 when last line lacks LF). Same output on all examples, fewer temporaries on the 1M-line cases.
- Added argv/stdout mode beside grader mode so the brief's stated interface also works; grader mode prints nothing.
