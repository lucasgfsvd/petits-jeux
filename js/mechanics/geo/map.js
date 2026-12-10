// Draws one view of a map (js/data/maps/views.js) to fill a box, and answers
// "which place is under this finger?" — the place itself, else the nearest
// one within a fingertip, else the sea. Drawn once per round: no per-frame work.
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { MAPS } from '../../data/maps/views.js';
import { placeOf } from '../../data/geo-places.js';
import { shapesOf, inside, edgeDistance, boxOf } from './shapes.js';

const NS = 'http://www.w3.org/2000/svg';
export const PALE = ['#ffe0b2', '#c8e6c9', '#bbdefb', '#f8bbd0', '#fff59d', '#d1c4e9'];
export const BRIGHT = ['#ff9800', '#43a047', '#1e88e5', '#ec407a', '#fbc02d', '#8e5cd9'];
const REACH = 46; // px: a touch this close to a place still means it

useStyle('geo-map', `
.geo-map { position: absolute; inset: 0; border-radius: 28px; overflow: hidden; box-shadow: var(--shadow); touch-action: none; }
.geo-map svg { display: block; width: 100%; height: 100%; }
.geo-land { stroke: #fff; stroke-width: 1.6px; vector-effect: non-scaling-stroke; stroke-linejoin: round;
  transform-box: fill-box; transform-origin: center; transition: fill .4s; }
.geo-land.around { fill: #e7dfcf; }
.geo-land.found { stroke: #5d4037; stroke-width: 2.4px; animation: geo-lift .9s ease-out; filter: drop-shadow(0 4px 4px rgba(0,0,0,.3)); }
.geo-land.wig { animation: geo-wig .5s ease-in-out; }
.geo-land.hole { fill: #fffdf7 !important; stroke: #6d4c41; stroke-width: 2.4px; stroke-dasharray: 6 5; }
.geo-frame { fill: #a7d8f5; stroke: #fff; stroke-width: 2px; stroke-dasharray: 8 6; vector-effect: non-scaling-stroke; }
@keyframes geo-lift { 0% { transform: scale(1); } 35% { transform: scale(1.18) translateY(-6%); } 100% { transform: scale(1); } }
@keyframes geo-wig { 25% { transform: rotate(-5deg); } 75% { transform: rotate(5deg); } }
`);

const svgEl = (tag, attrs) => {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
};

/** A place's shape alone, as a small picture (the bubble, the puzzle pieces). */
export function silhouette(mapKey, id, fill) {
  const s = shapesOf(MAPS[mapKey].data).find((x) => x.id === id);
  const [x0, y0, x1, y1] = s.box;
  const pad = Math.max(x1 - x0, y1 - y0) * 0.06;
  const svg = svgEl('svg', { viewBox: `${x0 - pad} ${y0 - pad} ${x1 - x0 + 2 * pad} ${y1 - y0 + 2 * pad}` });
  svg.append(svgEl('path', { d: s.d, fill, stroke: '#5d4037', 'stroke-width': Math.max(1, (x1 - x0) / 60), 'stroke-linejoin': 'round' }));
  return svg;
}

/**
 * Draw map mapKey ('eu'|'us') in holder, zoomed so the view's places fill it.
 * → { el, shapes, scale, path(id), screen(id) → {x, y}, hit(point) → id | null, askable(depth) → ids }
 */
