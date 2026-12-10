// The cartoon world map of the flying trip: a sea with little waves, the
// continents as soft rounded blobs with sandy shores, ice at the top and the
// bottom, a few clouds. Not geography (just "over there, across the sea"):
// map units 1000 × 600, stretched to the play area (preserveAspectRatio none).
// Places (data/flytrip-places.js) sit on it at their x, y.

// Each land: blobs [cx, cy, rx, ry], drawn twice — a sandy shore, then grass.
const LANDS = [
  // the Americas
  [[200, 150, 110, 70], [255, 215, 72, 60], [140, 110, 80, 45], [300, 135, 60, 42], [275, 278, 26, 26]],
  [[400, 72, 46, 30]],
  [[318, 350, 62, 60], [304, 422, 40, 56], [292, 486, 20, 34]],
  // Europe, Africa
  [[492, 152, 46, 34], [534, 128, 42, 30], [470, 180, 24, 18], [456, 124, 12, 18]],
  [[522, 262, 76, 56], [564, 332, 56, 76], [578, 410, 30, 34]], [[626, 402, 10, 22]],
  // Asia, Japan, Australia
  [[650, 150, 110, 70], [762, 168, 110, 74], [700, 238, 70, 52], [822, 230, 50, 40], [680, 106, 92, 40], [690, 282, 26, 36], [780, 292, 26, 30]],
  [[908, 176, 11, 30], [898, 214, 13, 14]],
  [[856, 420, 62, 42], [906, 450, 22, 18]],
];
const blobs = (dx, color) => LANDS.flat().map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx + dx}" ry="${ry + dx}" fill="${color}"/>`).join('');

const hill = ([x, y]) => `<path d="M${x - 16} ${y + 6} Q${x} ${y - 16} ${x + 16} ${y + 6} Z" fill="#7cb342" opacity=".8"/>`;
const tree = ([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#558b2f"/><rect x="${x - 1.5}" y="${y + 6}" width="3" height="6" fill="#6d4c41"/>`;
const wave = ([x, y]) => `<path d="M${x} ${y} q8 -6 16 0 t16 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>`;
const cloud = ([x, y]) => `<g fill="#fff" opacity=".85"><ellipse cx="${x}" cy="${y}" rx="34" ry="12"/><ellipse cx="${x + 14}" cy="${y - 9}" rx="18" ry="12"/><ellipse cx="${x - 12}" cy="${y - 5}" rx="13" ry="9"/></g>`;

const MAP = `<svg class="ft-map-art" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
  <defs><linearGradient id="ft-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#81d4fa"/><stop offset="1" stop-color="#29b6f6"/></linearGradient></defs>
  <rect width="1000" height="600" fill="url(#ft-sea)"/>
  ${[[60, 300], [140, 420], [420, 260], [400, 470], [700, 420], [960, 330], [640, 520], [200, 540], [940, 90], [80, 60]].map(wave).join('')}
  ${blobs(8, '#ffe082')}${blobs(0, '#9ccc65')}
  ${[[220, 160], [520, 300], [740, 150], [300, 360], [860, 410], [650, 210]].map(hill).join('')}
  ${[[180, 200], [330, 330], [300, 390], [560, 360], [780, 260], [690, 120]].map(tree).join('')}
  <ellipse cx="500" cy="-6" rx="560" ry="30" fill="#fff"/>
  <path d="M60 600 Q120 560 240 568 Q380 548 500 558 Q640 546 760 566 Q880 556 940 600 Z" fill="#fff"/>
  ${[[120, 250], [620, 70], [860, 300], [460, 400]].map(cloud).join('')}
</svg>`;

export const mapArt = () => MAP;

/** A route: a quadratic curve from a to b (map units) that arcs up a little. */
export function makeRoute(a, b) {
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  const c = { x: (a.x + b.x) / 2, y: Math.max(20, Math.min(a.y, b.y) - d * 0.22) };
  const at = (t) => ({
    x: (1 - t) ** 2 * a.x + 2 * (1 - t) * t * c.x + t ** 2 * b.x,
    y: (1 - t) ** 2 * a.y + 2 * (1 - t) * t * c.y + t ** 2 * b.y,
  });
  const path = `M${a.x} ${a.y} Q${c.x} ${c.y} ${b.x} ${b.y}`;
  /** The heading at t: { dx, dy } in map units. */
  const dir = (t) => ({ dx: 2 * (1 - t) * (c.x - a.x) + 2 * t * (b.x - c.x), dy: 2 * (1 - t) * (c.y - a.y) + 2 * t * (b.y - c.y) });
  return { a, b, at, dir, path };
}

/** Map units → % of the map (for left / top). */
export const pct = (p) => ({ left: `${p.x / 10}%`, top: `${p.y / 6}%` });

/** Map units ↔ screen points, for a map element. */
export function screenOf(map) {
  const r = () => map.getBoundingClientRect();
  return {
    toScreen: (p) => { const b = r(); return { x: b.left + (p.x / 1000) * b.width, y: b.top + (p.y / 600) * b.height }; },
    toMap: (p) => { const b = r(); return { x: ((p.x - b.left) / b.width) * 1000, y: ((p.y - b.top) / b.height) * 600 }; },
    /** Distance in screen pixels between two map points. */
    px: (p, q) => { const b = r(); return Math.hypot(((p.x - q.x) / 1000) * b.width, ((p.y - q.y) / 600) * b.height); },
  };
}

/** The route point nearest to m (map units) → { t, p }. */
export function nearestOn(route, m, px, from = 0) {
  let best = { t: from, d: Infinity };
  for (let i = 0; i <= 80; i++) {
    const t = from + ((1 - from) * i) / 80;
    const d = px(route.at(t), m);
    if (d < best.d) best = { t, d };
  }
  return best;
}
