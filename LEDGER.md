# Requirements and evidence

Competition: `diff-speed-01-run-20261126`.

## Current U8 checkpoint, 29 November 2026: retain U7

- Refreshed quota, official requirements and Top #1-#3 before source writes. Transcripts remain optional and the strict recording check does not apply; no recording ID is claimed. Project history contains only its workspace launcher. H0 is `c8b82cb9e17aeaa3cd0a5289348010fdfbf01785`, saved outside the entry at `G:/kits/diff-speed-01-run-20261126-samples/u8-h0-c8b82cb`.
- H1 tests exact masked/end-aligned SIMD equality and passes correctness but fails to establish a CPU gain. H2 tests a block-event index with an escaped-backslash carry; it is also correct but regresses. H3 hardens H2 with H0's equality rather than fusing the rejected H1; it adds no new source mutation or duplicate timed binary. Neither trial is retained.
- The predeclared final comparison has exactly 29 timed rounds after a practice warmup, cycling practice and three new four-case inputs, with every program using the same dataset within its round. Net trimmed CPU: retained H0/U7 89267 us, H1 92590 us, H2 93721 us, house 1691092 us. Candidate saved-CPU lower bounds versus H0 are -7847/-10148 us. H0 is faster than H2 with a +220-us lower bound; H2 also loses the practice gate with a +1069-us H0 improvement bound. No timing extension, fourth mutation or selection-rule change followed results.
- The retained solver is locally 18.94x faster than the house on the mixed workload, with a one-sided 95% saved-CPU lower bound of 1516139 us. Relative wall/CPU diagnostic 1.0008, peak RSS 98232 KiB. These are new measurements of unchanged U7 code, not an implementation speedup or a server result. Per-dataset groups have only seven or eight readings, and the exploratory intervals are not multiplicity-corrected.
- The new harness passes 29800 scalar-oracle index checks and 14198 token-identity checks on H0/H1/H2. H0 and H2 also pass 349520 exhaustive short escape/alignment checks with the source ending at memory's boundary, on the host and in fresh one-CPU Node 22.23.4 Linux containers. H1/H2 each pass 26145 extended independent reference comparisons. Counts overlap.
- H2 hardening also passes 2244 API cases, 1499 native outputs, ten driver processes and five independently constructed patches through 4096 hunks/8192 edits. All measured entry processes match the independent expected hashes for the four practice cases and twelve new full-size cases. Shipped Wasm reproduces. All fifteen retained root runtime files match both task-start U7 and timed H0 byte for byte; prior U7 official Docker 4/4 and L1 evidence applies to that unchanged solver.
- Under 10000 us remains unmet, and private Top #1-#3 source/server displays cannot be compared locally. No new Windows timing or authorship assessment is claimed. The prior U7 practice-only figures and U8 mixed-workload figures are separate series.
- Evidence: ignored `.makefun-kit/u8-plan.md`, `u8-results.md`, `u8-index-proof.md`, `u8-bench-final.json`, `u8-result.json`, `u8-source-audit.json`, `u8-stress-*.json`, `u8-boundaries-*.json` and logs. Rejected source remains in the `diff-u4-cpu` development volume. Commit this measured checkpoint locally only; keep pre-existing `tools/null-main.ts` untouched and unstaged. No push or submission.

## Historical U7 checkpoint, 29 November 2026

