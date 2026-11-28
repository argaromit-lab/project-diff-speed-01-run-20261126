# Furthest Line Diff

[![make.fun](https://make.fun/badge/diff-speed-01-run-20261126.svg)](https://make.fun/bounty/diff-speed-01-run-20261126)
[![Rank](https://make.fun/badge/diff-speed-01-run-20261126/argaromit-lab/project-diff-speed-01-run-20261126/rank.svg)](https://make.fun/bounty/diff-speed-01-run-20261126)
[![Reward](https://make.fun/badge/diff-speed-01-run-20261126/argaromit-lab/project-diff-speed-01-run-20261126/reward.svg)](https://make.fun/bounty/diff-speed-01-run-20261126)

An original, dependency-free JavaScript implementation for **Diff two texts faster, 27 November 2026** on make.fun. It preserves the makefun-diff 1.0.0 greedy Myers path, deletion tie-break, exact line endings, and patch context rules.

The search compares case-local integer line IDs instead of allocating a linked edit history for every search state. An authored WebAssembly kernel interns ASCII lines with exact collision checks, projects necessarily edited lines away, computes reverse suffix certificates, and stores only the active forward history in a packed trace. Backtracking preserves the original greedy deletion tie-break. Non-ASCII and oversized inputs retain the exact JavaScript fallback. There are no heuristic anchors, precomputed answers, or data caches between cases; each case has fresh memory.

## Run

Node.js 22.18 or later; no installation or build step:

```sh
node main.ts
```

Reads `/input/cases.json` and writes `/output/answers.json`. Local runs may set `MAKEFUN_INPUT_DIR` and `MAKEFUN_OUTPUT_DIR` to existing directories. `solve.js` exports `run({ old, new })` for an individual case.

## Verification

`node tools/verify.mjs <kit-directory> --extended` checks the official practice answers, exhaustive short inputs, deterministic randomized cases, and twelve independently generated full-size cases against the kit's independent reference. The reference and practice inputs stay outside this repository and are used only during development.

The implementation passed 26,145 comparisons: 16,129 exhaustive binary-line pairs, 10,000 randomized inputs including unusual Unicode and line endings, the four practice cases, and twelve additional full-size generated cases. Additional development suites passed 19,162 cases against both the forced ASCII path and normal dispatch, plus 6,016 stress checks and 3,969 forced certificate comparisons. These cover deliberate hash collisions, compact-trace memory growth, Unicode fallback and the 65,534-line boundary. The latest official Docker check returned `passed=1`, `cases_passed=4`, and `l1.reproduced=true`.

The practice answer file is 1,983,945 bytes; its SHA-256 is `2009ac33d9bac5da22f5d97d0e39318ccd8efba1b2f37b4b6c18fa73f8120bb6`. All measured executions in isolated Node 22.23.4 containers produced this same hash. The entrypoint reads no reference file.

`node tools/benchmark.mjs <kit-directory> 9` runs a local CPU comparison in fresh Node 22.23.4 containers, each restricted to one CPU, 1024 MiB and no network. It verifies every output hash, subtracts the median do-nothing control, and trims the two fastest and two slowest of nine runs. The optional measurement preload is used only by this development command. The final competition uses a different machine and unseen cases.

The latest local CPU comparison measured **246,069 us versus the baseline's 1,826,197 us**, or **7.42x faster**. A separate nine-pair comparison with this task's starting working tree measured **262,161 us versus 330,559 us**, a 20.7% reduction. Both one-sided 95% paired confidence bounds on the improvement were positive. The requested **under-10-ms end-to-end target has not been reached** on this host. Full methodology, individual CPU readings and limitations are in [BENCHMARK.md](BENCHMARK.md).

The latest kit Docker check passed all four cases and reproduced its L1 result. The local harness runs Node 24.15.0 while the kit names server harness Node 26.13.1; the timed entry processes use Node 22.23.4 containers. Local verification is not a server submission or a guarantee of a prize.

Design reference: [fast-myers-diff](https://github.com/gliese1337/fast-myers-diff) documents contiguous buffers and allocation reduction. No implementation code was imported. Its divide-and-conquer path selection was not substituted for the house's exact greedy rule.

MIT licensed. Built with an AI agent for the linked make.fun bounty.
