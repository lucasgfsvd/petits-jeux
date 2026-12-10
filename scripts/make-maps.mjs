// Builds the geography game's maps (js/data/maps/*.js) from Natural Earth
// (public domain, https://www.naturalearthdata.com): 1:50m admin-0 countries
// for Europe, 1:50m admin-1 states for the United States. Run once, by hand:
//   node scripts/make-maps.mjs <ne_50m_admin_0_countries.geojson> <ne_50m_admin_1_states_provinces.geojson>
//     <ne_50m_admin_0_countries_lakes.geojson>
// (GeoJSON from https://github.com/nvkelso/natural-earth-vector, folder geojson/).
// Projects (Europe: Lambert azimuthal equal-area at 10°E 52°N; the US: Albers,
// Alaska and Hawaii as insets), simplifies the shared borders once so
// neighbours still meet, rounds to whole units and writes compact rings.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const [countriesFile, statesFile, lakesFile] = process.argv.slice(2);
const out = new URL('../js/data/maps/', import.meta.url).pathname;
const rad = Math.PI / 180;

function laea(lon0, lat0) {
  const s0 = Math.sin(lat0 * rad), c0 = Math.cos(lat0 * rad);
  return ([lon, lat]) => {
    const l = (lon - lon0) * rad, s = Math.sin(lat * rad), c = Math.cos(lat * rad);
    const k = Math.sqrt(2 / (1 + s0 * s + c0 * c * Math.cos(l)));
    return [k * c * Math.sin(l), k * (c0 * s - s0 * c * Math.cos(l))];
  };
}
function albers(lon0, lat0, p1, p2) {
  const n = (Math.sin(p1 * rad) + Math.sin(p2 * rad)) / 2;
  const C = Math.cos(p1 * rad) ** 2 + 2 * n * Math.sin(p1 * rad);
  const rho = (lat) => Math.sqrt(C - 2 * n * Math.sin(lat * rad)) / n;
  const r0 = rho(lat0);
  return ([lon, lat]) => {
    const t = n * ((lon > 0 ? lon - 360 : lon) - lon0) * rad;
    return [rho(lat) * Math.sin(t), r0 - rho(lat) * Math.cos(t)];
  };
}

