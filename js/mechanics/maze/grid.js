// A maze as a grid of cells (js/data/mazes.js): flipped / turned for variety
// and to fit the screen, the shortest way through it, and where a finger may
// lead the animal: along a straight corridor or round one corner, never
// through a hedge.

/** rows → { cols, rows, open(r, c), start, goal } */
export function parse(lines) {
  const g = lines.map((l) => [...l]);
  const find = (ch) => {
    for (let r = 0; r < g.length; r++) { const c = g[r].indexOf(ch); if (c >= 0) return { r, c }; }
    return null;
  };
  return {
    rows: g.length,
    cols: g[0].length,
    open: (r, c) => r >= 0 && c >= 0 && r < g.length && c < g[0].length && g[r][c] !== '#',
    start: find('S'),
    goal: find('G'),
  };
}

/** The same maze mirrored and/or turned a quarter (transpose). */
export function variant(lines, { flipX = false, flipY = false, turn = false } = {}) {
  let g = lines.map((l) => [...l]);
  if (turn) g = g[0].map((_, c) => g.map((row) => row[c]));
  if (flipX) g = g.map((row) => [...row].reverse());
  if (flipY) g = [...g].reverse();
  return g.map((row) => row.join(''));
}

const same = (a, b) => a.r === b.r && a.c === b.c;

/** The shortest way from a to b, both included (null when there is none). */
export function shortest(m, a, b) {
  const key = (p) => p.r * m.cols + p.c;
  const prev = new Map([[key(a), null]]);
  const queue = [a];
  while (queue.length) {
    const p = queue.shift();
    if (same(p, b)) {
      const out = [];
      for (let q = p; q; q = prev.get(key(q))) out.unshift(q);
      return out;
    }
    for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
      const q = { r: p.r + dr, c: p.c + dc };
      if (m.open(q.r, q.c) && !prev.has(key(q))) { prev.set(key(q), p); queue.push(q); }
    }
  }
  return null;
}

/** Only the cells where the way turns (and its two ends). */
export function corners(path) {
  return path.filter((p, i) => i === 0 || i === path.length - 1
    || (path[i - 1].r === p.r) !== (p.r === path[i + 1].r));
}

/** The cells from a (excluded) to b in a straight line, or null if a hedge is in the way. */
function line(m, a, b) {
  if (a.r !== b.r && a.c !== b.c) return null;
  const dr = Math.sign(b.r - a.r);
  const dc = Math.sign(b.c - a.c);
  const out = [];
  for (let p = a; !same(p, b);) {
    p = { r: p.r + dr, c: p.c + dc };
    if (!m.open(p.r, p.c)) return null;
    out.push(p);
  }
  return out;
}

/** Where the animal walks to follow a finger from a to b: a straight line or one corner; null if blocked. */
export function walk(m, a, b) {
  if (same(a, b) || !m.open(b.r, b.c)) return null;
  const straight = line(m, a, b);
  if (straight) return straight;
  for (const k of [{ r: a.r, c: b.c }, { r: b.r, c: a.c }]) {
    if (!m.open(k.r, k.c)) continue;
    const one = line(m, a, k);
    const two = one && line(m, k, b);
    if (two) return [...one, ...two];
  }
  return null;
}
