// Geography: real maps of Europe (countries) and the United States (states),
// for the big world. "Où est l'Espagne ?" — the place's shape and flag are in
// the bubble, the child touches it on the map, it lifts, colours in and
// something funny pops out of it (France: a cat in a beret and a croissant).
// A wrong touch names the place touched and it wiggles; the sea splashes.
// Second way to play (corner button): the puzzle, carry each place from the
// tray to its empty outline. Europe and the US take turns; levels zoom into
// regions, so smaller places become big enough to ask (js/data/maps/views.js).
import { h } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { playWay } from '../core/modes.js';
import { speakable } from '../core/spoken.js';
import { LEVELS } from '../data/maps/views.js';
import { geoPhrase, geoWord } from '../data/phrases-geo.js';
import { findRound } from './geo/find.js';
import { puzzleRound } from './geo/puzzle.js';

useStyle('geo', `
.geo-wrap { position: absolute; inset: 8px 16px calc(var(--safe-bottom) + 16px); }
.geo-badge { position: absolute; right: 10px; bottom: 10px; z-index: 6; width: 88px; height: 88px; border-radius: 26px; background: #fffdf7;
  box-shadow: var(--shadow); display: grid; place-items: center; font-size: 56px; line-height: 1; }
`);

const WAYS = [
  { id: 'find', pic: '👆', tile: '👆🗺️', name: geoWord('findWay') },
  { id: 'puzzle', pic: '🧩', tile: '🧩🗺️', name: geoWord('puzzleWay') },
];

export async function round(ctx) {
  const way = playWay(ctx, WAYS, { tile: (m) => m.tile });
  const st = (ctx._geo ||= { n: 0, asked: [] });
  const L = LEVELS[Math.min(ctx.level, LEVELS.length - 1)];
  const mapKey = st.n % 2 ? 'us' : 'eu';
  const views = L[mapKey];
  const view = views[Math.floor(st.n / 2) % views.length];
  st.n += 1;
  const holder = h('div', { class: 'geo-wrap' });
  ctx.stage.append(holder);
  const badge = speakable(h('div', { class: 'geo-badge' }, mapKey === 'eu' ? '🇪🇺' : '🇺🇸'), geoPhrase(mapKey === 'eu' ? 'europe' : 'usa'));
  const opts = { mapKey, view, depth: L.depth, badge };
  if (way.id === 'puzzle') await puzzleRound(ctx, holder, opts);
  else await findRound(ctx, holder, opts);
}