const ringsOf = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).flatMap((poly) => poly.map((r) => r.slice(0, -1)));
const area = (r) => r.reduce((a, p, i) => { const q = r[(i + 1) % r.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;

function segDist(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)) : 0;
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}
function dp(pts, tol) {
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let best = -1, bi = -1;
    for (let i = a + 1; i < b; i++) { const d = segDist(pts[i], pts[a], pts[b]); if (d > best) { best = d; bi = i; } }
    if (best > tol) { keep[bi] = 1; stack.push([a, bi], [bi, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}

/**
 * shapes: [{ id, rings: [[[lon, lat]…]…], proj }] → [{ id, rings: [[x, y]…] }]
 * in output units. Borders shared by two shapes are cut at the same vertices
 * and simplified once, so neighbours keep meeting.
 */
function build(shapes, { tol, minArea, clip }) {
  const owners = new Map();
  shapes.forEach((s, si) => s.rings.forEach((r) => r.forEach((p) => {
    const k = `${p[0]},${p[1]}`;
    if (!owners.has(k)) owners.set(k, new Set());
    owners.get(k).add(si);
  })));
  const sig = (p) => [...owners.get(`${p[0]},${p[1]}`)].sort().join();
  const key = (p) => `${p[0]},${p[1]}`;
  return shapes.map((s) => {
    const rings = [];
    for (const r of s.rings) {
      const xy = r.map(s.proj);
      if (clip && xy.every(([x, y]) => x < clip[0] || x > clip[2] || y < clip[1] || y > clip[3])) continue;
      const n = r.length;
      const junc = [];
      for (let i = 0; i < n; i++) if (sig(r[i]) !== sig(r[(i + n - 1) % n]) || sig(r[i]) !== sig(r[(i + 1) % n])) junc.push(i);
      if (!junc.length) junc.push(0);
      const kept = [];
      junc.forEach((j, k) => {
        const end = k + 1 < junc.length ? junc[k + 1] : junc[0] + n;
        let idx = [];
        for (let i = j; i <= end; i++) idx.push(i % n);
        const flip = key(r[idx[0]]) > key(r[idx[idx.length - 1]]);
        if (flip) idx.reverse();
        let arc = dp(idx.map((i) => ({ 0: xy[i][0], 1: xy[i][1], i })), tol).map((p) => p.i);
        if (flip) arc.reverse();
        kept.push(...arc.slice(0, -1));
      });
      let pts = kept.map((i) => xy[i]);
      if (clip) pts = pts.map(([x, y]) => [Math.min(clip[2] + 20, Math.max(clip[0] - 20, x)), Math.min(clip[3] + 20, Math.max(clip[1] - 20, y))]);
      pts = pts.map(([x, y]) => [Math.round(x), Math.round(y)]).filter((p, i, a) => i === 0 || p[0] !== a[i - 1][0] || p[1] !== a[i - 1][1]);
      if (pts.length > 2 && Math.abs(area(pts)) >= minArea) rings.push(pts);
    }
    return { id: s.id, rings };
  }).filter((s) => s.rings.length);
}

/** The point deepest inside the shape's biggest ring, and how deep (units). */
function pole(rings) {
  const big = rings.reduce((a, r) => (Math.abs(area(r)) > Math.abs(area(a)) ? r : a));
  const inside = (p) => rings.reduce((c, r) => r.reduce((cc, a, i) => {
    const b = r[(i + 1) % r.length];
    return (a[1] > p[1]) !== (b[1] > p[1]) && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0] ? !cc : cc;
  }, c), false);
  const depth = (p) => (inside(p) ? Math.min(...rings.flatMap((r) => r.map((a, i) => segDist(p, a, r[(i + 1) % r.length])))) : -1);
  const xs = big.map((p) => p[0]), ys = big.map((p) => p[1]);
  let box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  let best = { p: big[0], d: -1 };
  for (let pass = 0; pass < 4; pass++) {
    const sx = (box[2] - box[0]) / 24, sy = (box[3] - box[1]) / 24;
    for (let i = 0; i <= 24; i++) for (let j = 0; j <= 24; j++) {
      const p = [box[0] + i * sx, box[1] + j * sy];
      const d = depth(p);
      if (d > best.d) best = { p, d };
    }
    box = [best.p[0] - 2 * sx, best.p[1] - 2 * sy, best.p[0] + 2 * sx, best.p[1] + 2 * sy];
  }
  return { lx: Math.round(best.p[0]), ly: Math.round(best.p[1]), r: Math.max(0, Math.round(best.d)) };
}

function write(file, name, about, w, h, shapes) {
  const lines = shapes.map((s) => {
    const p = s.rings.map((r) => r.map((q) => q.join(' ')).join(' ')).join('|');
    const { lx, ly, r } = pole(s.rings);
    return `  { id: '${s.id}', lx: ${lx}, ly: ${ly}, r: ${r}, p: '${p}' },`;
  });
  writeFileSync(`${out}${file}`, `${about}\n// Generated by scripts/make-maps.mjs: rings 'x y x y …' (whole units), '|' between\n// rings; lx, ly: the point deepest inside, r: how deep (both in units).\nexport const ${name} = { w: ${w}, h: ${h}, shapes: [\n${lines.join('\n')}\n] };\n`);
  console.log(file, shapes.length, 'shapes', shapes.reduce((a, s) => a + s.rings.flat().length, 0), 'points');
}

// ---- Europe -------------------------------------------------------------
const SKIP = new Set(['VA', 'SM', 'MC', 'AD', 'LI', 'JE', 'GG', 'IM', 'AX', 'FO', 'MT']);
const AROUND = new Set(['TR', 'MA', 'DZ', 'TN', 'LY', 'EG', 'CY', 'SY', 'LB', 'IL', 'PS', 'JO', 'IQ', 'IR', 'GE', 'AM', 'AZ', 'KZ', 'GL']);
const world = JSON.parse(readFileSync(countriesFile, 'utf8')).features;
const eu = world.filter((f) => { const a = f.properties.ISO_A2_EH; return !SKIP.has(a) && (f.properties.CONTINENT === 'Europe' || AROUND.has(a)); });
// Crimea with Ukraine, as on French and Japanese maps (internationally recognised borders)
const byId = (a) => eu.find((f) => f.properties.ISO_A2_EH === a).geometry;
const [ru, ua] = [byId('RU'), byId('UA')];
const crimea = (poly) => poly[0].every(([x, y]) => x > 32 && x < 37 && y > 44 && y < 46.5);
ua.coordinates.push(...ru.coordinates.filter(crimea));
ru.coordinates = ru.coordinates.filter((p) => !crimea(p));
const pe = laea(10, 52);
// crop (lon/lat → unit box): Iceland and Portugal to the west, all of Ukraine to the east
const E = { x0: pe([-25, 63])[0], x1: pe([47, 51])[0], y0: -pe([25, 71.5])[1], y1: -pe([10, 34.5])[1] };
const es = 1000 / (E.x1 - E.x0);
const projE = (p) => { const [x, y] = pe(p); return [(x - E.x0) * es, (-y - E.y0) * es]; };
const EH = Math.round((E.y1 - E.y0) * es);
const euShapes = build(eu.map((f) => ({ id: f.properties.ISO_A2_EH, rings: ringsOf(f.geometry), proj: projE })), { tol: 1, minArea: 25, clip: [0, 0, 1000, EH] });
mkdirSync(out, { recursive: true });
write('europe.js', 'EUROPE', '// Europe, countries (and the land around it, never asked): Natural Earth 1:50m\n// admin-0, public domain.', 1000, EH, euShapes);

// ---- The United States --------------------------------------------------
const st = JSON.parse(readFileSync(statesFile, 'utf8')).features.filter((f) => f.properties.adm0_a3 === 'USA' && f.properties.postal !== 'DC');
const pu = albers(-96, 37.5, 29.5, 45.5);
const lower = st.filter((f) => !['AK', 'HI'].includes(f.properties.postal));
const xy48 = lower.flatMap((f) => ringsOf(f.geometry).flat().map(pu));
const U = { x0: Math.min(...xy48.map((p) => p[0])), x1: Math.max(...xy48.map((p) => p[0])), y0: Math.min(...xy48.map((p) => -p[1])), y1: Math.max(...xy48.map((p) => -p[1])) };
const us = 940 / (U.x1 - U.x0);
const proj48 = (p) => { const [x, y] = pu(p); return [30 + (x - U.x0) * us, 30 + (-y - U.y0) * us]; };
const H48 = 60 + (U.y1 - U.y0) * us;
const pak = albers(-154, 50, 55, 65), phi = albers(-157, 3, 8, 18);
// an inset: scaled, its bottom-left corner at (x, bottom)
const inset = (rings, base, scale, x, bottom) => {
  const pts = rings.flat().map(base);
  const mx = Math.min(...pts.map((p) => p[0])), my = Math.min(...pts.map((p) => -p[1])), My = Math.max(...pts.map((p) => -p[1]));
  const y = bottom - (My - my) * us * scale;
  return (p) => { const [px, py] = base(p); return [x + (px - mx) * us * scale, y + (-py - my) * us * scale]; };
};
const shapesUS = st.map((f) => {
  const id = f.properties.postal;
  // Hawaii: the eight main islands only (the small north-western ones lie far off)
  const rings = ringsOf(f.geometry).filter((r) => id !== 'HI' || r.every((p) => p[0] > -161));
  const proj = id === 'AK' ? inset(rings, pak, 0.36, 20, H48 - 10) : id === 'HI' ? inset(rings, phi, 1.15, 272, H48 - 5) : proj48;
  return { id, rings, proj };
});
const UH = Math.round(Math.max(...shapesUS.flatMap((s) => s.rings.flat().map((r) => s.proj(r)[1])))) + 20;
// Canada and Mexico around them (admin-0 with the Great Lakes cut out), never asked
const lakes = JSON.parse(readFileSync(lakesFile, 'utf8')).features;
const near = ['CA', 'MX'].map((a) => lakes.find((f) => f.properties.ISO_A2_EH === a)).map((f) => ({ id: f.properties.ADM0_A3, rings: ringsOf(f.geometry), proj: proj48 }));
const usBuilt = [...build(near, { tol: 1.5, minArea: 30, clip: [0, 0, 1000, UH] }), ...build(shapesUS, { tol: 1, minArea: 12 })];
write('us.js', 'US', '// The United States, states (Alaska and Hawaii as insets): Natural Earth 1:50m\n// admin-1; Canada and Mexico (CAN, MEX) from 1:50m admin-0 with lakes. Public domain.', 1000, UH, usBuilt);
