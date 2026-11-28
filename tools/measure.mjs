// Development-only preload, never imported by the entrypoint. Capture CPU
// before verification work so hashing the answer does not alter its timing.
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const start = performance.now();
process.once('exit', () => {
  const usage = process.resourceUsage();
  const wallMs = performance.now() - start;
  const answer = '/output/answers.json';
  const hash = existsSync(answer) ? createHash('sha256').update(readFileSync(answer)).digest('hex') : null;
  console.error('MEASURE ' + JSON.stringify({ cpuUs: usage.userCPUTime + usage.systemCPUTime,
    wallMs, maxRssKiB: usage.maxRSS, sha256: hash }));
});
