// The map data made usable, once per map: rings as points, an SVG path, a
// box, a colour that differs from every neighbour's, and the geometry the
// game needs (is a point inside a place? how far from its border?).

const cache = new Map();

function parse(s) {
  const rings = s.p.split('|').map((r) => {
    const n = r.split(' ').map(Number);
    const pts = [];
    for (let i = 0; i < n.length; i += 2) pts.push([n[i], n[i + 1]]);
    return pts;
  });
  const all = rings.flat();
  const xs = all.map((p) => p[0]);
  const ys = all.map((p) => p[1]);
  const d = rings.map((r) => `M${r.map((p) => p.join(' ')).join('L')}Z`).join('');
  return { id: s.id, lx: s.lx, ly: s.ly, r: s.r, rings, d, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
}

/** Neighbours share border points: give each shape the first colour none of them has. */
function colour(shapes) {
  const at = new Map();
  shapes.forEach((s, i) => s.rings.flat().forEach((p) => {
    const k = `${p[0]},${p[1]}`;
    if (!at.has(k)) at.set(k, new Set());
    at.get(k).add(i);
  }));
  const near = shapes.map(() => new Set());
  for (const owners of at.values()) for (const a of owners) for (const b of owners) if (a !== b) near[a].add(b);
  const order = shapes.map((_, i) => i).sort((a, b) => near[b].size - near[a].size);
  for (const i of order) {
    const used = new Set([...near[i]].map((j) => shapes[j].col));
    let c = i % 3; // a little variety where any colour would do
    for (let k = 0; k < 6 && used.has(c); k++) c = (c + 1) % 6;
    shapes[i].col = c;
  }
}

/** The shapes of map data (js/data/maps/*.js), parsed once. */
export function shapesOf(data) {
  if (!cache.has(data)) {
    const shapes = data.shapes.map(parse);
    colour(shapes);
    cache.set(data, shapes);
  }
  return cache.get(data);
}

/** Is point p inside the shape (any of its rings, even-odd)? */
export function inside(shape, [x, y]) {
  const [x0, y0, x1, y1] = shape.box;
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  let c = false;
  for (const r of shape.rings) {
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [ax, ay] = r[i];
      const [bx, by] = r[j];
      if ((ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) c = !c;
    }
  }
  return c;
}

/** Distance from p to the shape's border (map units). */
export function edgeDistance(shape, [x, y]) {
  let best = Infinity;
  for (const r of shape.rings) {
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [ax, ay] = r[j];
      const dx = r[i][0] - ax;
      const dy = r[i][1] - ay;
      const L = dx * dx + dy * dy;
      const t = L ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L)) : 0;
      best = Math.min(best, Math.hypot(x - ax - t * dx, y - ay - t * dy));
    }
  }
  return best;
}

/** The box around several shapes. */
export function boxOf(shapes) {
  return shapes.reduce((b, s) => [Math.min(b[0], s.box[0]), Math.min(b[1], s.box[1]), Math.max(b[2], s.box[2]), Math.max(b[3], s.box[3])],
    [Infinity, Infinity, -Infinity, -Infinity]);
}