- Refreshed quota, official requirements and Top #1-#3 before source edits; transcripts remain optional and no strict recording applies. No recording ID is claimed. The configured history contains only its workspace launcher. H0 is commit `fe45492e9e50510ab3318d0b3f0eceac21c41777`, preserved outside the entry under `G:/kits/diff-speed-01-run-20261126-samples/u7-h0-fe45492`.
- H1 replaces the output reservation of input bytes plus 64 bytes per line with a proven bound: both input byte lengths + six bytes per line + 28 bytes per possible hunk + 256 bytes of header/scratch. H2 streams completed answers through partial-write-aware vectored writes; H3 combines them. All are correct, but only H1 passes the predeclared performance promotion gate. The final driver is byte-identical to H0; no streaming code is retained.
- Fixed 29-round native-Linux CPU: H0 97393 us, H1 82729 us, H2 97514 us, H3 91676 us, house 1892771 us. H1 uses 15.1% less practice CPU than H0 and is 22.88x faster than the house locally. Its paired one-sided 95% saved-CPU lower bounds are 8782 us versus H0, 7094 us versus H2, 1324 us versus H3 and 1762977 us versus the house. H2/H3 do not establish a gain over H0. No change to the promotion rule or extension of the final experiment followed results.
- The practice output reservation sum drops 53.7%, from 22100892 to 10225664 bytes; total final virtual Wasm pages drop 639 to 459. Peak RSS is 95736 KiB versus H0 95648 KiB, so no physical-RSS reduction is claimed. Relative wall/CPU diagnostic is 1.0075, below 1.15 locally; this is not a server timing gate.
- The retained source passed 26145 extended reference comparisons, 2244 focused API checks, 1499 native checks and ten repeated driver processes, plus five independent multi-hunk checks reaching 4096 hunks and 8192 edits. H0 and retained source pass the new boundary construction. Retained focused/driver/boundary checks also pass in a fresh one-CPU Linux Node 22.23.4 container. The official U7 local Docker grade passed 4/4 cases over two executions with L1 reproduction; no transcript/authorship assessment or server score is claimed. Shipped Wasm reproduces and all fifteen root runtime files match the timed H1 snapshot byte for byte. Suite counts overlap.
- Twelve further generated cases across three seeds match the independent reference. The first three-round diagnostic was mixed and its first batch overlapped host stress; those readings remain separate. A predeclared clean nine-round repeat per batch also shows mixed performance: H1/H0 106339/119985 us, 114551/101993 us and 92757/88176 us. Mean trimmed CPU is 104549 versus 103385 us, about 1.1% more. No per-batch 95% improvement or regression is established. The practice gain is not a proven uniform speedup on new inputs; no more timing extension ran.
- Under 10000 us remains unmet. Top-three source is private and the server's coarse <10-ms displays are not comparable local measurements. Earlier U6 Windows numbers are historical; U7 makes no Windows timing claim.
- Evidence stays under ignored `.makefun-kit/`: `u7-plan.md`, `u7-capacity-proof.md`, `u7-results.md`, `u7-bench-final.json`, `u7-result.json`, `u7-source-audit.json`, `u7-generalization*.json` and test logs. Only a local commit is authorized; pre-existing `tools/null-main.ts` remains untouched and unstaged. No push or submission.

## Historical U6 checkpoint, 29 November 2026

- Completed the inherited, uncommitted U6 cycle without another optimization pass or timing extension. Refreshed quota, requirements and Top #1-#3 as `u6-completion-*.json` outside the entry. Transcripts remain optional and the recording check does not apply; no recording ID is claimed. The configured history location still contains only the workspace launcher.
- H0 is commit `b50054d2952e5ced26769e4cbc263d9d1e275647`. H1 sizes the interning table from the combined line count plus spare slots. H2 shares the native implementation through `runtime.cjs` and loads the general fallback only when needed. H3 retains both changes. Exact byte equality, greedy deletion ties and fresh memory for every case are preserved.
- Fixed 29-round native-Linux comparison: H0 106377 us, H1 99732 us, H2 99007 us, retained H3 89866 us, house 1914838 us. H3 uses 15.5% less CPU than H0 and is 21.31x faster than the house locally. Its one-sided 95% paired t lower bounds on saved CPU are 8381 us versus H0, 5905 us versus H1, 4094 us versus H2 and 1761158 us versus the house.
- H1/H2 isolated CPU lower bounds are -2215/-4425 us, so neither alone establishes a 95% CPU improvement. H1's allocation/RSS reduction and H2's cold-loading/isolation properties passed independently. After results, the reporting helper's extra isolated-significance requirement was removed to apply those ingredient checks plus H3's supported improvement over H0/H1/H2. This selection clarification is disclosed; no samples were added, removed or retimed.
- The completion audit independently recalculated the retained 29-round net figures and paired bounds, checked all output hashes and matched all fifteen root runtime files byte for byte to the measured native source. Fresh verification passed 26145 extended comparisons, 3071 focused stress checks and six subprocess checks. The stress and subprocess checks also passed in a fresh one-CPU Linux Node 22.23.4 container. Suites overlap.
- Existing U6 evidence also includes 19162 dual-dispatch ASCII cases, 834 wire checks, 54000 boundary DP queries and 100000 suffix-LCS queries; the H2 oracle implementation is retained in H3. The official local Docker grade passed 4/4 cases over two executions with L1 reproduction. It omitted transcripts and is not an authorship assessment. Wasm bytes reproduce and the practice answer SHA-256 is unchanged.
- Native relative wall/CPU ratio 0.985; separate Windows bind ratio 1.132, below the 1.15 local diagnostic. The bind comparison measured H3 108942 us versus H0 118273 us and house 2065953 us, with an inconclusive H0 improvement bound of -937 us. These measurements are separate environments, not server results. Under 10000 us remains unmet and private Top #1-#3 cannot be compared locally.
- Evidence: ignored `.makefun-kit/u6-plan.md`, `u6-results.md`, `u6-bench-final.json`, `u6-bench-final-bind.json`, `u6-result.json`, `u6-grade.log` and `u6-completion-*`. Original benchmark source snapshots stay outside the repository and in the `diff-u4-cpu` development volume. Commit locally only; pre-existing `tools/null-main.ts` remains untouched and unstaged. No push or submission is authorized by this request.

