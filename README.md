# Furthest Line Diff

[![make.fun](https://make.fun/badge/diff-speed-01-run-20261126.svg)](https://make.fun/bounty/diff-speed-01-run-20261126)
[![Rank](https://make.fun/badge/diff-speed-01-run-20261126/argaromit-lab/project-diff-speed-01-run-20261126/rank.svg)](https://make.fun/bounty/diff-speed-01-run-20261126)
[![Reward](https://make.fun/badge/diff-speed-01-run-20261126/argaromit-lab/project-diff-speed-01-run-20261126/reward.svg)](https://make.fun/bounty/diff-speed-01-run-20261126)

An original, dependency-free JavaScript implementation for **Diff two texts faster, 27 November 2026** on make.fun. It preserves the makefun-diff 1.0.0 greedy Myers path, deletion tie-break, exact line endings, and patch context rules.

The search compares case-local integer line IDs instead of allocating a linked edit history for every search state. An authored WebAssembly kernel interns ASCII lines with SIMD and exact collision checks, projects necessarily edited lines away, and uses an exact reversible LCS oracle to certify suffix distances. It retains a bounded reverse-frontier fallback and packed forward history; backtracking preserves the original greedy deletion tie-break. Canonical ASCII JSON input can pass directly to native patch formatting, while other JSON spellings, Unicode and oversized inputs retain standard parsing and the exact JavaScript fallback. Every case has fresh memory; there are no heuristic anchors, precomputed answers or data caches between cases.

`main.ts` loads a CommonJS hot driver; `solve.js` keeps the required ES-module API. The shipped Wasm bytes are generated solely from the JavaScript instruction trees in `kernel.cjs`, `oracle.cjs` and `emit.cjs`. The verification command checks those bytes against a fresh build from the instruction trees. Running the entry requires no compiler or build step.

## Run

Node.js 22.18 or later; no installation or build step:

```sh
node main.ts
```

Reads `/input/cases.json` and writes `/output/answers.json`. Local runs may set `MAKEFUN_INPUT_DIR` and `MAKEFUN_OUTPUT_DIR` to existing directories. `solve.js` exports `run({ old, new })` for an individual case.

## Verification

`node tools/verify.mjs <kit-directory> --extended` checks the official practice answers, exhaustive short inputs, deterministic randomized cases, and twelve independently generated full-size cases against the kit's independent reference. The reference and practice inputs stay outside this repository and are used only during development.

The implementation passed 26,145 comparisons: 16,129 exhaustive binary-line pairs, 10,000 randomized inputs including unusual Unicode and line endings, the four practice cases, and twelve additional full-size generated cases. The resumed upgrade also passed 19,162 cases through both forced ASCII and normal dispatch, 100,000 suffix-LCS queries against independent dynamic programming, and 834 adversarial wire checks with six repeated entrypoint executions. These cover deliberate hash collisions, Unicode fallback, the 65,534-line boundary, terminal markers, escaped JSON keys, invalid input and the dense-symbol oracle fallback. Suite counts overlap. The previous 6,016 stress checks and 3,969 forced certificate comparisons are retained as historical evidence.

The practice answer file is 1,983,945 bytes; its SHA-256 is `2009ac33d9bac5da22f5d97d0e39318ccd8efba1b2f37b4b6c18fa73f8120bb6`. All measured executions in isolated Node 22.23.4 containers produced this same hash. The entrypoint reads no reference file.

`node tools/benchmark.mjs <kit-directory> 9` runs a local CPU comparison in fresh Node 22.23.4 containers, each restricted to one CPU, 1024 MiB and no network. It verifies every output hash, subtracts the median empty-TypeScript control, and trims the two fastest and two slowest of nine runs. The measurement preload is used only by this development command. The final competition uses a different machine and unseen cases.

The latest nine-round local CPU comparison measured **167,329 us versus the baseline's 2,262,231 us**, or **13.52x faster**. The last validated U2 checkpoint measured **221,711 us** in the same experiment, so the retained candidate used 24.5% less CPU; both one-sided 95% paired confidence bounds were positive. The uncommitted U3 snapshot from the start of this continuation measured 143,432 us, faster than the retained candidate, but failed a newly added validation test. The requested **under-10-ms end-to-end target has not been reached**. Full methodology, raw readings and this trade-off are in [BENCHMARK.md](BENCHMARK.md).

The latest kit Docker check passed all four cases and reproduced its L1 result byte for byte after two executions. The local harness runs Node 24.15.0 while the kit names server harness Node 26.13.1; the timed entry processes use Node 22.23.4 containers. This local grade omitted the transcript bundle, so it supplies correctness evidence rather than an authorship assessment. Local verification is not a server submission or a guarantee of a prize.

Design reference: [fast-myers-diff](https://github.com/gliese1337/fast-myers-diff) documents contiguous buffers and allocation reduction. No implementation code was imported. Its divide-and-conquer path selection was not substituted for the house's exact greedy rule.

MIT licensed. Built with an AI agent for the linked make.fun bounty.
