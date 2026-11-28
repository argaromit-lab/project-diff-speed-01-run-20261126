# Local verification report

Measured on 29 November 2026 (local time) using the public practice input, not the unknown final input.

## Correctness

- 26,145 exact comparisons against the kit's independent makefun-diff reference passed.
- These include 16,129 exhaustive short binary-line pairs, 10,000 deterministic random inputs, four official practice cases, and twelve full-size cases from three independent generator seeds.
- Official `grade-local --driver docker` completed with `passed=1`, `cases_passed=4`, `cases_total=4` and `l1.reproduced=true` on a repeat after the first cold trial timed out.
- Official `grade-local --driver process` also completed with 4/4 cases and L1 reproduction.
- Every candidate and baseline execution in the CPU comparison produced identical output bytes, SHA-256 `2009ac33d9bac5da22f5d97d0e39318ccd8efba1b2f37b4b6c18fa73f8120bb6`.

## CPU comparison

Fresh Node 22.23.4 container for every execution, one CPU, 1024 MiB, no network, read-only source and input, writable temporary output. Each side had one untimed warm-up followed by nine timed executions. The execution order alternated. A do-nothing Node control used the same measurement preload. The median control cost was subtracted from each reading, then the two highest and two lowest readings were discarded.

| Measurement | Candidate | makefun-diff 1.0.0 |
| --- | ---: | ---: |
| Net trimmed mean CPU | 775,126 µs | 2,608,977 µs |
| Relative speed | 3.366× | 1× |
| Highest candidate resident memory | 156,260 KiB | — |

The one-sided 95% paired Student t lower confidence bound on the mean CPU improvement is **1,709,608 µs**, above zero (nine pairs, eight degrees of freedom). This is local evidence of beating the baseline. It does not establish a final rank or a reward, which depend on the server's machine, other entrants and the unseen drawn set.

Raw CPU readings before subtracting the 103,800 µs median control:

| Round | Candidate µs | Baseline µs | Control µs |
| --- | ---: | ---: | ---: |
| 1 | 935366 | 2520348 | 103656 |
| 2 | 807171 | 2917608 | 106916 |
| 3 | 741801 | 2357681 | 98851 |
| 4 | 917804 | 2825499 | 84971 |
| 5 | 892796 | 2666005 | 103800 |
| 6 | 900079 | 2964730 | 105160 |
| 7 | 860985 | 2489164 | 108826 |
| 8 | 822968 | 2634423 | 101800 |
| 9 | 1046313 | 3055035 | 120301 |

The development preload reads process CPU usage immediately before its output-verification hash. Its verification work is excluded from the reported reading; the competition uses its own sandbox clock instead. The entrypoint never imports this preload.

## Reproduce

```sh
node tools/verify.mjs <kit-directory> --extended
node tools/benchmark.mjs <kit-directory> 9
```

Before benchmarking, run `main.ts` once with `MAKEFUN_INPUT_DIR` pointing to the kit's `practice/input` and `MAKEFUN_OUTPUT_DIR` pointing to the repository's `.makefun-kit` directory. The benchmark reads that development output's hash solely to check the timed executions. The submitted program computes every answer from its case input.

Raw development logs are under ignored `.makefun-kit/`. No practice input, precomputed answer or kit implementation is shipped in the entry.