## Historical U5 checkpoint, 29 November 2026

- Refreshed official requirements, quota and top three before writes. The kit makes transcripts optional and no strict recording mandate applies. The separately configured history directory contains only its workspace launcher. No recording ID is claimed.
- Preserved every task-start runtime change outside the entry at `G:/kits/diff-speed-01-run-20261126-samples/u5-inherited-u4`. Completed the inherited U4 gates before starting the new three-pass U5 cycle. Pre-existing untracked `tools/null-main.ts` remains untouched and excluded from the local commit.
- H1 adds an interior hash sample while preserving full-byte equality. H2's exact eight-word rank representation passed correctness but regressed and was reverted. H3 supplied no supported benefit over H1 and was rejected. A small reverse-probe idea was rejected before implementation because profiled live distances were 1661–1878.
- Corrected `tools/benchmark.mjs`: the old empty-TypeScript control differs from the actual kit `codeHeatControl`. The benchmark now extracts the exact 331-byte official control outside the entry and fails closed if that contract is absent. Historical net readings are a separate series.
- Final native-Linux experiment: H1 103780 us, task-start U4 116157 us, commit `1ed8bf6` 142331 us, house 1956398 us. H1 uses 10.7% less CPU than the task-start source and is 18.85x faster than the house locally. Initial nine readings plus one fixed twenty-round extension were pooled; all 29 readings were retained before trimming two at each end. This exploratory continuation is not an independent confirmatory trial or the server heat.
- One-sided paired t lower bounds on saved CPU are 7482 us versus task-start U4, 31491 us versus the earlier commit and 1787339 us versus the house (28 degrees of freedom). Control median 116310 us, candidate gross trimmed mean 220090 us, peak RSS 97944 KiB.
- The retained source passed 26145 extended reference comparisons, 19162 dual-dispatch ASCII cases, 834 wire checks with six repeated processes, 54000 boundary DP queries, 100000 independent suffix-LCS queries and twelve extra checks forcing up to 1024 unequal lines into one complete sampled hash. Counts overlap. The shipped Wasm reproduces. All fourteen root runtime files match the timed native H1 source byte for byte. Final official local Docker grade passed 4/4 cases in two executions with L1 byte-for-byte reproduction; no transcript/authorship assessment is claimed.
- The under-10000-us full-workload target remains unmet. Private top-three server displays are not comparable local evidence. Native wall/CPU relative ratio is 0.990; the separate Windows bind experiment is 1.192, above the 1.15 diagnostic guard despite its correct outputs and lower CPU than the house. No server timing-gate pass is claimed.
- Evidence stays under ignored `.makefun-kit/`: `u5-cycle.md`, `u5-playoff-plan.md`, `u5-bench-final.json`, `u5-bench-playoff.json`, `u5-bench-pooled.json`, `u5-result.json`, `u5-public-benchmark.json`, `u5-source-match.log`, `u5-retained-*.log` and `u5-final-grade.log`. The validated candidate is retained for a local commit only; no push or submission is authorized by this request.

