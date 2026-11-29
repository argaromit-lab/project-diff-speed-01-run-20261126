import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { deflateRawSync } from 'node:zlib';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const bytes = Buffer.from(require('../kernel.cjs').buildBytecode());
if (!WebAssembly.validate(bytes)) throw new Error('Authored Wasm module is invalid');
const compressed = deflateRawSync(bytes, { level: 9 });
const sha = createHash('sha256').update(bytes).digest('hex');
const output = [
  '// Cached encoding of this repository\'s auditable JavaScript assembler:',
  '// require(\'./kernel.cjs\').buildBytecode(). No input or answer data is stored.',
  `// Decoded SHA-256: ${sha}`,
  `module.exports = require('node:zlib').inflateRawSync(Buffer.from('${compressed.toString('base64')}', 'base64'));`,
  '',
].join('\n');
writeFileSync(join(root, 'bytecode.cjs'), output);
console.log(JSON.stringify({ bytes: bytes.length, sha256: sha, compressedBytes: compressed.length }));
