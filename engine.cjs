// Exact greedy Myers search with deletion winning ties. Each invocation owns
// its tokens and search history; no case can hand a cache to the next case.
const { reverseFrontiers, certifiedRuns, asciiCase } = require('./kernel.cjs');
const { Buffer, isAscii } = require('node:buffer');

function lines(text) {
  return text.match(/[^\n]*\n|[^\n]+$/g) ?? [];
}

function plainMiddleRuns(a, b, start, endA, endB) {
  const n = endA - start;
  const m = endB - start;
  if (n === 0) return m === 0 ? [] : [[2, m]];
  if (m === 0) return [[1, n]];

  const dictionary = new Map();
  const aa = new Uint32Array(n);
  const bb = new Uint32Array(m);
  let nextId = 1;
  for (let i = 0; i < n; i++) {
    const line = a[start + i];
    let id = dictionary.get(line);
    if (id === undefined) dictionary.set(line, id = nextId++);
    aa[i] = id;
  }
  for (let i = 0; i < m; i++) {
    const line = b[start + i];
    let id = dictionary.get(line);
    if (id === undefined) dictionary.set(line, id = nextId++);
    bb[i] = id;
  }

  let initial = 0;
  while (initial < n && initial < m && aa[initial] === bb[initial]) initial++;
  const offset = n + m + 1;
  const frontier = new Int32Array(offset * 2 + 1);
  frontier.fill(-1);
  frontier[offset] = initial;
  const history = [null];
  const overflow = new Map();
  let depth = 0;
  search: for (let d = 1; d <= n + m; d++) {
    const current = new Uint16Array(d + 1);
    frontier[offset - d - 1] = -1;
    frontier[offset + d + 1] = -1;
    for (let j = 0, k = -d; j <= d; j++, k += 2) {
      const index = offset + k;
      const left = frontier[index - 1];
      const right = frontier[index + 1];
      const deletion = left >= 0 && left < n ? left + 1 : -1;
      const insertion = right >= 0 && right - k - 1 < m ? right : -1;
      let x = deletion >= insertion ? deletion : insertion;
      if (x < 0) {
        frontier[index] = -1;
        continue;
      }
      const beforeSnake = x;
      let y = x - k;
      while (x < n && y < m && aa[x] === bb[y]) { x++; y++; }
      frontier[index] = x;
      const code = (x - beforeSnake) * 2 + (deletion >= insertion ? 1 : 0);
      if (code < 65535) current[j] = code;
      else {
        current[j] = 65535;
        overflow.set(d * (d + 1) / 2 + j, code);
      }
      if (x === n && y === m) {
        history.push(current);
        depth = d;
        break search;
      }
    }
    history.push(current);
  }

  const reversed = [];
  let x = n;
  let y = m;
  for (let d = depth; d > 0; d--) {
    const j = (x - y + d) / 2;
    let code = history[d][j];
    if (code === 65535) code = overflow.get(d * (d + 1) / 2 + j);
    const snake = Math.floor(code / 2);
    const remove = code % 2;
    if (snake) reversed.push([0, snake]);
    x -= snake;
    y -= snake;
    if (remove) { reversed.push([1, 1]); x--; }
    else { reversed.push([2, 1]); y--; }
  }
  if (initial) reversed.push([0, initial]);
  reversed.reverse();
  return reversed;
}

