// The blocks' physics, on grid columns (no per-frame work): a block is
// { c, w, row, roof } — it covers columns c…c+w-1 and is one row high.
// A dropped block rests on the highest thing under any of its columns. A
// block (with everything resting on it) stays up while its centre of mass is
// over what holds it, the very edge included; past the edge it topples. Nothing
// can rest on a roof: a block landing on one slides off.

const overlaps = (a, b) => a.c < b.c + b.w && b.c < a.c + a.w;

/** The row a block w columns wide, at column c, comes to rest in. */
export function restRow(blocks, c, w) {
  let row = 0;
  for (const b of blocks) if (overlaps(b, { c, w }) && b.row + 1 > row) row = b.row + 1;
  return row;
}

/** The blocks directly under b. */
export const under = (blocks, b) => blocks.filter((s) => s.row === b.row - 1 && overlaps(s, b));

/** Is b resting on a roof (it slides off)? */
export const onRoof = (blocks, b) => under(blocks, b).some((s) => s.roof);

/** How many rows high the tower is. */
export const height = (blocks) => blocks.reduce((m, b) => Math.max(m, b.row + 1), 0);

/** b and every block resting on it, directly or higher up. */
function load(blocks, b) {
  const out = new Set([b]);
  for (let grew = true; grew;) {
    grew = false;
    for (const x of blocks) {
      if (out.has(x)) continue;
      if (under(blocks, x).some((s) => out.has(s))) { out.add(x); grew = true; }
    }
  }
  return [...out];
}

/** Where b is held: [left, right] in column edges (the floor holds it all). */
function support(blocks, b) {
  if (b.row === 0) return [b.c, b.c + b.w];
  let lo = Infinity;
  let hi = -Infinity;
  for (const s of under(blocks, b)) {
    lo = Math.min(lo, Math.max(s.c, b.c));
    hi = Math.max(hi, Math.min(s.c + s.w, b.c + b.w));
  }
  return [lo, hi];
}

const EDGE = 0.01;

/**
 * The blocks that topple now: the lowest block whose load hangs past its
 * support, with everything on it ([] when the tower stands). dir: -1 left, 1 right.
 */
export function toppling(blocks) {
  const byRow = [...blocks].sort((a, b) => a.row - b.row);
  for (const b of byRow) {
    const [lo, hi] = support(blocks, b);
    if (lo === Infinity) return { fall: load(blocks, b), dir: 1 }; // nothing under it at all
    const l = load(blocks, b);
    const mass = l.reduce((m, x) => m + x.w, 0);
    const com = l.reduce((m, x) => m + x.w * (x.c + x.w / 2), 0) / mass;
    if (com < lo - EDGE) return { fall: l, dir: -1 };
    if (com > hi + EDGE) return { fall: l, dir: 1 };
  }
  return { fall: [], dir: 0 };
}
