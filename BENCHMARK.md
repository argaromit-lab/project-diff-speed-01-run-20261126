# Local verification report

Measured on 29 November 2026 using the public practice instance. These are local
development measurements, not server results or measurements on the final input.

## Retained candidate

| Comparator, same nine-round experiment | Candidate net CPU | Comparator net CPU | Result |
| --- | ---: | ---: | --- |
| makefun-diff 1.0.0 house | 167,329 us | 2,262,231 us | 13.52x faster |
| Validated U2, commit `382041a` | 167,329 us | 221,711 us | 24.5% less CPU |
| Uncommitted U3 at continuation start | 167,329 us | 143,432 us | Candidate uses 16.7% more CPU |

The requested end-to-end target of less than 10,000 us **has not been reached**.
The starting U3 snapshot failed a new validation test: an escaped duplicate JSON
key could replace a required string with a forged internal marker object, and
the fast parser accepted it. The retained candidate sends escaped keys and
explicit marker properties through ordinary JSON parsing and input validation.
The measured regression against that snapshot is disclosed above; these timings
do not isolate the CPU contribution of that small parser change.

The house and U2 comparisons have positive one-sided 95% paired Student t lower
bounds on CPU saved: **1,964,807 us** and **34,816 us**, respectively, with eight
degrees of freedom. No improvement over the initial U3 snapshot is claimed.

## Measurement method

Each execution used a fresh Node 22.23.4 Linux Docker container: one CPU,
1024 MiB, no network, read-only source and input, and tmpfs output. One warm-up
preceded nine timed rounds. All five programs rotated their order each round,
with alternating reversal. Every non-control output hash was verified.

The empty TypeScript control's median CPU was **129,684 us**. The retained
candidate's gross trimmed mean was **297,013 us**; its net trimmed mean was
167,329 us. The two fastest and two slowest readings were removed. Peak resident
memory was **108,808 KiB**. Input reading, JSON processing, every case, formatting,
output writing, startup, and V8's thread CPU are included before control
subtraction. Verification hashing happens after the CPU reading.

The control is now an empty `.ts` file in a package with no declared module type,
matching the kit entrypoint format. Earlier reports used an empty ESM `-e`
program, so their net numbers are not directly comparable to this experiment.

| Round | Candidate gross us | U2 gross us | Starting U3 gross us | House gross us | Control us |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 322451 | 322822 | 263445 | 2280266 | 122739 |
| 2 | 289951 | 404285 | 270913 | 2428124 | 129684 |
| 3 | 313818 | 350728 | 261781 | 2836843 | 134889 |
| 4 | 331162 | 376816 | 307329 | 2405762 | 135150 |
| 5 | 294043 | 371022 | 292908 | 2366053 | 129822 |
| 6 | 287854 | 363423 | 267956 | 2556001 | 132257 |
| 7 | 271011 | 330337 | 306745 | 2334258 | 129475 |
| 8 | 299399 | 341467 | 270357 | 2425377 | 127610 |
| 9 | 264998 | 305852 | 250957 | 1963065 | 120519 |

## Correctness and experiments

- `tools/verify.mjs --extended`: 26,145 exact comparisons, including 16,129
  exhaustive binary-line pairs, 10,000 deterministic randomized Unicode and
  line-ending inputs, four practice cases, and twelve independently generated
  full-size cases. Repeated practice bytes matched. Verification also reproduces
  every shipped Wasm byte from the authored JavaScript instruction trees.
- ASCII stress: 19,162 cases checked through forced ASCII and ordinary dispatch,
  including 24 deliberate hash collisions and the 65,534-line limit.
- Independent dynamic programming: 100,000 out-of-order suffix-LCS queries exact.
- Additional wire harness: 834 checks, including escaped/duplicate keys, malformed
  JSON, invalid string fields, Unicode and lone surrogates, terminal markers,
  large line counts and more than 64 frequent symbols. Six repeated entrypoint
  runs matched; a forged-marker input was rejected.
- Official `grade-local --driver docker --worktree`: finished after two
  executions, 4/4 cases correct, `passed=1`, and L1 reproduced byte for byte.
- Every practice output was 1,983,945 bytes with SHA-256
  `2009ac33d9bac5da22f5d97d0e39318ccd8efba1b2f37b4b6c18fa73f8120bb6`.

Suite counts overlap and are not counts of unique inputs. The ASCII suite checks
two dispatch paths for each case. The local kit grade omitted transcripts and
therefore does not establish an authorship percentage or server build cost.

The retained U3 architecture combines a CommonJS hot driver, SIMD exact ASCII
interning, a reversible LCS suffix oracle, bounded reverse-frontier fallback,
packed greedy forward history, canonical ASCII JSON input and native formatting.
Its combined improvement over U2 is measured above; the experiment does not
establish an independent speedup for every component. A trial replacing the
minimal ESM main.ts bootstrap with require() failed to improve the comparison
and was discarded. The parser validation fix was retained as a correctness gate.

## Reproduce and limits

```sh
node tools/verify.mjs <kit-directory> --extended
node tools/benchmark.mjs <kit-directory> 9
```

Before benchmarking, run main.ts once with MAKEFUN_INPUT_DIR set to the kit's
practice/input and MAKEFUN_OUTPUT_DIR set to the existing .makefun-kit directory.
The benchmark uses that output's hash for verification only. The entrypoint
never reads a reference or saved answer. The public benchmark compares the
candidate and house; the extended local experiment additionally used the two
saved source snapshots outside the repository.

Raw reports, harnesses and source digests stay under ignored .makefun-kit/:
resume-benchmark-final.json, resume-benchmark.json (discarded-bootstrap trial),
resume-adversarial.json, resume-final-verify.log, resume-ascii.log,
resume-oracle.log and resume-grade.log. Earlier U2 reports remain there too.

The host harness runs Node 24.15.0, whereas the kit names server harness
Node 26.13.1. Timed entry processes use Node 22.23.4. The refreshed top three
entries have private source, show <10 ms at a 10,000-us server clock tick, and
report reproduced=false. These readings are not comparable local measurements;
nothing here establishes that this candidate beats them. No push or submission
was performed during this continuation.
