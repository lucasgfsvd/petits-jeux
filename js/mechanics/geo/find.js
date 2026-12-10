// The geography game's first way: "Où est l'Espagne ?" — touch it on the map.
// A ring sits on the asked place (invisible until the hint makes it glow): it
// is ctx.hintTarget, so the showing hand taps there. A few finds per round.
import { h, sleep } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { geoPhrase } from '../../data/phrases-geo.js';
import { drawMap } from './map.js';
import { popLayer } from './pop.js';
import { askPicture, nameOf, choosePlaces, colourIn, touchMap } from './play.js';

useStyle('geo-find', `
.geo-spot { position: absolute; width: 96px; height: 96px; margin: -48px 0 0 -48px; border-radius: 50%; pointer-events: none; z-index: 4; }
.geo-spot.hint { border: 6px solid #ffca28; }
`);

/** Put the ring on a place (screen point → inside the holder). */
function placeSpot(spot, holder, p) {
  const r = holder.getBoundingClientRect();
  spot.style.left = `${p.x - r.left}px`;
  spot.style.top = `${p.y - r.top}px`;
}

export async function findRound(ctx, holder, { mapKey, view, depth, badge }) {
  ctx.how = null; // a puzzle round before may have set it
  const map = drawMap(holder, mapKey, view);
  const layer = popLayer(holder);
  const spot = h('div', { class: 'geo-spot' });
  holder.append(spot, badge);
  const ids = choosePlaces(ctx, map, depth, ctx.lv(ctx.opts.finds || [2, 2, 3, 3, 3, 4]), badge);

  let current = null; // { id, resolve }
  const stopTouch = touchMap(ctx, map, layer, mapKey, {
    onPlace(id) {
      if (!current || id !== current.id) return false;
      const { resolve } = current;
      current = null;
      colourIn(map, layer, mapKey, id);
      ctx.hintTarget = null;
      (async () => {
        await ctx.say(geoPhrase('name', nameOf(mapKey, id)));
        await ctx.right(null);
        resolve();
      })();
      return true;
    },
    onMiss() { if (current) ctx.wrong(null); },
  });

  for (const id of ids) {
    if (!ctx.alive) break;
    placeSpot(spot, holder, map.screen(id));
    spot.dataset.id = id;
    ctx.hintTarget = spot;
    ctx.misses = 0;
    await new Promise((resolve) => {
      current = { id, resolve };
      ctx.ask(() => geoPhrase('where', nameOf(mapKey, id)), { picture: askPicture(mapKey, id) });
    });
    await sleep(700);
  }
  await sleep(900); // the last funny thing finishes
  stopTouch();
}
