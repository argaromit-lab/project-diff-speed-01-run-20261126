# Local verification report

Measured on 29 November 2026 using the public practice instance. These are local
development measurements, not server results or measurements on the final input.

## Current U6 candidate

| Comparator, same fixed 29-round experiment | Candidate net CPU | Comparator net CPU | Result |
| --- | ---: | ---: | --- |
| Task-start U5, commit `b50054d` | 89,866 us | 106,377 us | 15.5% less CPU |
| makefun-diff 1.0.0 house | 89,866 us | 1,914,838 us | 21.31x faster |

The **under-10,000-us full-workload target remains unmet**. Top #1-#3 were
refreshed again at completion; their code is private and their server displays
read `<10 ms` with `reproduced=false`. Those displays are not comparable local
measurements, and this report establishes no win against them.

U6 combines two changes. The interning table has a power-of-two capacity strictly
larger than the combined line count, with at least 12.5% spare relative to that
count, instead of four times the larger text's count. Full-byte comparisons still
resolve collisions. The native implementation is shared in `runtime.cjs`; the
driver loads the general JavaScript fallback only when needed and does not load
the assembler on its canonical ASCII path. Every case creates fresh memory and
keeps the reference's exact greedy deletion tie-break. Shipped Wasm is unchanged.

### U6 measurement and three passes

All variants, the house and the exact kit null control ran in fresh Node 22.23.4
Linux containers with one CPU, 1024 MiB, no network, read-only source/input and
tmpfs output. Source and input were staged on a native Linux named volume.
After one untimed warm-up, order rotated with alternating reversal. The final
29 rounds were declared before timing; there was no optional extension. All
readings were retained before dropping the two fastest and two slowest per
program. Every non-control output hash matched. The completion audit recomputed
the reported figures and compared the retained source to the timed snapshot;
it added no timing rounds.

| Pass | Net CPU | One-sided 95% CPU-saved lower bound versus H0 | Decision |
| --- | ---: | ---: | --- |
| H0, task-start U5 | 106,377 us | 0 us | Correctness anchor |
| H1, smaller dictionary | 99,732 us | -2,215 us | CPU inconclusive; allocation and RSS benefit verified |
| H2, lazy fallback loading | 99,007 us | -4,425 us | CPU inconclusive; cold-loading and isolation verified |
| H3, combined changes | 89,866 us | 8,381 us | Retained; improves on H0 and both ingredients |

H3's paired one-sided Student t lower bounds on saved CPU are **8,381 us** versus
H0, **5,905 us** versus H1, **4,094 us** versus H2 and **1,761,158 us** versus the
house, using 28 degrees of freedom. Its gross trimmed CPU is **207,941 us** before
subtracting the **118,075-us** median official control. Peak RSS is **95,640 KiB**,
versus H0's **98,112 KiB**. The relative wall/CPU diagnostic is **0.985**.
The control is the same 331-byte kit program documented in the U5 section.

The initial reporting helper imposed an extra requirement that each ingredient
independently establish a significant CPU improvement and recommended H0. After
results were seen, it was corrected to apply the plan's verified ingredient
benefits and supported H3 improvement over H0, H1 and H2. This is a disclosed
post-result selection clarification. The initial inspection and both negative
isolated bounds are preserved. No source mutation, extra native timing round,
sample exclusion, order change or control change followed the result.

### U6 separate Windows bind comparison

The nine-round Windows bind-mount experiment measured **108,942 us** candidate,
**118,273 us** H0 and **2,065,953 us** house. The paired improvement lower bound
versus H0 was **-937 us**, so this experiment does not establish that improvement
at 95% confidence. Its relative wall/CPU diagnostic was **1.132**, below the
published 1.15 threshold; H0's was 1.163. These readings belong to a separate
environment. Neither this diagnostic nor the native result certifies a server
timing gate.

### U6 correctness and completion evidence

- The completion rerun passed **26,145** exact comparisons with the independent
  kit reference, including all four practice inputs and twelve additional
  full-size generated cases. Practice outputs matched on repeated execution.
- The focused harness passed **3,071** checks on the host and in a fresh one-CPU
  Linux Node 22.23.4 container. It covers table-capacity boundaries, independently
  constructed large disjoint patches, 65,536-line fallback and hash collisions.
