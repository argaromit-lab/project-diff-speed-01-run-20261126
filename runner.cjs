const { readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { setFlagsFromString } = require('node:v8');

setFlagsFromString('--no-incremental-marking --no-liftoff --no-wasm-tier-up --no-opt --no-maglev');
const { runEncoded } = require('./runtime.cjs');
const wire = require('./wire.cjs');
const inputDirectory = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outputDirectory = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const bytes = readFileSync(join(inputDirectory, 'cases.json'));
const fast = wire.parse(bytes,true);
let serialized;
if(fast){
  const parts=[Buffer.from('[')],quote=Buffer.from('"'),comma=Buffer.from(',');let complete=true;
   for(let i=0;i<fast.length;i++){const item=fast[i],answer=runEncoded(item.old.bytes,item.new.bytes);if(answer===undefined){complete=false;break;}if(i)parts.push(comma);parts.push(quote,answer,quote);}
  if(complete){parts.push(Buffer.from(']'));serialized=Buffer.concat(parts);}
}
if(serialized===undefined){
  const cases=JSON.parse(bytes.toString('utf8'));
  const { run } = require('./engine.cjs');
  serialized=JSON.stringify(cases.map(item=>run(item.input)));
}
writeFileSync(join(outputDirectory,'answers.json'),serialized);
