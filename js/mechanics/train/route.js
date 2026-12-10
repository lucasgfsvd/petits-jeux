// The track's route on a grid of `cols` × `rows` cells: from the depot (left
// of column 0) to the station (right of the last column), always moving right,
// sometimes up or down inside a column. Each cell: { c, r, from, to, shape };
// sides are N/E/S/W, a shape is the two sides it joins, letters sorted
// ('EW' straight, 'NS' upright, 'ES' 'EN' 'SW' 'NW' curves).
import { pickOne, shuffle } from '../../core/ui.js';

export const DIR = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };
export const SHAPES = ['EW', 'NS', 'EN', 'ES', 'NW', 'SW'];
export const shapeOf = (a, b) => [a, b].sort().join('');
export const isCurve = (shape) => shape !== 'EW' && shape !== 'NS';

/** → { cells, r0 (depot row), r1 (station row) } with `turns` columns that change row. */
export function makeRoute(cols, rows, turns) {
  const r0 = Math.floor(Math.random() * rows);
  const turning = new Set(rows > 1 ? shuffle([...Array(cols).keys()]).slice(0, turns) : []);
  const cells = [];
  let r = r0;
  for (let c = 0; c < cols; c++) {
    const out = turning.has(c) ? pickOne([...Array(rows).keys()].filter((y) => y !== r)) : r;
    const step = out > r ? 1 : -1;
    let from = 'W';
    for (let y = r; ; y += step) {
      const to = y === out ? 'E' : step > 0 ? 'S' : 'N';
      cells.push({ c, r: y, from, to, shape: shapeOf(from, to) });
      if (y === out) break;
      from = step > 0 ? 'N' : 'S';
    }
    r = out;
  }
  return { cells, r0, r1: r };
}

/** The train's way through the route as points in cell units (x 0 = the track's left edge). */
export function ridePath({ cells, r0, r1 }, cols) {
  const pts = [{ x: -0.5, y: r0 + 0.5 }];
  for (const k of cells) {
    const cx = k.c + 0.5;
    const cy = k.r + 0.5;
    const [fx, fy] = DIR[k.from];
    const [tx, ty] = DIR[k.to];
    if (!isCurve(k.shape)) { pts.push({ x: cx + fx / 2, y: cy + fy / 2 }, { x: cx + tx / 2, y: cy + ty / 2 }); continue; }
    const o = { x: cx + (fx + tx) / 2, y: cy + (fy + ty) / 2 }; // the corner the curve turns around
    const a0 = Math.atan2(cy + fy / 2 - o.y, cx + fx / 2 - o.x);
    let d = Math.atan2(cy + ty / 2 - o.y, cx + tx / 2 - o.x) - a0;
    if (d > Math.PI) d -= 2 * Math.PI;
    if (d < -Math.PI) d += 2 * Math.PI;
    for (let i = 0; i <= 8; i++) pts.push({ x: o.x + Math.cos(a0 + (d * i) / 8) / 2, y: o.y + Math.sin(a0 + (d * i) / 8) / 2 });
  }
  pts.push({ x: cols + 0.5, y: r1 + 0.5 });
  return pts;
}

/** → { length, at(s) }: the point at distance s along the path (before its start: further left). */
export function walker(pts) {
  const acc = [0];
  for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const length = acc[acc.length - 1];
  const at = (s) => {
    if (s <= 0) return { x: pts[0].x + s, y: pts[0].y };
    if (s >= length) return pts[pts.length - 1];
    let i = 1;
    while (acc[i] < s) i++;
    const f = (s - acc[i - 1]) / (acc[i] - acc[i - 1] || 1);
    return { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * f, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * f };
  };
  return { length, at };
}