export function drawMap(holder, mapKey, view) {
  const M = MAPS[mapKey];
  const shapes = shapesOf(M.data);
  const want = M.views[view] || [];
  const inView = want.length ? shapes.filter((s) => want.includes(s.id)) : shapes.filter((s) => !placeOf(mapKey, s.id)?.around);
  const [bx0, by0, bx1, by1] = boxOf(inView);
  const { width: W, height: H } = holder.getBoundingClientRect();
  const pad = 0.05 * Math.max(bx1 - bx0, by1 - by0);
  const scale = Math.min(W / (bx1 - bx0 + 2 * pad), H / (by1 - by0 + 2 * pad));
  // the window on the map: around the view, slid (or narrowed) to stay on the drawn map
  const fit = (c, len, max) => (len >= max ? [0, max] : [Math.min(Math.max(c - len / 2, 0), max - len), len]);
  const [vx, vw] = fit((bx0 + bx1) / 2, W / scale, M.data.w);
  const [vy, vh] = fit((by0 + by1) / 2, H / scale, M.data.h);
  const vb = [vx, vy, vw, vh];

  const svg = svgEl('svg', { viewBox: vb.join(' '), preserveAspectRatio: 'xMidYMid meet' });
  svg.append(svgEl('rect', { x: vb[0] - 10, y: vb[1] - 10, width: vw + 20, height: vh + 20, fill: '#9fd4f3' }));
  const land = svgEl('g', {});
  const paths = new Map();
  const around = (s) => !!placeOf(mapKey, s.id)?.around;
  const drawLand = (s) => {
    const p = svgEl('path', { d: s.d, class: `geo-land${around(s) ? ' around' : ''}`, 'data-id': s.id });
    if (!around(s)) p.style.fill = PALE[s.col];
    land.append(p);
    paths.set(s.id, p);
  };
  shapes.filter(around).forEach(drawLand); // the land around first, the insets' frames over it
  svg.append(land);
  const frames = M.insets.map((id) => {
    const s = shapes.find((x) => x.id === id);
    const p = 10;
    const f = svgEl('rect', { class: 'geo-frame', x: s.box[0] - p, y: s.box[1] - p, width: s.box[2] - s.box[0] + 2 * p, height: s.box[3] - s.box[1] + 2 * p, rx: 14 });
    land.append(f);
    return { id, box: [s.box[0] - p, s.box[1] - p, s.box[2] + p, s.box[3] + p] };
  });
  shapes.filter((s) => !around(s)).forEach(drawLand);
  // every touch on the map answers itself (play.js touchMap): no shell ripple
  const el = h('div', { class: 'geo-map', 'data-no-ripple': '', style: { width: `${vw * scale}px`, height: `${vh * scale}px`,
    left: `${(W - vw * scale) / 2}px`, top: `${(H - vh * scale) / 2}px`, right: 'auto', bottom: 'auto' } });
  el.append(svg);
  holder.append(el);

  const units = (pt) => {
    const r = svg.getBoundingClientRect();
    return [vb[0] + (pt.x - r.left) / scale, vb[1] + (pt.y - r.top) / scale];
  };
  const frameOf = (id) => frames.find((f) => f.id === id);
  // where a place is pointed at: its deepest point; an inset (Hawaii's islands): its frame's middle
  const spotOf = (s) => { const f = frameOf(s.id); return f ? [(f.box[0] + f.box[2]) / 2, (f.box[1] + f.box[3]) / 2] : [s.lx, s.ly]; };
  return {
    el,
    shapes,
    scale,
    path: (id) => paths.get(id),
    /** Where a place's deepest point is on screen. */
    screen(id) {
      const s = shapes.find((x) => x.id === id);
      const r = svg.getBoundingClientRect();
      const [x, y] = spotOf(s);
      return { x: r.left + (x - vb[0]) * scale, y: r.top + (y - vb[1]) * scale };
    },
    /** The place under (or a fingertip from) a screen point; null: the sea. */
    hit(pt) {
      const u = units(pt);
      const f = frames.find(({ box: b }) => u[0] >= b[0] && u[0] <= b[2] && u[1] >= b[1] && u[1] <= b[3]);
      const under = (lands) => lands.find((s) => inside(s, u))?.id;
      const hit = under(shapes.filter((s) => !around(s))) || f?.id || under(shapes.filter(around));
      if (hit) return hit;
      let best = null;
      let bd = REACH / scale;
      for (const s of shapes) {
        const d = edgeDistance(s, u);
        if (d < bd) { bd = d; best = s.id; }
      }
      return best;
    },
    /** Is this one of the places the view is about? */
    own: (id) => want.includes(id),
    /** Places a fingertip fits in (depth px from the border), whole on screen. */
    askable(depth) {
      const m = 40 / scale;
      return shapes.filter((s) => {
        const pl = placeOf(mapKey, s.id);
        if (!pl || pl.around) return false;
        const f = frameOf(s.id);
        const deep = f ? Math.min(f.box[2] - f.box[0], f.box[3] - f.box[1]) / 2 : s.r;
        const [x0, y0, x1, y1] = s.box;
        const tx = (x1 - x0) * 0.08;
        const ty = (y1 - y0) * 0.08;
        const whole = x0 > vb[0] - tx && x1 < vb[0] + vw + tx && y0 > vb[1] - ty && y1 < vb[1] + vh + ty;
        const [x, y] = spotOf(s);
        return whole && deep * scale >= depth && x > vb[0] + m && x < vb[0] + vw - m && y > vb[1] + m && y < vb[1] + vh - m;
      }).map((s) => s.id);
    },
  };
}
