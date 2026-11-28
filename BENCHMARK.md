# Local verification report

Measured on 29 November 2026 using public practice input. These are local development measurements, not a server result or a measurement on the unknown final input.

## Result and target

| Nine paired rounds | Candidate net CPU | Comparator net CPU | Result |
| --- | ---: | ---: | --- |
| House baseline comparison | 246,069 us | 1,826,197 us | 7.42x faster |
| Task-start working tree comparison | 262,161 us | 330,559 us | 20.7% less CPU |

The candidate's requested end-to-end target of less than 10,000 us **has not been reached**. Do not present a kernel-only time, rounded server clock bucket, or control-subtracted startup alone as meeting that target.

The two rows are separate alternating-order experiments, so their candidate readings differ. The task-start comparator is commit `0469b5e` with the two pre-existing local changes preserved: reverse depth cap 4096 and the main entrypoint's flags/Buffer decoding. Its snapshot is retained outside the entry under `G:/kits/diff-speed-01-run-20261126-samples/u2-h0-0469b5e/`.

Both comparisons used fresh Node 22.23.4 Docker containers, one CPU, 1024 MiB, no network, read-only source and input, and temporary output. Each had one warm-up followed by nine timed rounds. A null-control median was subtracted, then the two smallest and two largest times were trimmed. Input reading, JSON decoding, case computation, patch formatting, JSON encoding, output writing and process CPU are included before that control subtraction. Output verification hashing occurs after the captured reading.

## Confidence and raw house comparison

The house comparison's null control median was 69,404 us. The candidate's gross trimmed mean was 315,473 us; the house's was 1,895,601 us. The one-sided 95% paired Student t lower bound on CPU saved was **1,425,090 us**, above zero (nine pairs, eight degrees of freedom). Peak candidate resident memory was 123,396 KiB.

| Round | Candidate gross us | House gross us | Control us |
| --- | ---: | ---: | ---: |
| 1 | 311769 | 1690151 | 69262 |
| 2 | 312632 | 1542680 | 63960 |
| 3 | 283820 | 1582206 | 65011 |
| 4 | 315854 | 1804023 | 71354 |
| 5 | 327512 | 2120962 | 84230 |
| 6 | 337980 | 2281848 | 73332 |
| 7 | 340632 | 2059358 | 67491 |
| 8 | 299112 | 1991456 | 69404 |
| 9 | 309600 | 1933017 | 81487 |

The task-start comparison's control median was 71,176 us. Its one-sided 95% lower bound on CPU saved was **45,918 us**, also above zero. Raw paired samples are in ignored `.makefun-kit/compare-U2-h0.json`.

## Correctness

- `tools/verify.mjs --extended`: 26,145 exact comparisons, including 16,129 exhaustive short binary-line pairs, 10,000 deterministic randomized Unicode/line-ending inputs, four practice cases and twelve full-size cases from independent seeds. Repeated practice bytes matched.
- `.makefun-kit/stress-ascii.mjs`: 19,162 cases checked against the independent reference through both forced ASCII and normal dispatch, including 24 deliberately colliding lines, trace-memory growth, bare/CRLF endings, non-ASCII fallback and the 65,534-line limit.
- `.makefun-kit/stress.mjs`: 6,016 checks, including twelve further independently generated full-size cases, plus 3,969 forced certificate comparisons.
- Official `grade-local --driver docker --worktree`: finished, 4/4 cases correct, `passed=1`, `l1.reproduced=true`.
- All measured candidate, comparator and house output hashes matched `2009ac33d9bac5da22f5d97d0e39318ccd8efba1b2f37b4b6c18fa73f8120bb6` (1,983,945 practice output bytes).

Test counts overlap between suites; they are not counts of unique inputs. The ASCII suite's two dispatch paths are separate exact comparisons for each of its inputs.

## Experiments

The initial three-run observation was 425,480 us gross CPU. Moving the unrestricted forward recurrence into a triangular u16 Wasm trace regressed to 634,135 us; moving certified forward work without addressing preprocessing and trace allocation also regressed in its initial sample. Neither raw candidate was promoted.

The retained candidate combines exact ASCII byte interning, collision verification, native live-line projection, a bounded reverse search, packed active-row history and a minimal TypeScript bootstrap. Packed history avoids faulting pages for unreachable triangular trace entries. Reverse depth allocation grows from a small initial cap instead of eagerly allocating the maximum. The final nine-pair task-start comparison establishes the retained candidate's improvement under contemporaneous conditions.

An illustrative early I/O probe read the 8,534,733-byte input in 55,069 us, reached 69,501 us after parsing, and 87,849 us including a comparable write. These readings illustrate costs on that host at that time; they are not a universal lower bound and do not prove that every possible implementation needs that time.

## Reproduce and limits

```sh
node tools/verify.mjs <kit-directory> --extended
node tools/benchmark.mjs <kit-directory> 9
```

Before the benchmark, run `main.ts` once with `MAKEFUN_INPUT_DIR` pointing to the kit's `practice/input` and `MAKEFUN_OUTPUT_DIR` pointing to `.makefun-kit`. The benchmark uses that output's hash only to verify measured executions. No input or expected answer is imported by the entrypoint.

Development reports and harnesses are ignored under `.makefun-kit/`: `benchmark.json`, `compare-U2-h0.json`, `verify-U2-extended.json`, `stress-ascii-U2.json`, `stress-U2-H3-packed.json` and `grade-U2.log`. The local harness version differs from the kit's server harness version (Node 24.15.0 versus 26.13.1); the timed programs themselves run in Node 22.23.4.

The refreshed top three leaderboard entries have private source, display `< 10 ms` at a 10,000-us clock tick and report `reproduced=false`. Their coarse server readings are not directly comparable to this host's measurements. Nothing here establishes that this entry beats them. No push or submission was performed in this upgrade.