// A line absent from the other text is necessarily an edit. Projecting those
// lines away gives an exact lower-dimensional distance problem, not an anchor
// heuristic. Reverse frontiers answer whether a forward state can still be
// on a globally shortest path. Only states that cannot win are discarded.
function middleRuns(a, b, start, endA, endB) {
  const n = endA - start;
  const m = endB - start;
  if (n + m < 256 || n === 0 || m === 0) return plainMiddleRuns(a, b, start, endA, endB);
  const dictionary = new Map();
  const aa = new Uint32Array(n);
  const bb = new Uint32Array(m);
  let nextId = 1;
  for (let i = 0; i < n; i++) {
    let id = dictionary.get(a[start + i]);
    if (id === undefined) dictionary.set(a[start + i], id = nextId++);
    aa[i] = id;
  }
  for (let i = 0; i < m; i++) {
    let id = dictionary.get(b[start + i]);
    if (id === undefined) dictionary.set(b[start + i], id = nextId++);
    bb[i] = id;
  }
  const inA = new Uint8Array(nextId);
  const inB = new Uint8Array(nextId);
  for (const id of aa) inA[id] = 1;
  for (const id of bb) inB[id] = 1;
  const prefixA = new Uint32Array(n + 1);
  const prefixB = new Uint32Array(m + 1);
  const liveA = new Uint32Array(n);
  const liveB = new Uint32Array(m);
  let na = 0;
  let nb = 0;
  for (let i = 0; i < n; i++) {
    if (inB[aa[i]]) liveA[na++] = aa[i];
    prefixA[i + 1] = na;
  }
  for (let i = 0; i < m; i++) {
    if (inA[bb[i]]) liveB[nb++] = bb[i];
    prefixB[i + 1] = nb;
  }
  if (na === 0) return [[1, n], [2, m]];

  const certified = certifiedRuns(aa, bb, liveA, na, liveB, nb, prefixA, prefixB);
  if (certified) return certified;

  let initial = 0;
  while (initial < na && initial < nb && liveA[na - initial - 1] === liveB[nb - initial - 1]) initial++;
  const numeric = na + nb >= 256 ? reverseFrontiers(liveA, na, liveB, nb) : undefined;
  if (na + nb >= 256 && !numeric) return plainMiddleRuns(a, b, start, endA, endB);
  const reverse = numeric ? numeric.rows : [Int32Array.of(initial)];
  let liveDistance = numeric ? numeric.distance : na === nb && initial === na ? 0 : -1;
  for (let d = 1; liveDistance < 0; d++) {
    // Large adversarial live-only problems use the unrestricted exact search.
    if (d > 2048) return plainMiddleRuns(a, b, start, endA, endB);
    const previous = reverse[d - 1];
    const row = new Int32Array(d + 1);
    let finished = false;
    for (let j = 0, k = -d; j <= d; j++, k += 2) {
      const left = j > 0 ? previous[j - 1] : -1;
      const right = j < d ? previous[j] : -1;
      const deletion = left >= 0 && left < na ? left + 1 : -1;
      const insertion = right >= 0 && right - k - 1 < nb ? right : -1;
      let x = deletion >= insertion ? deletion : insertion;
      if (x < 0) { row[j] = -1; continue; }
      let y = x - k;
      while (x < na && y < nb && liveA[na - x - 1] === liveB[nb - y - 1]) { x++; y++; }
      row[j] = x;
      if (x === na && y === nb) finished = true;
    }
    reverse.push(row);
    if (finished) liveDistance = d;
  }

  const maxDistance = n + m - na - nb + liveDistance;
  let beginning = 0;
  while (beginning < n && beginning < m && aa[beginning] === bb[beginning]) beginning++;
  const history = [{ lo: 0, values: Int32Array.of(beginning) }];
  let depth = 0;
  forward: for (let d = 1; d <= maxDistance; d++) {
    const previous = history[d - 1];
    const oldRow = previous.values;
    const lo = previous.lo - 1;
    const row = new Int32Array(oldRow.length + 1);
    row.fill(-1);
    let first = row.length;
    let last = -1;
    for (let j = 0, k = lo; j < row.length; j++, k += 2) {
      const left = j > 0 ? oldRow[j - 1] : -1;
      const right = j < oldRow.length ? oldRow[j] : -1;
      const deletion = left >= 0 && left < n ? left + 1 : -1;
      const insertion = right >= 0 && right - k - 1 < m ? right : -1;
      let x = deletion >= insertion ? deletion : insertion;
      if (x < 0) continue;
      let y = x - k;
      while (x < n && y < m && aa[x] === bb[y]) { x++; y++; }
      const ax = prefixA[x];
      const by = prefixB[y];
      const budget = liveDistance - d + x + y - ax - by;
      const diagonal = na - ax - nb + by;
      if (budget < 0 || diagonal < -budget || diagonal > budget) continue;
      const suffixRow = reverse[budget];
      if (suffixRow[(diagonal + budget) / 2] < na - ax) continue;
      row[j] = x;
      if (j < first) first = j;
      last = j;
      if (x === n && y === m) {
        history.push({ lo, values: row });
        depth = d;
        break forward;
      }
    }
    if (last < 0) throw new Error('Exact suffix certificate discarded all paths');
    history.push({ lo: lo + first * 2, values: row.subarray(first, last + 1) });
  }
  if (!depth) throw new Error('Exact certified search did not reach its endpoint');
  const reversed = [];
  let x = n;
  let y = m;
  for (let d = depth; d > 0; d--) {
    const k = x - y;
    const previous = history[d - 1];
    const li = (k - 1 - previous.lo) / 2;
    const ri = li + 1;
    const left = li >= 0 && li < previous.values.length ? previous.values[li] : -1;
    const right = ri >= 0 && ri < previous.values.length ? previous.values[ri] : -1;
    const deletion = left >= 0 && left < n ? left + 1 : -1;
    const insertion = right >= 0 && right - k - 1 < m ? right : -1;
    const remove = deletion >= insertion;
    const beforeSnake = remove ? deletion : insertion;
    if (x > beforeSnake) reversed.push([0, x - beforeSnake]);
    x = beforeSnake;
    y = x - k;
    if (remove) { reversed.push([1, 1]); x--; }
    else { reversed.push([2, 1]); y--; }
  }
  if (beginning) reversed.push([0, beginning]);
  reversed.reverse();
  return reversed;
}

