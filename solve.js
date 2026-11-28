// Exact greedy Myers search with deletion winning ties. Each invocation owns
// its tokens and search history; no case can hand a cache to the next case.

function lines(text) {
  return text.match(/[^\n]*\n|[^\n]+$/g) ?? [];
}

function middleRuns(a, b, start, endA, endB) {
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

function writeLine(kind, line) {
  return line.charCodeAt(line.length - 1) === 10 ? kind + line : kind + line + '\n%\n';
}

export function run(input) {
  if (input === null || typeof input !== 'object' || typeof input.old !== 'string' || typeof input.new !== 'string') {
    throw new TypeError('Expected { old, new } containing two strings');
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
  const output = [`makefun-diff/1 old=${n} new=${m} hunks=${groups.length} deleted=${deleted} inserted=${inserted}\n`];
  for (const [firstIndex, limit] of groups) {
    const first = changes[firstIndex];
    const last = changes[limit - 1];
    const oldStart = Math.max(0, first.oldAt - 3);
    const newStart = first.newAt - first.oldAt + oldStart;
    const after = Math.min(3, n - last.oldAt - last.deleted);
    const oldEnd = last.oldAt + last.deleted + after;
    const newEnd = last.newAt + last.inserted + after;
    output.push(`@ ${oldStart + 1} ${oldEnd - oldStart} ${newStart + 1} ${newEnd - newStart}\n`);
    let position = oldStart;
    for (let i = firstIndex; i < limit; i++) {
      const c = changes[i];
      while (position < c.oldAt) output.push(writeLine('=', a[position++]));
      for (let j = 0; j < c.deleted; j++) output.push(writeLine('-', a[c.oldAt + j]));
      for (let j = 0; j < c.inserted; j++) output.push(writeLine('+', b[c.newAt + j]));
      position = c.oldAt + c.deleted;
    }
    while (position < oldEnd) output.push(writeLine('=', a[position++]));
  }
  return output.join('');
}