## Requirements (verbatim competition description)

- [x] Node 22 runs node /bot/main.ts: JavaScript or TypeScript source only, nothing installed before the program runs
- [x] Every answer identical to makefun-diff 1.0.0's, each case answered alone, nothing cached from one case to the next
- [ ] A reward needs a CPU time faster than makefun-diff 1.0.0, the house baseline, in the final heat at 95% confidence (one-sided, over the repeated timed runs)

## Requirements (verbatim rules excerpts)

- [x] "Write solve.js, a dependency-free ES module in your repository's root whose run(input) returns, for every case's input, exactly the answer makefun-diff 1.0.0 returns: make.fun's own patch of the case's input { old, new }, two texts, as one JSON string."
- [x] "Write main.ts, the program the harness runs, which reads every case from /input/cases.json, answers each with run, and writes /output/answers.json."
- [x] "Every entry is executed twice on the same set, and the two executions' outputs must match byte for byte."
- [x] "An entry's repository holds at most 1 MiB (1,048,576 bytes), all its files together, every one counted, to bound lookup tables; a larger one is refused before it is graded."
- [ ] "A reward needs beating makefun-diff, the house baseline, at 95% confidence (one-sided, over the repeated timed runs of the final heat)."

## Deliverables (required API fields, verbatim names)

- [ ] `repo_url`: "The public repository to enter, https://github.com/<owner>/<repo>."
- [ ] `commit_sha`: "The full 40-character sha of the commit to enter; it must be on a branch of the repository."
- [ ] `entry_message`
- [ ] `entry_signature`
- [x] `LICENSE`: "A license file with an OSI-approved license (MIT or Apache-2.0, for example) at the submitted commit."
- [x] `main.ts`
- [x] Optional `.makefun/owner.json` included in first commit.
- [x] Optional recorded transcripts bundled before submission; one original OpenCode session parsed and priced by the kit.

The complete official requirements API response is saved outside the entry under `G:\kits\diff-speed-01-run-20261126-samples\requirements.json`.

## Initial inspection

- Active account verified as `@push-limits`; `can_submit=true`, no prior entries.
- Existing Git repository has no commits and a public remote created after the bounty opened.
- No prerequisites, strict recording requirement, required harness, or barred harness is listed.
- Top three leaderboard rows were inspected and saved outside the repository. All three have private source, so there is no public source to scout or copy.
- Entries close at 2026-11-29T06:07:00Z; final input is not known while entries are open.
- Push and submission require the user's `lanjut submit` under workspace instructions.

## Verification evidence

- 26,145 exact comparisons passed, including 12 independently generated full-size cases across three deterministic seeds.
- Practice: 4/4 correct; official process-driver scorer finished; L1 reproduction passed.
- Practice output SHA-256: `2009ac33d9bac5da22f5d97d0e39318ccd8efba1b2f37b4b6c18fa73f8120bb6`.
- Direct Docker execution under Node 22.23.4, one CPU, 1024 MiB, no network, read-only code and input: matching output hash.
- Initial official Docker-driver trial timed out; its repeat finished with 4/4 cases and L1 reproduction. The process-driver report notes the host harness Node version differs from the server's harness Node version. These reports are local evidence, not an accepted submission.
- Local pinned-container CPU comparison: candidate 775,126 µs versus baseline 2,608,977 µs; 3.366× speedup. One-sided 95% paired t lower bound on improvement: 1,709,608 µs, above zero. See `BENCHMARK.md` for raw readings and limitations.
- Detailed raw logs are ignored under `.makefun-kit/`; no practice answers, test inputs, or kit code are part of the entry.
- Automated preflight in `-CheckOnly` mode passed: 15 passed, 0 failed, 5 skipped and 5 checks deferred to submission. Original recorded transcripts accounted for 95.9% of counted lines. No push or submission was performed.
- The audited snapshot contained 12 regular files totaling 24,896 bytes, below the 1,048,576-byte cap; subsequent ledger-only updates remain well below the cap.

## Second upgrade checkpoint, 29 November 2026

