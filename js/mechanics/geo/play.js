// What both ways of the geography game share: which places to ask, the
// picture of what is asked, a place found (it lifts, colours in, its funny
// things pop out) and the map answering every touch (a place says its name
// and wiggles, the sea splashes and a fish jumps).
import { h, shuffle, flash } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { word } from '../../core/i18n.js';
import { placeOf } from '../../data/geo-places.js';
import { geoPhrase } from '../../data/phrases-geo.js';
import { silhouette, BRIGHT } from './map.js';
import { popFun, popSea } from './pop.js';

useStyle('geo-play', `
.geo-ask { display: flex; align-items: center; gap: 6px; }
.geo-ask svg { width: 74px; height: 74px; }
`);

const seg = new Intl.Segmenter();

/** The name of a place, with its article: "l’Espagne", "le Texas". */
export const nameOf = (mapKey, id) => word(placeOf(mapKey, id));

/** What is asked, as pictures: the place's shape and its flag (a state: its funny thing). */
export function askPicture(mapKey, id) {
  const pl = placeOf(mapKey, id);
  const sign = mapKey === 'eu' ? pl.flag : [...seg.segment(pl.fun)][0]?.segment || pl.flag;
  return h('span', { class: 'geo-ask' }, silhouette(mapKey, id, '#ff7043'), h('span', { class: 'emo' }, sign));
}

/**
 * Which places to ask: deep enough for a fingertip at this zoom (the depth
 * gives way when too few are), not under the corner badge.
 */
export function choosePlaces(ctx, map, depth, n, badge) {
  const st = ctx._geo;
  const b = badge.getBoundingClientRect();
  const clear = (id) => { const p = map.screen(id); return !(p.x > b.left - 50 && p.x < b.right + 50 && p.y > b.top - 50 && p.y < b.bottom + 50); };
  let ids = [];
  for (let d = depth; d >= 10 && ids.length < n; d -= 4) ids = map.askable(d).filter(clear);
  // the view's own places first, the ones not asked lately first
  const own = ids.filter((id) => map.own(id));
  const order = (list) => [...shuffle(list.filter((id) => !st.asked.includes(id))), ...shuffle(list.filter((id) => st.asked.includes(id)))];
  const picked = [...order(own), ...order(ids.filter((id) => !map.own(id)))].slice(0, n);
  st.asked = [...picked, ...st.asked].slice(0, 16);
  return picked;
}

/** A place found: it lifts and colours in (its own bright colour, or fill), and its funny things pop out. */
export function colourIn(map, layer, mapKey, id, fill) {
  const path = map.path(id);
  const s = map.shapes.find((x) => x.id === id);
  path.classList.remove('hole');
  path.classList.add('found');
  path.style.fill = fill || BRIGHT[s.col];
  path.parentNode.append(path); // above its neighbours
  const size = Math.max(52, Math.min(96, s.r * map.scale * 1.3));
  popFun(layer, map.screen(id), placeOf(mapKey, id), size);
}

/**
 * Every touch on the map answers: onPlace(id) → true when the game took it
 * (the right place); else the place says its name and wiggles (onMiss), or
 * the sea splashes. Returns the listener's remover.
 */
export function touchMap(ctx, map, layer, mapKey, { onPlace = () => false, onMiss = () => {} } = {}) {
  const touch = async (e) => {
    if (!ctx.alive) return;
    e.preventDefault();
    const pt = { x: e.clientX, y: e.clientY };
    const id = map.hit(pt);
    if (!id) {
      popSea(layer, pt);
      ctx.say(geoPhrase('sea'));
      return;
    }
    if (onPlace(id)) return;
    flash(map.path(id), 'wig', 520);
    onMiss(id);
    await ctx.say(geoPhrase('name', nameOf(mapKey, id)));
    if (ctx.alive) ctx.repeat();
  };
  map.el.addEventListener('pointerdown', touch);
  return () => map.el.removeEventListener('pointerdown', touch);
}
