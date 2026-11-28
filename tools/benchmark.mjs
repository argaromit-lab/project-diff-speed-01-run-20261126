import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

const repository = resolve(fileURLToPath(new URL('..', import.meta.url)));
const kit = resolve(process.argv[2] ?? 'G:/kits/diff-speed-01-run-20261126-kit');
const rounds = Number(process.argv[3] ?? 9);
assert.equal(rounds, 9, 'Use nine paired timed rounds after one warm-up');
const expectedHash = createHash('sha256').update(readFileSync(join(repository, '.makefun-kit/answers.json'))).digest('hex');
const results = { candidate: [], baseline: [], control: [] };
function trial(kind) {
  const bot = kind === 'baseline' ? join(kit, 'baselines/makefun-diff') : repository;
  const args = ['run', '--rm', '--network', 'none', '--cpus', '1', '--memory', '1024m',
    '--pids-limit', '64', '--read-only', '--mount', `type=bind,source=${bot},target=/bot,readonly`,
    '--mount', `type=bind,source=${repository},target=/probe,readonly`,
    '--mount', `type=bind,source=${join(kit, 'practice/input')},target=/input,readonly`,
    '--tmpfs', '/output:rw,mode=1777', 'node:22.23.4', 'node', '--import', '/probe/tools/measure.mjs'];
  if (kind === 'control') args.push('--input-type=module', '-e', '');
  else args.push('/bot/main.ts');
  const child = spawnSync('docker', args, { encoding: 'utf8', timeout: 30000 });
  if (child.error || child.status !== 0) throw new Error(`${kind}: ${child.error ?? child.stderr}`);
  const record = child.stderr.split(/\r?\n/).find(line => line.startsWith('MEASURE '));
  assert.ok(record, `Missing CPU measurement: ${child.stderr}`);
  const measurement = JSON.parse(record.slice(8));
  if (kind !== 'control') assert.equal(measurement.sha256, expectedHash, `${kind} output changed`);
  return measurement;
}

for (const kind of ['control', 'candidate', 'baseline']) trial(kind);
for (let round = 0; round < rounds; round++) {
  for (const kind of round % 2 ? ['baseline', 'control', 'candidate'] : ['candidate', 'control', 'baseline']) {
    results[kind].push(trial(kind));
  }
  console.error(`Completed paired round ${round + 1}/${rounds}`);
}
const median = values => [...values].sort((a, b) => a - b)[values.length >> 1];
const controlUs = median(results.control.map(r => r.cpuUs));
const net = kind => results[kind].map(r => Math.max(0, r.cpuUs - controlUs));
const trimmedMean = values => [...values].sort((a, b) => a - b).slice(2, -2).reduce((a, b) => a + b, 0) / (values.length - 4);
const candidate = net('candidate');
const baseline = net('baseline');
const gaps = candidate.map((cpu, i) => baseline[i] - cpu);
const meanGap = gaps.reduce((a, b) => a + b, 0) / rounds;
const variance = gaps.reduce((sum, x) => sum + (x - meanGap) ** 2, 0) / (rounds - 1);
const lower95 = meanGap - 1.859548 * Math.sqrt(variance / rounds);
const report = { environment: 'Local Docker, Node 22.23.4, one CPU, no network, 1024 MiB',
  method: 'Fresh process/container per run; one warm-up, nine timed pairs; null-control median subtracted; trim two at each end',
  confidenceMethod: 'Paired Student t, one-sided 95%, 8 degrees of freedom',
  rounds, controlMedianCpuUs: controlUs, candidateCpuUs: Math.round(trimmedMean(candidate)),
  baselineCpuUs: Math.round(trimmedMean(baseline)), speedup: trimmedMean(baseline) / trimmedMean(candidate),
  pairedMeanGapLower95CpuUs: Math.round(lower95), localBaselineBeatenAt95: lower95 > 0,
  peakCandidateRssKiB: Math.max(...results.candidate.map(r => r.maxRssKiB)),
  answerSha256: expectedHash, samples: results,
  limitation: 'Local comparison only; official final ranking uses a different machine and an unseen instance.' };
mkdirSync(join(repository, '.makefun-kit'), { recursive: true });
writeFileSync(join(repository, '.makefun-kit/benchmark.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ ...report, samples: undefined }, null, 2));