function writeLine(kind, line, escaped = false) {
  if(escaped)return line.endsWith('\\n')?kind+line:kind+line+'\\n%\\n';
  return line.charCodeAt(line.length - 1) === 10 ? kind + line : kind + line + '\n%\n';
}

function runEncoded(oldBytes,newBytes){return asciiCase(oldBytes,newBytes,true,true);}
function runEscaped(oldBytes,newBytes){return runEncoded(oldBytes,newBytes)?.toString('latin1');}

function run(input) {
  if (input === null || typeof input !== 'object' || typeof input.old !== 'string' || typeof input.new !== 'string') {
    throw new TypeError('Expected { old, new } containing two strings');
  }
  if (input.old.length + input.new.length >= 4096) {
    const oldBytes = Buffer.from(input.old);
    const newBytes = Buffer.from(input.new);
    if (isAscii(oldBytes) && isAscii(newBytes)) {
      const numeric = asciiCase(oldBytes, newBytes);
      if (numeric) return formatPatch(numeric.n, numeric.m, numeric.prefix, numeric.runs,
        i => input.old.slice(numeric.oldOffsets[i], numeric.oldOffsets[i + 1]),
        i => input.new.slice(numeric.newOffsets[i], numeric.newOffsets[i + 1]));
    }
  }
  const a = lines(input.old);
  const b = lines(input.new);
  const n = a.length;
  const m = b.length;
  let prefix = 0;
  while (prefix < n && prefix < m && a[prefix] === b[prefix]) prefix++;
  let endA = n;
  let endB = m;
  while (endA > prefix && endB > prefix && a[endA - 1] === b[endB - 1]) { endA--; endB--; }

  const runs = middleRuns(a, b, prefix, endA, endB);
  return formatPatch(n, m, prefix, runs, i => a[i], i => b[i]);
}

function formatPatch(n, m, prefix, runs, oldLine, newLine, escaped = false) {
  const changes = [];
  let oldAt = prefix;
  let newAt = prefix;
  let deleted = 0;
  let inserted = 0;
  let change;
  for (const [kind, count] of runs) {
    if (kind === 0) {
      oldAt += count;
      newAt += count;
      change = undefined;
    } else {
      if (change === undefined) {
        change = { oldAt, newAt, deleted: 0, inserted: 0 };
        changes.push(change);
      }
      if (kind === 1) { change.deleted += count; oldAt += count; deleted += count; }
      else { change.inserted += count; newAt += count; inserted += count; }
    }
  }

  const groups = [];
  for (let i = 0; i < changes.length;) {
    const first = i++;
    while (i < changes.length && changes[i].oldAt - changes[i - 1].oldAt - changes[i - 1].deleted <= 6) i++;
    groups.push([first, i]);
  }
  const nl=escaped?'\\n':'\n';
  const output = [`makefun-diff/1 old=${n} new=${m} hunks=${groups.length} deleted=${deleted} inserted=${inserted}${nl}`];
  for (const [firstIndex, limit] of groups) {
    const first = changes[firstIndex];
    const last = changes[limit - 1];
    const oldStart = Math.max(0, first.oldAt - 3);
    const newStart = first.newAt - first.oldAt + oldStart;
    const after = Math.min(3, n - last.oldAt - last.deleted);
    const oldEnd = last.oldAt + last.deleted + after;
    const newEnd = last.newAt + last.inserted + after;
    output.push(`@ ${oldStart + 1} ${oldEnd - oldStart} ${newStart + 1} ${newEnd - newStart}${nl}`);
    let position = oldStart;
    for (let i = firstIndex; i < limit; i++) {
      const c = changes[i];
      while (position < c.oldAt) output.push(writeLine('=', oldLine(position++),escaped));
      for (let j = 0; j < c.deleted; j++) output.push(writeLine('-', oldLine(c.oldAt + j),escaped));
      for (let j = 0; j < c.inserted; j++) output.push(writeLine('+', newLine(c.newAt + j),escaped));
      position = c.oldAt + c.deleted;
    }
    while (position < oldEnd) output.push(writeLine('=', oldLine(position++),escaped));
  }
  return output.join('');
}

module.exports = { run, runEscaped, runEncoded };
