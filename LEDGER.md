# Requirements and evidence

Competition: `diff-speed-01-run-20261126`.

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