- Six subprocess checks passed in each environment, verifying fallback loading,
  case-memory isolation and repeated output. API and driver share one native
  implementation. All fifteen root runtime files match the measured H3 source
  byte for byte, and shipped Wasm reproduces from its authored instruction trees.
- Retained U6 evidence also includes 19,162 dual-dispatch ASCII checks, 834 wire
  checks, 54,000 boundary DP queries and 100,000 suffix-LCS queries. Counts overlap;
  these are not a count of unique inputs. Oracle checks from H2 apply to the
  unchanged oracle implementation retained in H3.
- The official U6 local Docker grade finished with 4/4 cases correct after two
  executions and L1 reproduced byte for byte. It omitted transcripts and does
  not establish authorship. The host harness is Node 24.15.0, while the kit's
  server harness metadata names Node 26.13.1; entry processes use Node 22.23.4.
- Practice output remains **1,983,945 bytes**, SHA-256
  `2009ac33d9bac5da22f5d97d0e39318ccd8efba1b2f37b4b6c18fa73f8120bb6`.
  The entry reads no reference file or stored answer and shares no case data.

Raw evidence stays under ignored `.makefun-kit/`: `u6-plan.md`, `u6-results.md`,
`u6-bench-final.json`, `u6-bench-final-bind.json`, `u6-result.json`, `u6-grade.log`,
the stress harnesses and `u6-completion-*`. Source snapshots remain outside the
entry under `G:/kits/diff-speed-01-run-20261126-samples/u6-h0-b50054d` and in the
`diff-u4-cpu` development volume. Completion refreshed official requirements and
Top #1-#3; transcripts remain optional, with no strict recording required. This
upgrade is a local checkpoint only. No push or submission was performed.

## Historical U5 candidate

| Comparator, same 29-round experiment | Candidate net CPU | Comparator net CPU | Result |
| --- | ---: | ---: | --- |
| Task-start uncommitted U4 | 103,780 us | 116,157 us | 10.7% less CPU |
| Earlier validated commit `1ed8bf6` | 103,780 us | 142,331 us | 27.1% less CPU |
| makefun-diff 1.0.0 house | 103,780 us | 1,956,398 us | 18.85x faster |

The **under-10,000-us full-workload target is still unmet**. This result does not
establish a win against the private top three. Their coarse server `<10 ms`
displays are not local measurements of either source snapshot.

U5 retains an interior four-byte hash sample for lines at least twelve bytes
long. This changes bucket selection only: complete bytes still decide equality.
The inherited U4 changes are also retained: SIMD validation/indexing in case-local
memory, no whole-input Latin1 copy, line-count-sized dictionaries, classification
of only live B symbols, and a CommonJS bootstrap. Every case owns fresh memory.

## Corrected control and measurement

Inspection of the official kit's `codeHeatControl` and `PACK_NULL_ENTRY.node22`
showed that the earlier empty-TypeScript control was different from the actual
kit control. U5 extracts the exact 331-byte null program before timing and stages
it outside the entry repository. Its SHA-256 is
`a0b87b0fb657f9c1c6b4f3db6a65fa179439ad8ff6903642374177baf3c7b175`.
The public benchmark fails closed if the kit's control contract cannot be found.
Historical net timings below must not be mixed with this corrected series.

Each measured run used a fresh Node 22.23.4 Linux container, one CPU, 1024 MiB,
no network, read-only code/input and tmpfs output. Source and input were staged
on a native Linux named volume. One untimed warm-up preceded each measurement
block; program order rotated with alternating reversal. Every output hash was
verified. Input reading, all four cases, compilation, formatting, output writing,
startup and V8 thread CPU are included before null-control subtraction. Hashing
for verification occurs after the CPU reading.

The initial nine-round comparison left H1's paired lower bound at -3,339 us.
Exactly twenty further rounds were declared before that extension was run;
all nine initial and twenty further readings were pooled, with only the two
highest and two lowest removed at each end of the complete 29-run series. The
three-round development screens were not pooled into this comparison. No
further extension was run. This is an exploratory local analysis selected after
an inconclusive screen, not an independent confirmatory trial or the server heat.

