# Furthest Line Diff

[![make.fun](https://make.fun/badge/diff-speed-01-run-20261126.svg)](https://make.fun/bounty/diff-speed-01-run-20261126)
[![Rank](https://make.fun/badge/diff-speed-01-run-20261126/argaromit-lab/project-diff-speed-01-run-20261126/rank.svg)](https://make.fun/bounty/diff-speed-01-run-20261126)
[![Reward](https://make.fun/badge/diff-speed-01-run-20261126/argaromit-lab/project-diff-speed-01-run-20261126/reward.svg)](https://make.fun/bounty/diff-speed-01-run-20261126)

An original, dependency-free JavaScript implementation for **Diff two texts faster, 27 November 2026** on make.fun. It preserves the makefun-diff 1.0.0 greedy Myers path, deletion tie-break, exact line endings, and patch context rules.

The search compares case-local integer line IDs instead of allocating a linked edit history for every search state. An authored WebAssembly kernel indexes and validates ASCII lines with SIMD, interns them with an endpoint/interior sampled hash and full-byte collision checks, projects necessarily edited lines away, and uses an exact reversible LCS oracle to certify suffix distances. Dictionary capacity follows the actual line counts, and oracle classification visits only symbols present in the opposite text. It retains a bounded reverse-frontier fallback and packed forward history; backtracking preserves the original greedy deletion tie-break. Canonical ASCII JSON bodies remain byte spans without a whole-input string copy, and validation shares each case's indexing pass before native patch formatting. Other JSON spellings, Unicode and oversized inputs retain standard parsing and the exact JavaScript fallback. Every case has fresh memory; there are no heuristic anchors, precomputed answers or data caches between cases.

`main.ts` uses a CommonJS bootstrap and hot driver; `solve.js` keeps the required ES-module API. The shipped Wasm bytes are generated solely from the JavaScript instruction trees in `kernel.cjs`, `line-index.cjs`, `token.cjs`, `oracle.cjs` and `emit.cjs`, with helpers in `wasm.cjs`. `node tools/build-wasm.mjs` regenerates the cached encoding. The verification command checks those bytes against a fresh build from the instruction trees. Running the entry requires no compiler or build step.

## Run

Node.js 22.18 or later; no installation or build step:

```sh
node main.ts
```

Reads `/input/cases.json` and writes `/output/answers.json`. Local runs may set `MAKEFUN_INPUT_DIR` and `MAKEFUN_OUTPUT_DIR` to existing directories. `solve.js` exports `run({ old, new })` for an individual case.

## Verification

`node tools/verify.mjs <kit-directory> --extended` checks the official practice answers, exhaustive short inputs, deterministic randomized cases, and twelve independently generated full-size cases against the kit's independent reference. The reference and practice inputs stay outside this repository and are used only during development.

The implementation passed 26,145 comparisons: 16,129 exhaustive binary-line pairs, 10,000 randomized inputs including unusual Unicode and line endings, the four practice cases, and twelve additional full-size generated cases. The resumed upgrade also passed 19,162 cases through both forced ASCII and normal dispatch, 100,000 suffix-LCS queries against independent dynamic programming, and 834 adversarial wire checks with six repeated entrypoint executions. These cover deliberate hash collisions, Unicode fallback, the 65,534-line boundary, terminal markers, escaped JSON keys, invalid input and the dense-symbol oracle fallback. Suite counts overlap. The previous 6,016 stress checks and 3,969 forced certificate comparisons are retained as historical evidence.

U5 also passed 54,000 out-of-order rank-boundary queries through size 65,534 and twelve extra API/native comparisons with up to 1,024 unequal lines deliberately sharing the complete sampled hash. The rank-block experiment was discarded; the retained oracle matches the task-start source. The measured native candidate's fourteen root runtime files match the retained files byte for byte.

The practice answer file is 1,983,945 bytes; its SHA-256 is `2009ac33d9bac5da22f5d97d0e39318ccd8efba1b2f37b4b6c18fa73f8120bb6`. All measured executions in isolated Node 22.23.4 containers produced this same hash. The entrypoint reads no reference file.

`node tools/benchmark.mjs <kit-directory> 9` runs a local CPU comparison in fresh Node 22.23.4 containers, each restricted to one CPU, 1024 MiB and no network. It verifies every output hash, subtracts the median of the exact Node22 null control used by the kit's `codeHeatControl`, and trims the two fastest and two slowest of nine runs. The control is extracted before timing and staged outside the entry repository; a missing contract fails the benchmark. The measurement preload is used only by this development command. The final competition uses a different machine and unseen cases.

The retained U5 candidate measured **103,780 us versus the task-start U4's 116,157 us**, using 10.7% less CPU in the same 29-round native-Linux experiment. The house measured **1,956,398 us**, an **18.85x** speedup. The initial nine rounds were extended once by twenty rounds after an inconclusive screen; all 29 readings were retained. The exploratory one-sided 95% paired t lower bound on CPU saved over U4 is 7,482 us. Earlier empty-TypeScript-control net figures are a separate historical series. The requested **under-10-ms end-to-end target has not been reached**. Full methodology, readings and limitations are in [BENCHMARK.md](BENCHMARK.md).

The latest kit Docker check passed all four cases and reproduced its L1 result byte for byte after two executions. The local harness runs Node 24.15.0 while the kit names server harness Node 26.13.1; the timed entry processes use Node 22.23.4 containers. This local grade omitted the transcript bundle, so it supplies correctness evidence rather than an authorship assessment. Local verification is not a server submission or a guarantee of a prize.

The separate corrected-control Windows bind-mount benchmark measured 102,790 us versus 1,876,719 us house, but its relative wall/CPU diagnostic was 1.192, above the 1.15 threshold. The native-volume comparison's ratio was 0.990. The Windows result is not a timing-gate pass; native local evidence does not certify a server result.

Design reference: [fast-myers-diff](https://github.com/gliese1337/fast-myers-diff) documents contiguous buffers and allocation reduction. No implementation code was imported. Its divide-and-conquer path selection was not substituted for the house's exact greedy rule.

MIT licensed. Built with an AI agent for the linked make.fun bounty.
