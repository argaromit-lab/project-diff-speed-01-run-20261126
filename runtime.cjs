// Shared immutable native code; every call below creates fresh case memory.
// Assembler and general JavaScript fallback modules are loaded only by their
// callers, so the canonical ASCII driver needs neither at cold start.
const { Buffer } = require('node:buffer');
const compiled = new WebAssembly.Module(require('./bytecode.cjs'));

function prepareOracle(memory,instance,a,n,b,m,base,table,buckets) {
  const words=Math.ceil(m/32),summaryWords=Math.ceil(words/32);
  const config=base;
  const bits=config+96;
  const summary=bits+words*4;
  const tree=summary+summaryWords*4;
  const next=tree+(words+1)*4;
  const rows=next+m*4;
  const masks=rows+(n+1)*4;
  const events=masks+64*words*4;
  const ensure=bytes=>{if(bytes>memory.buffer.byteLength)memory.grow(Math.ceil((bytes-memory.buffer.byteLength)/65536));};
  ensure(events+65536);
  new Uint32Array(memory.buffer,config,16).set([bits,summary,tree,next,rows,events,0,n,m,words,table-8,buckets,masks,16*(n+m)+1024,0,n]);
  const length=instance.exports.oracleBuild(a,b,n,m,config,0);
  if(length<0)return undefined;
  const eventCount=new Uint32Array(memory.buffer,config+24,1)[0];
  return {config,distance:n+m-2*length,tracePointer:Math.ceil((events+eventCount*8+32)/4)*4,
    length,eventCount,query:(ar,br)=>instance.exports.oracleQuery(ar,br,config,0,0,0)};
}

function prepareOutput(memory,instance,info) {
  const {nAll,mAll,prefix,n,m,depth,traceMeta,textA,textB,offsetsA,offsetsB,aLength,bLength,runs}=info;
  const cap=depth>=0?depth+1:Math.max(1,runs.length);
  const config=memory.buffer.byteLength;
  const runPointer=config+80;
  const changes=runPointer+(cap*2+2)*8;
  const groups=changes+cap*16;
  const output=groups+cap*8;
  // A source line appears at most once. Its operation and terminal marker use
  // at most six extra bytes; each possible hunk needs at most 27 header bytes.
  // The remaining space covers the file header and decimal-formatting scratch.
  const capacity=aLength+bLength+(nAll+mAll)*6+cap*28+256;
  memory.grow(Math.ceil((output+capacity-memory.buffer.byteLength)/65536));
  new Uint32Array(memory.buffer,config,18).set([nAll,mAll,prefix,n,m,depth,traceMeta,textA,textB,offsetsA,offsetsB,runPointer,changes,groups,output,capacity,0,depth>=0?0:runs.length]);
  if(depth<0){const data=new Uint32Array(memory.buffer,runPointer,runs.length*2);for(let i=0;i<runs.length;i++)data.set(runs[runs.length-i-1],i*2);}
  const length=instance.exports.emitPatch(config,0,0,0,0,0);
  if(length>capacity)throw new Error('Patch output capacity exceeded');
  return Buffer.from(memory.buffer,output,length);
}

function traceRuns(buffer, pointer, depth, n, m) {
  const meta = new Uint32Array(buffer, pointer, (depth + 1) * 3);
  const trace = new Uint16Array(buffer);
  const reversed = [];
  let x = n;
  let y = m;
  for (let d = depth; d > 0; d--) {
    const k = x - y;
    const j = (k + d) / 2;
    const at = (d - 1) * 3;
    const row = meta[at] / 2;
    const lo = meta[at + 1];
    const hi = meta[at + 2];
    const left = j > lo && j <= hi + 1 ? trace[row + j - 1 - lo] - 1 : -1;
    const right = j >= lo && j <= hi ? trace[row + j - lo] - 1 : -1;
    const deletion = left >= 0 && left < n ? left + 1 : -1;
    const insertion = right >= 0 && right - k - 1 < m ? right : -1;
    const remove = deletion >= insertion;
    const before = remove ? deletion : insertion;
    if (x > before) reversed.push([0, x - before]);
    x = before;
    y = x - k;
    if (remove) { reversed.push([1, 1]); x--; }
    else { reversed.push([2, 1]); y--; }
  }
  if (trace[meta[0] / 2] > 1) reversed.push([0, trace[meta[0] / 2] - 1]);
  reversed.reverse();
  return reversed;
}

