// The geography game's second way: a map puzzle. Some places are empty
// outlines; their shapes wait in the tray. Carry one (drag, or tap it and
// tap the map) onto its outline: it fits, colours in and its funny things
// pop out. Dropped on another place, it slides back and that place says
// its name. Dragging is core/drag.js's draggable(), like every game.
import { h, shuffle, sleep } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { draggable } from '../../core/drag.js';
import { sfx } from '../../core/sfx.js';
import { placeOf } from '../../data/geo-places.js';
import { geoPhrase } from '../../data/phrases-geo.js';
import { drawMap, silhouette, BRIGHT } from './map.js';
import { popLayer } from './pop.js';
import { askPicture, nameOf, choosePlaces, colourIn, touchMap } from './play.js';

useStyle('geo-puzzle', `
.geo-mapbox { position: absolute; left: 0; top: 0; bottom: 0; right: 186px; }
.geo-tray { position: absolute; right: 0; top: 0; bottom: 0; width: 172px; border-radius: 28px; background: #ffe2a8; box-shadow: inset 0 4px 10px rgba(121,85,72,.25);
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 8px 0; }
.geo-piece { position: relative; width: 140px; display: grid; place-items: center; border-radius: 22px; background: #fffdf7;
  box-shadow: 0 4px 0 rgba(0,0,0,.12); }
.geo-piece .flag { position: absolute; right: 4px; bottom: 2px; font-size: 26px; line-height: 1; }
.geo-hole { position: absolute; width: 96px; height: 96px; margin: -48px 0 0 -48px; border-radius: 50%; pointer-events: none; z-index: 4; }
`);

const sized = (svg, w, ht) => Object.assign(svg.style, { width: `${w}px`, height: `${ht}px` }) && svg;

export async function puzzleRound(ctx, holder, { mapKey, view, depth, badge }) {
  const box = h('div', { class: 'geo-mapbox' });
  const tray = h('div', { class: 'geo-tray' });
  holder.append(box, tray);
  const map = drawMap(box, mapKey, view);
  const layer = popLayer(box);
  box.append(badge);
  const ids = choosePlaces(ctx, map, depth, ctx.lv(ctx.opts.pieces || [2, 3, 3, 4, 4, 5]), badge);
  const tall = Math.max(88, Math.min(116, (tray.getBoundingClientRect().height - 20 - 10 * ids.length) / ids.length));
  const boxR = box.getBoundingClientRect();
  const holes = new Map();
  for (const id of ids) {
    map.path(id).classList.add('hole');
    const p = map.screen(id);
    const hole = h('div', { class: 'geo-hole', 'data-id': id, style: { left: `${p.x - boxR.left}px`, top: `${p.y - boxR.top}px` } });
    box.append(hole);
    holes.set(id, hole);
  }
  const shape = (id) => map.shapes.find((s) => s.id === id);
  const fill = (id) => BRIGHT[(ids.indexOf(id) + ctx._geo.n) % BRIGHT.length]; // no two pieces alike
  const pieces = shuffle(ids).map((id) => h('div', { class: 'geo-piece', 'data-id': id, style: { height: `${tall}px` } },
    sized(silhouette(mapKey, id, fill(id)), 118, tall - 16), mapKey === 'eu' ? h('span', { class: 'flag' }, placeOf(mapKey, id).flag) : null));
  tray.append(...pieces);

  const left = () => pieces.filter((p) => p.isConnected);
  const askNext = () => {
    const next = left()[0];
    ctx.hintTarget = next || null;
    ctx.misses = 0;
    if (next) ctx.ask(() => geoPhrase('place', nameOf(mapKey, next.dataset.id)), { picture: askPicture(mapKey, next.dataset.id) });
  };
  ctx.how = () => ctx.hintTarget?.isConnected && { move: 'drag', from: ctx.hintTarget, to: holes.get(ctx.hintTarget.dataset.id) };
  const stopTouch = touchMap(ctx, map, layer, mapKey);

  await new Promise((resolve) => {
    for (const piece of pieces) {
      const id = piece.dataset.id;
      draggable(piece, {
        places: () => [...holes.values()],
        onStart: () => ctx.say(geoPhrase('name', nameOf(mapKey, id))), // lifted, it says its name
        onDrop: async (pt) => {
          const at = map.hit(pt);
          const p = map.screen(id);
          const near = Math.hypot(pt.x - p.x, pt.y - p.y) <= Math.max(60, shape(id).r * map.scale);
          if (at !== id && !(near && (!at || placeOf(mapKey, at)?.around))) {
            if (at) { ctx.wrong(null); ctx.say(geoPhrase('name', nameOf(mapKey, at))); }
            return false;
          }
          piece.remove();
          holes.get(id).remove();
          holes.delete(id);
          sfx.drop();
          colourIn(map, layer, mapKey, id, fill(id));
          await ctx.say(geoPhrase('name', nameOf(mapKey, id)));
          if (!left().length) { resolve(); return true; }
          askNext();
          return true;
        },
      });
    }
    askNext();
  });
  await ctx.right(null);
  await sleep(1200);
  stopTouch();
}
