// An original JavaScript-authored WebAssembly numeric kernel. The instruction
// tree below is the source, not an opaque precompiled payload. It has no
// imports except an invocation-local linear memory and no persistent data.
function buildBytecode() {
const unsigned = value => {
  const bytes = [];
  do { let byte = value & 127; value >>>= 7; if (value) byte |= 128; bytes.push(byte); } while (value);
  return bytes;
};
const signed = value => {
  const bytes = [];
  for (;;) {
    let byte = value & 127;
    value >>= 7;
    const done = value === 0 && !(byte & 64) || value === -1 && !!(byte & 64);
    if (!done) byte |= 128;
    bytes.push(byte);
    if (done) return bytes;
  }
};
const constant = n => [0x41, signed(n)];
const get = i => [0x20, unsigned(i)];
const set = (i, expression) => [expression, 0x21, unsigned(i)];
const binary = (opcode, a, b) => [a, b, opcode];
const add = (a, b) => binary(0x6a, a, b);
const sub = (a, b) => binary(0x6b, a, b);
const mul = (a, b) => binary(0x6c, a, b);
const eq = (a, b) => binary(0x46, a, b);
const lt = (a, b) => binary(0x48, a, b);
const ge = (a, b) => binary(0x4e, a, b);
const and = (...conditions) => conditions.reduce((a, b) => binary(0x71, a, b));
const choose = (yes, no, condition) => [yes, no, condition, 0x1b];
const load = address => [address, 0x28, 2, 0];
const store = (address, value) => [address, value, 0x36, 2, 0];
const when = (condition, yes, no) => [condition, 0x04, 0x40, yes, ...(no ? [0x05, no] : []), 0x0b];
const loop = (condition, body) => [0x02, 0x40, 0x03, 0x40, condition, 0x45, 0x0d, 1, body, 0x0c, 0, 0x0b, 0x0b];
const ret = value => [value, 0x0f];
const increment = (id, amount = 1) => set(id, add(get(id), constant(amount)));
const at = (pointer, index) => add(get(pointer), mul(index, constant(4)));

// Parameters: a=0, b=1, n=2, m=3, output=4, maxDepth=5.
// Locals: d=6, j=7, diagonal=8, previous=9, current=10,
// left=11, right=12, deletion=13, insertion=14, x=15, y=16, done=17.
const lastA = x => load(at(0, sub(sub(get(2), constant(1)), x)));
const lastB = y => load(at(1, sub(sub(get(3), constant(1)), y)));
const simd = opcode => [0xfd, unsigned(opcode)];
const vconst = values => [simd(0x0c), values.map(x => [x & 255, x >>> 8 & 255, x >>> 16 & 255, x >>> 24 & 255])];
const vsplat = value => [value, simd(0x11)];
const vload = address => [address, simd(0x00), 2, 0];
const vop = (opcode, a, b) => [a, b, simd(opcode)];
const vselect = (yes, no, mask) => [yes, no, mask, simd(0x52)];
const vextract = (value, lane) => [value, simd(0x1b), lane];
const reverseScalarStep = [
  set(11, constant(-1)), set(12, constant(-1)),
  when(binary(0x4a, get(7), constant(0)), set(11, load(at(9, sub(get(7), constant(1)))))),
  when(lt(get(7), get(6)), set(12, load(at(9, get(7))))),
  set(13, choose(add(get(11), constant(1)), constant(-1), and(ge(get(11), constant(0)), lt(get(11), get(2))))),
  set(14, choose(get(12), constant(-1), and(ge(get(12), constant(0)), lt(sub(sub(get(12), get(8)), constant(1)), get(3))))),
  set(15, choose(get(13), get(14), ge(get(13), get(14)))),
  when(lt(get(15), constant(0)), store(at(10, get(7)), constant(-1)), [
    set(16, sub(get(15), get(8))),
    loop(and(lt(get(15), get(2)), lt(get(16), get(3)), eq(lastA(get(15)), lastB(get(16)))), [increment(15), increment(16)]),
    store(at(10, get(7)), get(15)),
  ]),
  increment(7), increment(8, 2),
];
// Four independent diagonals share vector predecessor arithmetic. Matching
// snakes and all edge checks remain exact; scalar edges avoid padded lanes.
const reverseVectorStep = [
  set(18, vload(at(9, sub(get(7), constant(1))))), set(19, vload(at(9, get(7)))),
  set(22, vop(0xae, vsplat(get(8)), vconst([0,2,4,6]))),
  set(20, vselect(vop(0xae, get(18), get(24)), get(25), vop(0x4e, vop(0x3f,get(18),get(28)), vop(0x39,get(18),get(26))))),
  set(21, vselect(get(19), get(25), vop(0x4e, vop(0x3f,get(19),get(28)), vop(0x39,vop(0xb1,vop(0xb1,get(19),get(22)),get(24)),get(27))))),
  set(23, vop(0xb8,get(20),get(21))),
  ...[0,1,2,3].map(lane => [
    set(15, vextract(get(23),lane)),
    when(lt(get(15),constant(0)), store(at(10,add(get(7),constant(lane))),constant(-1)), [
      set(16,sub(get(15),add(get(8),constant(lane*2)))),
      loop(and(lt(get(15),get(2)),lt(get(16),get(3)),eq(lastA(get(15)),lastB(get(16)))),[increment(15),increment(16)]),
      store(at(10,add(get(7),constant(lane))),get(15)),
    ]),
  ]),
  increment(7,4), increment(8,8),
];
const instructions = [
  // The high half carries an already completed depth in this case's memory.
  set(6, binary(0x76, get(5), constant(16))),
  set(5, and(get(5), constant(65535))),
  when(eq(get(6), constant(0)), [
    loop(and(lt(get(15), get(2)), lt(get(15), get(3)), eq(lastA(get(15)), lastB(get(15)))), increment(15)),
    store(get(4), get(15)),
    when(and(eq(get(15), get(2)), eq(get(15), get(3))), ret(constant(0))),
  ]),
  increment(6),
  set(24,vsplat(constant(1))), set(25,vsplat(constant(-1))),
  set(26,vsplat(get(2))), set(27,vsplat(get(3))), set(28,vsplat(constant(0))),
  loop(binary(0x4c, get(6), get(5)), [
    set(9, add(get(4), mul(mul(sub(get(6), constant(1)), get(6)), constant(2)))),
    set(10, add(get(4), mul(mul(get(6), add(get(6), constant(1))), constant(2)))),
    set(7, constant(0)), set(8, sub(constant(0), get(6))), set(17, constant(0)),
    reverseScalarStep,
    loop(lt(add(get(7),constant(3)),get(6)),reverseVectorStep),
    loop(binary(0x4c,get(7),get(6)),reverseScalarStep),
    // Only the endpoint diagonal can finish, so test it once per row.
    set(8, sub(get(2), get(3))),
    when(and(ge(get(8), sub(constant(0), get(6))), binary(0x4c, get(8), get(6)), eq(and(add(get(8), get(6)), constant(1)), constant(0))), [
      when(eq(load(add(get(10), mul(add(get(8), get(6)), constant(2)))), get(2)), ret(get(6))),
    ]),
    increment(6),
  ]),
  ret(constant(-1)),
];

// Forward search stores x+1 in a packed u16 trace (zero is unreachable).
// This is the original greedy recurrence, including boundary invalidation and
// deletion ties; no middle-snake split can change the selected edit script.
const load16 = address => [address, 0x2f, 1, 0];
const store16 = (address, value) => [address, value, 0x3b, 1, 0];
const shortAt = (pointer, index) => add(get(pointer), mul(index, constant(2)));

// Same certified recurrence as the JS fallback, with a compact contiguous
// trace. A reverse frontier on the live-line projection is a suffix-distance
// certificate, never an anchor: every original deletion tie is still decided
// by its two original forward predecessors.
const cfg = offset => load(add(get(5), constant(offset)));
const metaAt = (depth, offset = 0) => add(add(get(4), mul(depth, constant(12))), constant(offset));
const keepCertifiedState = [
  store16(shortAt(10, sub(get(7), get(18))), add(get(15), constant(1))),
  when(lt(get(7), get(20)), set(20, get(7))), set(21, get(7)),
  when(and(eq(get(15), get(2)), eq(get(16), get(3))), ret(get(6))),
];
const certifiedInstructions = [
  loop(and(lt(get(15), get(2)), lt(get(15), get(3)), eq(load(at(0, get(15))), load(at(1, get(15))))), increment(15)),
  set(9, add(get(4), mul(add(cfg(0), constant(1)), constant(12)))),
  store(get(4), get(9)), store16(get(9), add(get(15), constant(1))),
  when(and(eq(get(15), get(2)), eq(get(15), get(3))), ret(constant(0))),
  set(6, constant(1)), set(19, constant(1)),
  loop(binary(0x4c, get(6), cfg(0)), [
    set(10, add(get(9), mul(add(sub(get(29), get(28)), constant(1)), constant(2)))),
    set(30, add(get(10), mul(add(sub(get(19), get(18)), constant(1)), constant(2)))),
    when(binary(0x4b, get(30), mul([0x3f, 0], constant(65536))), [
      set(30, [sub(binary(0x76, add(get(30), constant(65535)), constant(16)), [0x3f, 0]), 0x40, 0]),
      when(eq(get(30), constant(-1)), ret(constant(-2))),
    ]),
    store(metaAt(get(6)), get(10)), store(metaAt(get(6), 4), get(18)), store(metaAt(get(6), 8), get(19)),
    set(7, get(18)), set(8, sub(mul(get(7), constant(2)), get(6))),
    set(20, add(get(6), constant(1))), set(21, constant(-1)),
    loop(binary(0x4c, get(7), get(19)), [
      set(11, constant(-1)), set(12, constant(-1)),
      when(and(binary(0x4a, get(7), get(28)), binary(0x4c, get(7), add(get(29), constant(1)))), set(11, sub(load16(shortAt(9, sub(sub(get(7), constant(1)), get(28)))), constant(1)))),
      when(and(ge(get(7), get(28)), binary(0x4c, get(7), get(29))), set(12, sub(load16(shortAt(9, sub(get(7), get(28)))), constant(1)))),
      set(13, choose(add(get(11), constant(1)), constant(-1), and(ge(get(11), constant(0)), lt(get(11), get(2))))),
      set(14, choose(get(12), constant(-1), and(ge(get(12), constant(0)), lt(sub(sub(get(12), get(8)), constant(1)), get(3))))),
      set(15, choose(get(13), get(14), ge(get(13), get(14)))),
      when(ge(get(15), constant(0)), [
        set(16, sub(get(15), get(8))),
        loop(and(lt(get(15), get(2)), lt(get(16), get(3)), eq(load(at(0, get(15))), load(at(1, get(16))))), [increment(15), increment(16)]),
        set(22, load(add(cfg(4), mul(get(15), constant(4))))),
        set(23, load(add(cfg(8), mul(get(16), constant(4))))),
        set(24, sub(sub(add(add(sub(cfg(24), get(6)), get(15)), get(16)), get(22)), get(23))),
        set(25, add(sub(sub(cfg(16), get(22)), cfg(20)), get(23))),
        when(and(ge(get(24), constant(0)), ge(get(25), sub(constant(0), get(24))), binary(0x4c, get(25), get(24))), [
          when(cfg(28),[
            set(26,[sub(cfg(16),get(22)),sub(cfg(20),get(23)),cfg(12),constant(0),constant(0),constant(0),0x10,unsigned(8)]),
            when(ge(mul(get(26),constant(2)),sub(add(sub(cfg(16),get(22)),sub(cfg(20),get(23))),get(24))),keepCertifiedState),
          ],[
            set(26, add(cfg(12), mul(mul(get(24), add(get(24), constant(1))), constant(2)))),
            when(ge(load(add(get(26), mul(add(get(25), get(24)), constant(2)))), sub(cfg(16), get(22))),keepCertifiedState),
          ]),
        ]),
      ]),
      increment(7), increment(8, 2),
    ]),
    when(lt(get(21), constant(0)), ret(constant(-1))),
    set(28, get(18)), set(29, get(19)), set(9, get(10)),
    set(18, get(20)), set(19, add(get(21), constant(1))), increment(6),
  ]),
  ret(constant(-1)),
];

// ASCII line interning uses exact byte comparisons on every hash collision.
// Four-byte scanning reduces hashing work; SWAR only skips words with no LF.
// Parameters: bytes, length, token IDs, line offsets, hash table, table mask.
const xor = (a, b) => binary(0x73, a, b);
const or = (a, b) => binary(0x72, a, b);
const load8 = address => [address, 0x2d, 0, 0];
const store8 = (address, value) => [address, value, 0x3a, 0, 0];
const scanByte = [
  set(10, load8(add(get(0), get(6)))),
  set(8, mul(xor(get(8), get(10)), constant(16777619))),
  increment(6),
  when(get(20),[
    when(and(eq(get(10),constant(92)),eq(load8(add(get(0),get(6))),constant(110))),[
      set(8,mul(xor(get(8),constant(110)),constant(16777619))),increment(6),set(17,constant(1)),
    ]),
  ],when(eq(get(10), constant(10)), set(17, constant(1)))),
];
const scanWord = when(binary(0x4c, add(get(6), constant(4)), get(1)), [
  set(10, load(add(get(0), get(6)))),
  set(11, xor(get(10), choose(constant(0x5c5c5c5c),constant(0x0a0a0a0a),get(20)))),
  when(eq(and(sub(get(11), constant(0x01010101)), xor(get(11), constant(-1)), constant(0x80808080)), constant(0)), [
    set(8, mul(xor(get(8), get(10)), constant(16777619))), increment(6, 4),
  ], scanByte),
], scanByte);
const tokenInstructions = [
  set(20,binary(0x76,get(5),constant(31))),set(5,and(get(5),constant(0x7fffffff))),
  set(23,[choose(constant(92),constant(10),get(20)),simd(0x0f)]),set(24,vsplat(constant(16777619))),
  loop(lt(get(6), get(1)), [
    when(ge(get(9), constant(65534)), ret(constant(-1))),
    set(7, get(6)), set(8, constant(0x811c9dc5)), set(17, constant(0)),set(19,constant(0)),
    set(21,vconst([0x811c9dc5,0x9e3779b9,0x85ebca6b,0xc2b2ae35])),
    loop(and(lt(get(6), get(1)), eq(get(17), constant(0))), [
      when(binary(0x4c,add(get(6),constant(16)),get(1)),[
        set(22,vload(add(get(0),get(6)))),
        when([vop(0x23,get(22),get(23)),simd(0x53),0x45],[
          set(21,vop(0xb5,vop(0x51,get(21),get(22)),get(24))),increment(6,16),set(19,constant(1)),
        ],scanWord),
      ],scanWord),
    ]),
    when(get(19),set(8,xor(xor(xor(xor(get(8),vextract(get(21),0)),vextract(get(21),1)),vextract(get(21),2)),vextract(get(21),3)))),
    set(8, xor(get(8), binary(0x76, get(8), constant(16)))),
    set(8, mul(get(8), constant(0x7feb352d))),
    set(8, xor(get(8), binary(0x76, get(8), constant(15)))),
    set(12, and(get(8), get(5))), set(13, sub(get(6), get(7))), set(15, constant(0)),
    loop(eq(get(15), constant(0)), [
      set(18, add(get(4), mul(get(12), constant(8)))),
      set(19, load(add(get(18), constant(4)))),
      when(eq(get(19), constant(0)), [
        store(get(18), add(get(0), get(7))), store(add(get(18), constant(4)), get(13)), set(15, constant(1)),
      ], [
        when(eq(get(19), get(13)), [
          set(14, load(get(18))), set(16, constant(0)), set(15, constant(1)),
          loop(and(binary(0x4c,add(get(16),constant(16)),get(13)),get(15)),[
            set(15,[vop(0x37,vload(add(get(14),get(16))),vload(add(add(get(0),get(7)),get(16)))),simd(0xa3)]),increment(16,16),
          ]),
          loop(and(binary(0x4c,add(get(16),constant(4)),get(13)),get(15)),[
            set(15,eq(load(add(get(14),get(16))),load(add(add(get(0),get(7)),get(16))))),increment(16,4),
          ]),
          loop(and(lt(get(16), get(13)), get(15)), [
            set(15, eq(load8(add(get(14), get(16))), load8(add(add(get(0), get(7)), get(16))))), increment(16),
          ]),
        ]),
      ]),
      when(eq(get(15), constant(0)), set(12, and(add(get(12), constant(1)), get(5)))),
    ]),
    store(at(2, get(9)), add(get(12), constant(1))), increment(9), store(at(3, get(9)), get(6)),
  ]),
  ret(get(9)),
];

// Project only lines that can be kept in the opposite trimmed text.
// Parameters: IDs A/B, lengths A/B, pointers block, unused.
const projectCfg = offset => load(add(get(4), constant(offset)));
const projectInstructions = [
  loop(lt(get(6), get(2)), [
    set(7, load(at(0, get(6)))), set(8, add(projectCfg(16), get(7))),
    store8(get(8), or(load8(get(8)), constant(1))), increment(6),
  ]),
  set(6, constant(0)),
  loop(lt(get(6), get(3)), [
    set(7, load(at(1, get(6)))), set(8, add(projectCfg(16), get(7))),
    store8(get(8), or(load8(get(8)), constant(2))), increment(6),
  ]),
  set(6, constant(0)),
  loop(lt(get(6), get(2)), [
    set(7, load(at(0, get(6)))),
    when(eq(load8(add(projectCfg(16), get(7))), constant(3)), [
      store(add(projectCfg(8), mul(get(9), constant(4))), get(7)), increment(9),
    ]),
    increment(6), store(add(projectCfg(0), mul(get(6), constant(4))), get(9)),
  ]),
  set(6, constant(0)),
  loop(lt(get(6), get(3)), [
    set(7, load(at(1, get(6)))),
    when(eq(load8(add(projectCfg(16), get(7))), constant(3)), [
      store(add(projectCfg(12), mul(get(10), constant(4))), get(7)), increment(10),
    ]),
    increment(6), store(add(projectCfg(4), mul(get(6), constant(4))), get(10)),
  ]),
  store(add(get(4), constant(20)), get(10)), ret(get(9)),
];

const vector = items => [unsigned(items.length), items];
const name = text => [unsigned(text.length), [...text].map(c => c.charCodeAt(0))];
const section = (id, data) => { const flat = data.flat(Infinity); return [id, ...unsigned(flat.length), ...flat]; };
const body = [vector([[unsigned(12), 0x7f], [unsigned(11), 0x7b]]), instructions, 0x0b].flat(Infinity);
const certifiedBody = [vector([[unsigned(25), 0x7f]]), certifiedInstructions, 0x0b].flat(Infinity);
const tokenBody = [vector([[unsigned(15), 0x7f],[unsigned(4),0x7b]]), tokenInstructions, 0x0b].flat(Infinity);
const projectBody = [vector([[unsigned(5), 0x7f]]), projectInstructions, 0x0b].flat(Infinity);
const oracle = require('./oracle.cjs');
const oracleBodies = oracle.makeFunctions({unsigned,constant,get,set,add,sub,mul,eq,lt,ge,and,or,xor,load,store,when,loop,ret,increment,simd,vload,vop});
const emitter = require('./emit.cjs');
const emitBodies = emitter.makeFunctions({unsigned,constant,get,set,add,sub,mul,eq,lt,ge,and,choose,load,store,when,loop,ret,increment});
const allBodies = [body,certifiedBody,tokenBody,projectBody,...oracleBodies,...emitBodies];
const moduleBytes = new Uint8Array([
  0, 97, 115, 109, 1, 0, 0, 0,
  ...section(1, vector([[0x60, vector([0x7f, 0x7f, 0x7f, 0x7f, 0x7f, 0x7f]), vector([0x7f])]])),
  ...section(2, vector([[name('env'), name('memory'), 2, 0, unsigned(1)]])),
  ...section(3, vector(allBodies.map(() => unsigned(0)))),
  ...section(7, vector([[name('reverse'), 0, unsigned(0)], [name('certified'), 0, unsigned(1)], [name('tokenize'), 0, unsigned(2)], [name('project'), 0, unsigned(3)], [name('oracleBuild'),0,unsigned(7)], [name('oracleQuery'),0,unsigned(8)], [name('emitPatch'),0,unsigned(11)]])),
  ...section(10, vector(allBodies.map(code => [unsigned(code.length),code]))),
]);
return moduleBytes;
}
const oracle = require('./oracle.cjs');
const emitter = require('./emit.cjs');
const compiled = new WebAssembly.Module(require('./bytecode.cjs'));

