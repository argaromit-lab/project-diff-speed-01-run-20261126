# Furthest Line Diff

[![make.fun](https://make.fun/badge/diff-speed-01-run-20261126.svg)](https://make.fun/bounty/diff-speed-01-run-20261126)
[![Rank](https://make.fun/badge/diff-speed-01-run-20261126/argaromit-lab/project-diff-speed-01-run-20261126/rank.svg)](https://make.fun/bounty/diff-speed-01-run-20261126)
[![Reward](https://make.fun/badge/diff-speed-01-run-20261126/argaromit-lab/project-diff-speed-01-run-20261126/reward.svg)](https://make.fun/bounty/diff-speed-01-run-20261126)

An original, dependency-free JavaScript implementation for **Diff two texts faster, 27 November 2026** on make.fun. It preserves the makefun-diff 1.0.0 greedy Myers path, deletion tie-break, exact line endings, and patch context rules.

The search compares case-local integer line IDs and stores compact typed-array frontiers instead of allocating a linked edit history for every search state. Backtracking constructs only the winning edit script. There are no heuristics, precomputed answers, external runtime files, or caches between cases.

## Run

Node.js 22.18 or later; no installation or build step:

```sh
node main.ts
```

Reads `/input/cases.json` and writes `/output/answers.json`. Local runs may set `MAKEFUN_INPUT_DIR` and `MAKEFUN_OUTPUT_DIR` to existing directories. `solve.js` exports `run({ old, new })` for an individual case.

## Verification

`node tools/verify.mjs <kit-directory> --extended` checks the official practice answers, exhaustive short inputs, deterministic randomized cases, and twelve independently generated full-size cases against the kit's independent reference. The reference and practice inputs stay outside this repository and are used only during development.

The implementation passed 26,145 comparisons: 16,129 exhaustive binary-line pairs, 10,000 randomized inputs including unusual Unicode and line endings, the four practice cases, and twelve additional full-size generated cases. The official kit's process driver also returned `passed=1`, `cases_passed=4`, and `l1.reproduced=true`.

The practice answer file is 1,983,945 bytes; its SHA-256 is `2009ac33d9bac5da22f5d97d0e39318ccd8efba1b2f37b4b6c18fa73f8120bb6`. All measured executions in isolated Node 22.23.4 containers produced this same hash. The entrypoint reads no reference file.

`node tools/benchmark.mjs <kit-directory> 9` runs a local CPU comparison in fresh Node 22.23.4 containers, each restricted to one CPU, 1024 MiB and no network. It verifies every output hash, subtracts the median do-nothing control, and trims the two fastest and two slowest of nine runs. The optional measurement preload is used only by this development command. The final competition uses a different machine and unseen cases.

The local CPU comparison measured **775,126 µs versus the baseline's 2,608,977 µs**, or **3.366× faster**. The one-sided 95% paired confidence bound on the improvement was positive. Full methodology, individual CPU readings and limitations are in [BENCHMARK.md](BENCHMARK.md).

The kit's Docker driver initially timed out on this Windows host, then completed successfully on a repeat: all four cases passed and L1 reproduction succeeded. Its process driver also passed. Local verification is not a server submission or a guarantee of a prize.

MIT licensed. Built with an AI agent for the linked make.fun bounty.
