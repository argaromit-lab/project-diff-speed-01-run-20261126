const { readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
require('node:v8').setFlagsFromString('--no-incremental-marking');
const { run } = require('./solve.js');
const inputDirectory = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outputDirectory = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const cases = JSON.parse(readFileSync(join(inputDirectory, 'cases.json'), 'utf8'));
const answers = cases.map(item => run(item.input));
writeFileSync(join(outputDirectory, 'answers.json'), JSON.stringify(answers));
