import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { run } from '../solve.js';

const require = createRequire(import.meta.url);
const kernel = require('../kernel.cjs');
assert.deepEqual(Buffer.from(kernel.buildBytecode()), Buffer.from(require('../bytecode.cjs')),
  'Shipped Wasm must reproduce exactly from the authored instruction trees');

const kit = resolve(process.argv[2] ?? 'G:/kits/diff-speed-01-run-20261126-kit');
const { diffPatch } = await import(pathToFileURL(join(kit, 'baselines/makefun-diff/vendor/makefun-diff/index.js')));
let checked = 0;
function verify(input) {
  const actual = run(input);
  const expected = diffPatch(input);
  assert.equal(actual, expected, JSON.stringify(input));
  checked++;
}

const shortTexts = [''];
for (let length = 1; length <= 6; length++) {
  for (let bits = 0; bits < 2 ** length; bits++) {
    let text = '';
    for (let i = 0; i < length; i++) text += (bits >> i & 1) ? 'a\n' : 'b\n';
    shortTexts.push(text);
  }
}
for (const old of shortTexts) for (const neu of shortTexts) verify({ old, new: neu });

let seed = 0x723aa139;
function next() { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return seed >>> 0; }
const alphabet = ['', 'a', 'b', '  }', '\r', '\u2028', '\u2029', '\ud800', '\udfff', '\0', '😀', 'é'];
function randomText() {
  let value = '';
  const count = next() % 40;
  for (let i = 0; i < count; i++) value += alphabet[next() % alphabet.length] + (i + 1 < count || next() % 2 ? '\n' : '');
  return value;
}
for (let i = 0; i < 10000; i++) verify({ old: randomText(), new: randomText() });

const cases = JSON.parse(readFileSync(join(kit, 'practice/input/cases.json'), 'utf8'));
const answers = cases.map(c => {
  verify(c.input);
  return run(c.input);
});
const first = JSON.stringify(answers);
const second = JSON.stringify(cases.map(c => run(c.input)));
assert.equal(first, second, 'Practice output must be byte-identical on a second execution');
let generatedCases = 0;
if (process.argv.includes('--extended')) {
  const { streamFor } = await import(pathToFileURL(join(kit, 'program/generator/rng.ts')));
  const { generate } = await import(pathToFileURL(join(kit, 'program/generator/subject/diff-pairs.mjs')));
  for (let batch = 0; batch < 3; batch++) {
    const seed = createHash('sha256').update(`furthest-line-diff-independent-check-${batch}`).digest('hex');
    for (let index = 0; index < 4; index++) {
      verify(generate(streamFor(seed, 'case', index), index));
      generatedCases++;
    }
  }
}
console.log(JSON.stringify({ checked, practiceCases: cases.length, generatedCases, deterministic: true,
  sha256: createHash('sha256').update(first).digest('hex') }, null, 2));
