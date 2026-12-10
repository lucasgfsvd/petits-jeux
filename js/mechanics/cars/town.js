// Draws the car town: grass, roads with a roundabout, the river and its
// bridges, the railway (a train loops on it by itself), the runway (the
// plane takes off when touched), buildings that say their name, scenery,
// street lamps and the night sky (lit by the class .night, cars/night.js).
import { h, flash } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { honk } from '../../core/horns.js';
import { word } from '../../core/i18n.js';
import { phrase } from '../../data/phrases.js';
import { ROADS, BUILDINGS, DECOR, vehicleWord } from '../../data/town.js';
import { drawNightThings } from './night.js';

const ROAD = 7; // road width, % of the town's height (horizontal) / width (vertical)

useStyle('cars-town', `
.town { position: relative; flex: 1; align-self: stretch; border-radius: 24px; overflow: hidden; background: #8bc34a; box-shadow: var(--shadow); }
.town > * { position: absolute; }
.t-river { top: 0; bottom: 0; background: repeating-linear-gradient(170deg, #4fc3f7 0 18px, #29b6f6 18px 36px); }
.t-road { background: #78909c; }
.t-road.h::after, .t-road.v::after { content: ''; position: absolute; }
.t-road.h::after { left: 0; right: 0; top: 50%; border-top: 3px dashed #fff; }
.t-road.v::after { top: 0; bottom: 0; left: 50%; border-left: 3px dashed #fff; }
.t-rail { background: #8d6e63; }
.t-round { width: clamp(80px, 16vmin, 140px); aspect-ratio: 1; border-radius: 50%; transform: translate(-50%, -50%);
  background: radial-gradient(#66bb6a 0 34%, #78909c 35% 100%); }
.t-bridge { border-top: 5px solid #5d4037; border-bottom: 5px solid #5d4037; }
.t-runway { background: #455a64; border-radius: 8px; }
.t-runway::after { content: ''; position: absolute; left: 6%; right: 6%; top: 50%; border-top: 4px dashed #fff; }
.t-track { left: 0; right: 0; height: 3.5%; background: repeating-linear-gradient(90deg, #6d4c41 0 6px, transparent 6px 18px), linear-gradient(#9e9e9e 0 15%, transparent 15% 85%, #9e9e9e 85%); }
.t-bld, .t-deco, .t-train, .t-plane { transform: translate(-50%, -50%); line-height: 1; }
.t-bld { font-size: clamp(40px, 8vmin, 72px); padding: 2px; min-width: 88px; min-height: 88px; display: grid; place-items: center; }
.t-bld .bd, .roam .bd { position: absolute; right: -6px; bottom: -4px; font-size: .45em; }
.t-deco { font-size: clamp(28px, 5.5vmin, 52px); pointer-events: none; }
.t-train { font-size: clamp(34px, 6.5vmin, 60px); white-space: nowrap; min-height: 88px; display: grid; place-items: center; animation: t-train 18s linear infinite; z-index: 3; }
@keyframes t-train { from { left: 115%; } to { left: -20%; } }
.t-plane { font-size: clamp(44px, 8vmin, 76px); z-index: 4; min-width: 88px; min-height: 88px; display: grid; place-items: center; }
.t-plane span { display: block; transform: rotate(45deg); }
.t-bld.pulse, .town .pulse { animation: t-pulse 1s ease-in-out infinite; }
@keyframes t-pulse { 50% { filter: drop-shadow(0 0 14px #ffeb3b) drop-shadow(0 0 6px #ff9800); transform: translate(-50%, -50%) scale(1.15); } }
`);

const pct = (n) => `${n}%`;

function roads(town) {
  const r = ROADS;
  town.append(h('div', { class: 't-river', style: { left: pct(r.river.from), width: pct(r.river.to - r.river.from) } }));
  for (const a of r.h) {
    town.append(h('div', { class: 't-road h', style: { left: pct(a.from), width: pct(a.to - a.from), top: pct(a.y - ROAD / 2), height: pct(ROAD) } }));
    town.append(h('div', { class: 't-bridge', style: { left: pct(r.river.from - 1), width: pct(r.river.to - r.river.from + 2), top: pct(a.y - ROAD / 2 - 1), height: pct(ROAD + 2) } }));
  }
  for (const a of r.v) {
    town.append(h('div', { class: 't-road v', style: { top: pct(a.from), height: pct(a.to - a.from), left: pct(a.x - 3), width: '6%' } }));
  }
  town.append(h('div', { class: 't-round', style: { left: pct(r.roundabout.x), top: pct(r.roundabout.y) } }));
  const w = r.runway;
  town.append(h('div', { class: 't-runway', style: { left: pct(w.left), width: pct(w.right - w.left), top: pct(w.top), height: pct(w.bottom - w.top) } }));
  town.append(h('div', { class: 't-track', style: { top: pct(r.railway.y - 1.75) } }));
}

/** A thing that honks and says its name when touched (the train, the plane). */
function special(ctx, cls, e, x, y, id, onTap) {
  const el = h('button', { class: cls, 'data-tap': '', style: { left: pct(x), top: pct(y) } }, h('span', {}, e));
  el.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    const ms = honk(id);
    onTap?.(el);
    setTimeout(() => ctx.say(phrase('itIs', word(vehicleWord(id)))), ms + 100);
  });
  return el;
}

function takeOff(el) {
  if (el.dataset.flying) return;
  el.dataset.flying = '1';
  const fly = el.animate([
    { transform: 'translate(-50%, -50%)' },
    { transform: 'translate(calc(-50% + 22vw), -50%)', offset: 0.45 },
    { transform: 'translate(calc(-50% + 40vw), -260%) scale(.6)', opacity: 0 },
  ], { duration: 2600, easing: 'ease-in' });
  fly.onfinish = () => {
    el.animate([
      { transform: 'translate(calc(-50% - 30vw), -300%) scale(.6)', opacity: 0 },
      { transform: 'translate(-50%, -50%)', opacity: 1 },
    ], { duration: 2400, delay: 1500, easing: 'ease-out', fill: 'backwards' }).onfinish = () => { delete el.dataset.flying; };
  };
}

/** Draw the town into ctx.stage; returns { el, layer, buildings: Map id → element }. */
export function drawTown(ctx) {
  const town = h('div', { class: 'town' });
  roads(town);
  drawNightThings(town);
  const buildings = new Map();
  for (const b of BUILDINGS) {
    const el = h('button', { class: 't-bld', 'data-tap': '', style: { left: pct(b.x), top: pct(b.y) } }, b.e,
      b.badge ? h('span', { class: 'bd' }, b.badge) : null);
    el.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      flash(el, 'tapped', 500);
      ctx.say(phrase('itIs', word(b.word)));
    });
    el.dataset.building = b.id;
    buildings.set(b.id, { ...b, el });
    town.append(el);
  }
  DECOR.forEach(([e, x, y]) => town.append(h('span', { class: 't-deco', style: { left: pct(x), top: pct(y) } }, e)));
  town.append(special(ctx, 't-train', '🚂🚃🚃', 110, ROADS.railway.y, 'train'));
  const w = ROADS.runway;
  town.append(special(ctx, 't-plane', '✈️', w.left + 3, (w.top + w.bottom) / 2, 'plane', takeOff));
  const layer = h('div', { style: { inset: 0, pointerEvents: 'none', zIndex: 20 } });
  town.append(layer);
  ctx.stage.append(town);
  return { el: town, layer, buildings };
}