function asciiCase(a, b, escaped = false, nativeOutput = false) {
  const align = value => Math.ceil(value / 4) * 4;
  // A larger line count uses the existing unrestricted JavaScript fallback.
  const offsetCapacity=Math.min(65536,Math.max(a.length,b.length)+1);
  const offsetsA=32,offsetsB=offsetsA+offsetCapacity*4;
  const textA = offsetsB+offsetCapacity*4;
  const textB = textA + a.length;
  const memory = new WebAssembly.Memory({ initial: Math.ceil((textB+b.length+16) / 65536) });
  const ensure = bytes => { if (bytes > memory.buffer.byteLength) memory.grow(Math.ceil((bytes - memory.buffer.byteLength) / 65536)); };
  new Uint8Array(memory.buffer, textA, a.length).set(a);
  new Uint8Array(memory.buffer, textB, b.length).set(b);
  const instance = new WebAssembly.Instance(compiled, { env: { memory } });
  const nAll=instance.exports.lineIndex(textA,a.length,offsetsA,Number(escaped),0,0);
  if(nAll<0)return undefined;
  const mAll=instance.exports.lineIndex(textB,b.length,offsetsB,Number(escaped),0,0);
  if(mAll<0)return undefined;
  const count=Math.max(nAll,mAll)+1;
  // More slots than all possible distinct lines; the load stays below 8/9.
  const slots=nAll+mAll;
  let buckets=8;while(buckets<slots+(slots>>>3)+1)buckets*=2;
  const idsA = align(textB + b.length+16);
  const idsB = idsA + count * 4;
  const table = idsB + count * 4;
  const marks = table + buckets * 8;
  const pa = align(marks + buckets + 1);
  const pb = pa + count * 4;
  const la = pb + count * 4;
  const lb = la + count * 4;
  const rp = lb + count * 4;
  ensure(rp);
  instance.exports.tokenize(textA, nAll, idsA, offsetsA, table, buckets-1);
  instance.exports.tokenize(textB, mAll, idsB, offsetsB, table, buckets-1);
  const aa = new Uint32Array(memory.buffer, idsA, nAll);
  const bb = new Uint32Array(memory.buffer, idsB, mAll);
  let prefix = 0;
  while (prefix < nAll && prefix < mAll && aa[prefix] === bb[prefix]) prefix++;
  let endA = nAll;
  let endB = mAll;
  while (endA > prefix && endB > prefix && aa[endA - 1] === bb[endB - 1]) { endA--; endB--; }
  const n = endA - prefix;
  const m = endB - prefix;
  let runs,traceMeta=0,traceDepth=-1;
  if (!n || !m) runs = n ? [[1, n]] : m ? [[2, m]] : [];
  else {
    const ap = idsA + prefix * 4;
    const bp = idsB + prefix * 4;
    new Uint32Array(memory.buffer, 0, 5).set([pa, pb, la, lb, marks]);
    const na = instance.exports.project(ap, bp, n, m, 0, 0);
    const nb = new Uint32Array(memory.buffer, 20, 1)[0];
    if (!na) runs = [[1, n], [2, m]];
    else {
      const sparse = prepareOracle(memory,instance,la,na,lb,nb,rp,table,buckets);
      let distance=sparse?.distance;
      if(!sparse){
        const limit = Math.min(4096, na + nb);
        let cap = Math.min(256, limit);
        let completed = 0;
        do {
          ensure(rp + (cap + 1) * (cap + 2) * 2);
          distance = instance.exports.reverse(la, lb, na, nb, rp, cap | completed << 16);
          if (distance >= 0 || cap === limit) break;
          completed = cap;
          cap = Math.min(cap * 2, limit);
        } while (true);
      }
      if (distance < 0) return undefined;
      const depthLimit = n + m - na - nb + distance;
      if (depthLimit > 8192) return undefined;
      const tp = sparse ? sparse.tracePointer : rp + (distance + 1) * (distance + 2) * 2;
      ensure(tp + (depthLimit + 1) * 12 + 2);
      new Uint32Array(memory.buffer, 0, 8).set([depthLimit,pa,pb,sparse?sparse.config:rp,na,nb,distance,sparse?1:0]);
      const depth = instance.exports.certified(ap, bp, n, m, tp, 0);
      if (depth < 0) throw new Error('ASCII suffix certificates discarded all paths');
      if(nativeOutput){traceMeta=tp;traceDepth=depth;}
      else runs = traceRuns(memory.buffer, tp, depth, n, m);
    }
  }
  if(nativeOutput)return prepareOutput(memory,instance,{nAll,mAll,prefix,n,m,depth:traceDepth,traceMeta,textA,textB,offsetsA,offsetsB,aLength:a.length,bLength:b.length,runs});
  return { n: nAll, m: mAll, prefix, runs,
    oldOffsets: new Uint32Array(memory.buffer, offsetsA, nAll + 1),
    newOffsets: new Uint32Array(memory.buffer, offsetsB, mAll + 1) };
}

function runEncoded(oldBytes,newBytes){return asciiCase(oldBytes,newBytes,true,true);}
module.exports={compiled,prepareOracle,prepareOutput,traceRuns,asciiCase,runEncoded};
