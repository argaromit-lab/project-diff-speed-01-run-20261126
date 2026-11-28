// An original JavaScript-authored WebAssembly numeric kernel. The instruction
// tree below is the source, not an opaque precompiled payload. It has no
// imports except an invocation-local linear memory and no persistent data.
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
const instructions = [
  loop(and(lt(get(15), get(2)), lt(get(15), get(3)), eq(lastA(get(15)), lastB(get(15)))), increment(15)),
  store(get(4), get(15)),
  when(and(eq(get(15), get(2)), eq(get(15), get(3))), ret(constant(0))),
  set(6, constant(1)),
  loop(binary(0x4c, get(6), get(5)), [
    set(9, add(get(4), mul(mul(sub(get(6), constant(1)), get(6)), constant(2)))),
    set(10, add(get(4), mul(mul(get(6), add(get(6), constant(1))), constant(2)))),
    set(7, constant(0)), set(8, sub(constant(0), get(6))), set(17, constant(0)),
    loop(binary(0x4c, get(7), get(6)), [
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
        when(and(eq(get(15), get(2)), eq(get(16), get(3))), set(17, constant(1))),
      ]),
      increment(7), increment(8, 2),
    ]),
    when(get(17), ret(get(6))),
    increment(6),
  ]),
  ret(constant(-1)),
];

const vector = items => [unsigned(items.length), items];
const name = text => [unsigned(text.length), [...text].map(c => c.charCodeAt(0))];
const section = (id, data) => { const flat = data.flat(Infinity); return [id, ...unsigned(flat.length), ...flat]; };
const body = [vector([[unsigned(12), 0x7f]]), instructions, 0x0b].flat(Infinity);
const moduleBytes = new Uint8Array([
  0, 97, 115, 109, 1, 0, 0, 0,
  ...section(1, vector([[0x60, vector([0x7f, 0x7f, 0x7f, 0x7f, 0x7f, 0x7f]), vector([0x7f])]])),
  ...section(2, vector([[name('env'), name('memory'), 2, 0, unsigned(1)]])),
  ...section(3, vector([unsigned(0)])),
  ...section(7, vector([[name('reverse'), 0, unsigned(0)]])),
  ...section(10, vector([[unsigned(body.length), body]])),
]);
const compiled = new WebAssembly.Module(moduleBytes);

export function reverseFrontiers(a, n, b, m, maxDepth = 2048) {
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