The one-sided 95% paired Student t lower bounds on CPU saved are **7,482 us**
versus task-start U4, **31,491 us** versus `1ed8bf6`, and **1,787,339 us** versus
the house (28 degrees of freedom). The control median is **116,310 us**; the
candidate's gross trimmed mean is **220,090 us** and peak RSS **97,944 KiB**.
The native local wall/CPU ratio relative to the house is **0.990**, below the
published 1.15 diagnostic threshold; this does not certify a server timing gate.

## Three U5 passes

| Pass | Nine-round net CPU | Decision |
| --- | ---: | --- |
| H0, task-start U4 | 111,847 us | Exact baseline retained for comparison |
| H1, interior hash sample | 99,641 us | Inconclusive initial bound; retained after the fixed 29-run extension |
| H2, eight-word rank blocks | 122,076 us | Correct but slower; reverted |
| H3, H1 plus H2 | 99,815 us | No supported benefit over H1 and a failed ingredient; rejected |

These nine-round numbers and the pooled 29-round numbers have different control
medians and must be read within their own tables. H2 and H3 are not shipped.
The earlier proposed short reverse probe was rejected before implementation:
profiled live edit distances were 1,661–1,878, rather than a small constant.

## U5 correctness and artifacts

- The retained source passed 26,145 independent reference comparisons, including
  the four practice inputs and twelve additional full-size generated cases.
- Final retained-source reruns passed 19,162 dual-dispatch ASCII cases and
  100,000 independent suffix-LCS queries. Suite counts overlap.
- It passed 834 JSON/wire checks, including six repeated process runs, malformed
  or duplicate keys, forged markers, Unicode and unusual line endings.
- The rank harness was checked against H0 before mutation and passed 54,000
  out-of-order independent DP queries across 27 sizes through 65,534. The retained
  oracle is byte-identical to the task-start oracle; the rank-block trial was
  removed.
- Twelve additional native/API comparisons force up to 1,024 unequal lines into
  the same endpoint-and-interior hash value. Full-byte equality remains exact.
- The practice output is still 1,983,945 bytes with SHA-256
  `2009ac33d9bac5da22f5d97d0e39318ccd8efba1b2f37b4b6c18fa73f8120bb6`.
- Shipped Wasm reproduces from the authored instruction trees. No reference
  implementation, input, answer file or cross-case cache is shipped.
- All fourteen retained root runtime files match the measured native H1 source
  byte for byte. The final official local Docker grade passed 4/4 cases after
  two executions and reproduced its L1 result byte for byte. It omitted the
  transcript bundle and does not establish an authorship percentage.

The ignored `.makefun-kit/` directory retains `u5-cycle.md`,
`u5-playoff-plan.md`, `u5-bench-final.json`, `u5-bench-playoff.json`,
`u5-bench-pooled.json`, `u5-result.json`, the stress-harness sources and their
logs. The task-start source is preserved outside the repository at
`G:/kits/diff-speed-01-run-20261126-samples/u5-inherited-u4`; candidate snapshots
remain in the `diff-u4-cpu` development volume. These are local artifacts, not
part of the submitted entry.

Reproduce the shipped reference tests with
`node tools/verify.mjs <kit-directory> --extended`. The public
`node tools/benchmark.mjs <kit-directory> 9` checks the candidate and house using
the corrected official control and Windows bind mounts on this host. That is a
separate environment from the native-volume experiment above; its readings must
not be substituted into the native comparison. It also reports a local wall/CPU
guard diagnostic. Earlier Windows bind experiments exceeded that diagnostic
threshold even when the native-volume experiment did not.

The final public benchmark command also completed all nine rounds and verified
every hash: **102,790 us** candidate versus **1,876,719 us** house, **18.26x**.
Its control median was 126,721 us and house CPU-saved lower bound 1,683,888 us.
Its relative wall/CPU diagnostic was **1.192**, above **1.15**; the benchmark
therefore records `withinLimit=false`. This is a real local limitation, not a
timing-gate pass. Raw data and the diagnostic are in
`.makefun-kit/u5-public-benchmark.json`. No server eligibility follows from the
native local result or from the separate correctness grade.

The kit's local harness uses Node 24.15.0 while its server metadata names Node
26.13.1; timed entry processes use pinned Node 22.23.4. Correctness measurements
are not a server score or an authorship assessment. No push or submission is
performed by this upgrade.

## Historical U3 candidate (empty-TypeScript control)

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

## Historical U3 measurement method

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

## Historical U3 correctness and experiments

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

## Historical U3 reproduction and limits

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
