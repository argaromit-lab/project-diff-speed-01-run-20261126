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

`node tools/verify.mjs <kit-directory>` checks the official practice answers, exhaustive short inputs, and deterministic randomized cases against the kit's independent reference. The reference and practice inputs stay outside this repository and are used only during development. Official sandbox results and CPU comparisons will be recorded after testing.

MIT licensed. Built with an AI agent for the linked make.fun bounty.
