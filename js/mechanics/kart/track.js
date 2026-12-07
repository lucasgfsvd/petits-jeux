// The track as geometry: a closed spline through the theme's control points,
// resampled every STEP world units (position + direction per sample), the
// road as one Path2D, and what lies on it (stars, turbo pads, gifts) or
// beside it (scenery). Built once per race; nothing here runs per frame
// except nearest() and pointAt(), which are a few dozen multiplications.
export const UNIT = 230; // world units per grid unit of the theme's points
export const STEP = 10; // spacing of the samples along the road
export const HW = 100; // road half-width

function spline(pts) {
  const out = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [-1, 0, 1, 2].map((k) => pts[(i + k + n) % n]);
    for (let t = 0; t < 1; t += 1 / 24) {
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  return out;
}

export function buildTrack(theme) {
  const dense = spline(theme.points.map(([x, y]) => [x * UNIT, y * UNIT]));
  // resample at a fixed arc length
  const xs = [];
  const ys = [];
  let [px, py] = dense[0];
  xs.push(px); ys.push(py);
  let carry = 0;
  for (let i = 1; i <= dense.length; i++) {
    const [qx, qy] = dense[i % dense.length];
    let seg = Math.hypot(qx - px, qy - py);
    let sx = px;
    let sy = py;
    while (carry + seg >= STEP) {
      const f = (STEP - carry) / seg;
      sx += (qx - sx) * f; sy += (qy - sy) * f;
      seg = Math.hypot(qx - sx, qy - sy);
      carry = 0;
      xs.push(sx); ys.push(sy);
    }
    carry += seg;
    px = qx; py = qy;
  }
  if (Math.hypot(xs.at(-1) - xs[0], ys.at(-1) - ys[0]) < STEP * 0.5) { xs.pop(); ys.pop(); }
  const N = xs.length;
  const ang = xs.map((_, i) => Math.atan2(ys[(i + 1) % N] - ys[(i - 1 + N) % N], xs[(i + 1) % N] - xs[(i - 1 + N) % N]));
  const path = new Path2D();
  for (let i = 0; i < N; i += 2) i ? path.lineTo(xs[i], ys[i]) : path.moveTo(xs[i], ys[i]);
  path.closePath();
  const track = { theme, xs, ys, ang, N, L: N * STEP, path, items: [], scenery: [], dots: [] };
  placeItems(track);
  placeScenery(track);
  return track;
}

/** World point at distance s along the road, `off` road half-widths to the right. */
export function pointAt(t, s, off = 0) {
  const f = (((s % t.L) + t.L) % t.L) / STEP;
  const i = Math.floor(f) % t.N;
  const j = (i + 1) % t.N;
  const k = f - Math.floor(f);
  const a = t.ang[i];
  const x = t.xs[i] + (t.xs[j] - t.xs[i]) * k;
  const y = t.ys[i] + (t.ys[j] - t.ys[i]) * k;
  return { x: x - Math.sin(a) * off * HW, y: y + Math.cos(a) * off * HW, a };
}

/** Nearest sample to (x, y), searched around the last one: { i, off (signed, world units, + = right) }. */
export function nearest(t, x, y, hint) {
  let best = hint;
  let bd = Infinity;
  for (let k = -30; k <= 30; k++) {
    const i = (hint + k + t.N) % t.N;
    const d = (t.xs[i] - x) ** 2 + (t.ys[i] - y) ** 2;
    if (d < bd) { bd = d; best = i; }
  }
  const a = t.ang[best];
  const off = -(x - t.xs[best]) * Math.sin(a) + (y - t.ys[best]) * Math.cos(a);
  return { i: best, off };
}

// Every ~420 units a little something, in turn: a row of stars, a turbo pad,
// stars weaving across, three gift boxes side by side.
function placeItems(t) {
  const patterns = [
    (s) => [0, 1, 2].map((k) => ({ kind: 'star', s: s + k * 50, off: -0.55 })),
    (s) => [{ kind: 'boost', s, off: 0.45 }],
    (s) => [0, 1, 2].map((k) => ({ kind: 'star', s: s + k * 50, off: 0.55 })),
    (s) => [-0.55, 0, 0.55].map((off) => ({ kind: 'gift', s, off })),
    (s) => [0, 1, 2].map((k) => ({ kind: 'star', s: s + k * 50, off: -0.5 + k * 0.5 })),
    (s) => [{ kind: 'boost', s, off: -0.45 }],
  ];
  let p = 0;
  for (let s = 420; s < t.L - 300; s += 420, p++) {
    for (const it of patterns[p % patterns.length](s)) t.items.push({ ...it, ...pointAt(t, it.s, it.off), taken: false });
  }
}

// Scenery and ground speckles, never on the road.
function placeScenery(t) {
  let seed = t.N * 7 + 3;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const clear = (x, y, gap) => {
    for (let i = 0; i < t.N; i += 3) if ((t.xs[i] - x) ** 2 + (t.ys[i] - y) ** 2 < gap * gap) return false;
    return true;
  };
  const em = t.theme.scenery;
  for (let s = 0; s < t.L; s += 110) {
    const side = rnd() < 0.5 ? -1 : 1;
    const p = pointAt(t, s, side * (1.9 + rnd() * 1.6));
    if (clear(p.x, p.y, HW + 70)) t.scenery.push({ x: p.x, y: p.y, e: em[Math.floor(rnd() * em.length)], size: 70 + rnd() * 50 });
  }
  for (let k = 0; k < 500; k++) {
    const x = -400 + rnd() * 3200;
    const y = -400 + rnd() * 2400;
    t.dots.push({ x, y, r: 3 + rnd() * 6 });
  }
}