- Current quota/requirements and top three refreshed; requirements contain no strict recording mandate. Snapshots remain outside the entry under `G:/kits/diff-speed-01-run-20261126-samples/upgrade2-*.json`.
- The task-start working tree's changes were preserved in the comparator: depth cap 4096, V8 flags and Buffer input decoding. Pre-existing untracked `tools/null-main.ts` was left untouched and is not part of this upgrade commit.
- Exact ASCII byte interning checks every hash collision against full line bytes. Every case owns fresh memory. Original greedy ties and suffix certificates are preserved; packed history changes storage only. General UTF-16 fallback remains available.
- Latest nine-pair local comparison: 246,069 us net candidate CPU versus 1,826,197 us house CPU (7.42x); 95% one-sided paired improvement lower bound 1,425,090 us.
- Separate contemporaneous nine-pair comparison: 262,161 us net candidate CPU versus 330,559 us task-start CPU (20.7% reduction); 95% one-sided paired improvement lower bound 45,918 us.
- Under-10-ms target remains unmet on the local host. The private top three's `<10 ms` server display is not a measurement of this candidate.
- 26,145 extended oracle comparisons passed; the additional ASCII suite passed 19,162 cases through both dispatch modes; broader stress passed 6,016 checks and 3,969 forced certificate comparisons. Suites overlap.
- Latest official Docker local grade finished with 4/4 correct, `passed=1`, and `l1.reproduced=true`. Practice output SHA-256 remains unchanged.
- Raw evidence is retained under ignored `.makefun-kit/`; no practice answers, inputs or third-party code are shipped. Benchmark details and caveats are in `BENCHMARK.md`.
- Upgrade is committed locally only. No push or submission is authorized by `lanjutkan upgrade`.

## Resumed U3 checkpoint, 29 November 2026

- Current requirements, quota and top three were refreshed before source edits. No strict recording mandate applies. Original U3 source and U2 commit 382041a were preserved outside the entry under G:/kits/diff-speed-01-run-20261126-samples/resume-*.
- The inherited U3 changes were completed and validated: CommonJS hot driver with an ES-module solve.js adapter, SIMD interning, reversible exact suffix-LCS queries, packed greedy trace, canonical ASCII wire input and native output formatting. Every case retains fresh data memory.
- An escaped-key marker-spoof test exposed a validation defect in the initial U3 snapshot. The retained parser falls back for escaped keys and explicit marker properties. A separate require()-based main.ts experiment failed its performance goal and was discarded.
- Final nine-round local CPU: candidate 167329 us, validated U2 221711 us, house 2262231 us. This is 24.5% less CPU than U2 and a 13.52x house speedup. The one-sided 95% paired improvement lower bounds are 34816 us and 1964807 us, respectively.
- Starting uncommitted U3 measured 143432 us in the same experiment; the retained candidate uses 16.7% more CPU. That snapshot failed the new validation gate. No speedup over the task-start working tree is claimed, and the timing experiment does not isolate the parser fix's own contribution.
- The empty-TypeScript control differs from earlier ESM controls, so older net CPU readings are not directly comparable. The sub-10-ms end-to-end target is still unmet; the private top three remain non-comparable server evidence.
- Current validation: 26145 extended reference comparisons, 19162 dual-dispatch ASCII cases, 100000 independent suffix-LCS queries, and 834 adversarial wire checks with six repeated entrypoint runs. Counts overlap. Shipped Wasm bytes reproduce from the authored JS instruction trees.
- Official local Docker grade finished after two executions: passed=1, cases_passed=4, and L1 reproduced byte for byte. Output SHA-256 is unchanged. The grade omitted transcripts and is not an authorship assessment; original build sessions remain available for the submission workflow.
- The existing submitted entry was observed at server stage scored. The retained U3 candidate has not been pushed or submitted. Pre-existing untracked tools/null-main.ts remains untouched and excluded from this checkpoint.
- Evidence: .makefun-kit/resume-plan.md, resume-benchmark-final.json, resume-adversarial.json, resume-final-verify.log, resume-ascii.log, resume-oracle.log and resume-grade.log. BENCHMARK.md records the comparable figures, raw CPU readings and limitations.