function reverseFrontiers(a, n, b, m, maxDepth = 4096) {
  const aPointer = 16;
  const bPointer = aPointer + n * 4;
  const outputPointer = bPointer + m * 4 + 16;
  const bytes = outputPointer + (maxDepth + 1) * (maxDepth + 2) * 2;
  const memory = new WebAssembly.Memory({ initial: Math.ceil(bytes / 65536) });
  new Uint32Array(memory.buffer, aPointer, n).set(a.subarray(0, n));
  new Uint32Array(memory.buffer, bPointer, m).set(b.subarray(0, m));
  const instance = new WebAssembly.Instance(compiled, { env: { memory } });
  const distance = instance.exports.reverse(aPointer, bPointer, n, m, outputPointer, maxDepth);
  if (distance < 0) return undefined;
  const rows = [];
  for (let d = 0; d <= distance; d++) rows.push(new Int32Array(memory.buffer, outputPointer + d * (d + 1) * 2, d + 1));
  return { distance, rows };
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

function certifiedRuns(a, b, liveA, na, liveB, nb, prefixA, prefixB) {
  const n = a.length;
  const m = b.length;
  if (n > 65534 || m > 65534) return undefined;
  const cap = Math.min(4096, na + nb);
  const ap = 32;
  const bp = ap + n * 4;
  const pa = bp + m * 4;
  const pb = pa + prefixA.byteLength;
  const la = pb + prefixB.byteLength;
  const lb = la + na * 4;
  const rp = lb + nb * 4;
  const memory = new WebAssembly.Memory({ initial: Math.ceil((rp + (cap + 1) * (cap + 2) * 2) / 65536) });
  new Uint32Array(memory.buffer, la, na).set(liveA.subarray(0, na));
  new Uint32Array(memory.buffer, lb, nb).set(liveB.subarray(0, nb));
  const instance = new WebAssembly.Instance(compiled, { env: { memory } });
  const distance = instance.exports.reverse(la, lb, na, nb, rp, cap);
  if (distance < 0) return undefined;
  const depthLimit = n + m - na - nb + distance;
  if (depthLimit > 8192) return undefined;
  const tp = rp + (distance + 1) * (distance + 2) * 2;
  const needed = tp + (depthLimit + 1) * 12 + 2;
  if (needed > memory.buffer.byteLength) memory.grow(Math.ceil((needed - memory.buffer.byteLength) / 65536));
  new Uint32Array(memory.buffer, ap, n).set(a);
  new Uint32Array(memory.buffer, bp, m).set(b);
  new Uint32Array(memory.buffer, pa, prefixA.length).set(prefixA);
  new Uint32Array(memory.buffer, pb, prefixB.length).set(prefixB);
  new Uint32Array(memory.buffer, 0, 7).set([depthLimit, pa, pb, rp, na, nb, distance]);
  const depth = instance.exports.certified(ap, bp, n, m, tp, 0);
  if (depth < 0) throw new Error('Numeric suffix certificates discarded all paths');
  return traceRuns(memory.buffer, tp, depth, n, m);
}

function asciiCase(a, b, escaped = false, nativeOutput = false) {
  const align = value => Math.ceil(value / 4) * 4;
  const count = Math.min(65536, Math.max(a.length, b.length) + 1);
  let buckets = 8;
  while (buckets < count * 4) buckets *= 2;
  const textA = 32;
  const textB = textA + a.length;
  const idsA = align(textB + b.length);
  const idsB = idsA + count * 4;
  const offsetsA = idsB + count * 4;
  const offsetsB = offsetsA + count * 4;
  const table = offsetsB + count * 4;
  const marks = table + buckets * 8;
  const pa = align(marks + buckets + 1);
  const pb = pa + count * 4;
  const la = pb + count * 4;
  const lb = la + count * 4;
  const rp = lb + count * 4;
  const memory = new WebAssembly.Memory({ initial: Math.ceil(rp / 65536) });
  const ensure = bytes => { if (bytes > memory.buffer.byteLength) memory.grow(Math.ceil((bytes - memory.buffer.byteLength) / 65536)); };
  new Uint8Array(memory.buffer, textA, a.length).set(a);
  new Uint8Array(memory.buffer, textB, b.length).set(b);
  const instance = new WebAssembly.Instance(compiled, { env: { memory } });
  const mask=(buckets-1)|(escaped?0x80000000:0);
  const nAll = instance.exports.tokenize(textA, a.length, idsA, offsetsA, table, mask);
  if (nAll < 0) return undefined;
  const mAll = instance.exports.tokenize(textB, b.length, idsB, offsetsB, table, mask);
  if (mAll < 0) return undefined;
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
      const sparse = oracle.prepare(memory,instance,la,na,lb,nb,rp,table,buckets);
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
  if(nativeOutput)return emitter.prepare(memory,instance,{nAll,mAll,prefix,n,m,depth:traceDepth,traceMeta,textA,textB,offsetsA,offsetsB,aLength:a.length,bLength:b.length,runs});
  return { n: nAll, m: mAll, prefix, runs,
    oldOffsets: new Uint32Array(memory.buffer, offsetsA, nAll + 1),
    newOffsets: new Uint32Array(memory.buffer, offsetsB, mAll + 1) };
}

module.exports = { reverseFrontiers, certifiedRuns, asciiCase, buildBytecode };
