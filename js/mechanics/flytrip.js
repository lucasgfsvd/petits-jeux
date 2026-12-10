// 🧳 My trip by plane: the child flies their own plane on a cartoon world map,
// the fox at the controls and friends waving from the windows. A round is one
// leg of the trip, from where the plane is parked (kept in the passport):
//   small world: tap the destination picture; the plane takes off, flies its
//     curved dotted route (clouds drift by, sometimes a looping), lands; the
//     host there says hello; a stamp thumps into the passport.
//   big world: two destinations, go to the one named; fly the plane along the
//     dotted line with a finger (things on the way: a cloud, a storm, birds,
//     a refuelling balloon); on arrival touch three things to discover (a
//     food, an animal, how people say hello there); then the stamp.
// Arriving far away can mean arriving at night: the pilot yawns.
import { h, sleep, shuffle } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { sfx } from '../core/sfx.js';
import { PLACES } from '../data/flytrip-places.js';
import { ftPhrase } from '../data/phrases-flytrip.js';
import { mapArt, makeRoute } from './flytrip/map.js';
import { placePic } from './flytrip/art.js';
import { makePlane, flyAlong, touchDown } from './flytrip/plane.js';
import { makeDest, drawRoute } from './flytrip/dest.js';
import { makePassport, parkedAt } from './flytrip/passport.js';
import { pilot } from './flytrip/pilot.js';
import { nightYawn, welcome, discover } from './flytrip/arrival.js';

useStyle('flytrip', `
.ft-map { position: relative; flex: 1; align-self: stretch; border-radius: 28px; overflow: hidden; box-shadow: var(--shadow); background: #4fc3f7; }
.ft-map-art { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.ft-drift { position: absolute; z-index: 8; font-size: clamp(90px, 16vmin, 140px); line-height: 1; pointer-events: none; opacity: .92;
  animation: ft-drift 3.2s linear forwards; }
@keyframes ft-drift { from { translate: 30vw 0; } to { translate: -130vw 0; } }
.ft-askpic { width: 80px; height: 80px; display: block; }
`);

const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/** The destination(s) of this leg: the one to reach first, then maybe another one far from it. */
function destinations(ctx, from, n) {
  const ok = PLACES.filter((p) => p.id !== from.id && far(p, from) > 220);
  const target = shuffle(ok.filter((p) => p.id !== ctx.last))[0] || ok[0];
  ctx.last = target.id;
  const other = shuffle(ok.filter((p) => p !== target && far(p, target) > 260))[0];
  return n > 1 && other ? [target, other] : [target];
}

/** A couple of big clouds drift across the map while the plane flies. */
function clouds(map) {
  [18, 58].forEach((y, i) => {
    const c = h('span', { class: 'ft-drift', style: { right: '0', top: `${y}%`, animationDelay: `${i * 0.9}s` } }, '☁️');
    map.append(c);
    setTimeout(() => c.remove(), 4400);
  });
}

/** The child picks the destination (the big world: the right one of two). */
function choose(ctx, map, plane, options, big) {
  const target = options[0];
  return new Promise((resolve) => {
    let chosen = null;
    const dests = shuffle(options).map((p) => makeDest(map, p, {
      withLabel: big,
      onTap(el) {
        if (chosen) { sfx.tap(); return; }
        if (p !== target) { ctx.wrong(el); ctx.say(ftPhrase('notThis', p)); return; }
        chosen = dests.find((d) => d.place === p);
        el.classList.remove('pulse');
        el.classList.add('chosen');
        sfx.good();
        dests.filter((d) => d !== chosen).forEach((d) => { d.el.classList.add('gone'); d.ring.remove(); setTimeout(() => d.el.remove(), 450); });
        resolve(chosen);
      },
    }));
    ctx.hintTarget = dests.find((d) => d.place === target).el;
    // the parked plane does a looping when touched
    plane.el.addEventListener('pointerdown', (e) => { if (!chosen) { e.preventDefault(); plane.loop(); } });
    const picture = h('span', { class: 'ft-askpic' }, placePic(target, '52px'));
    ctx.ask(() => ftPhrase(big ? 'askBig' : 'askSmall', target), { picture });
  });
}

export async function round(ctx) {
  const big = !!ctx.opts.big;
  const map = h('div', { class: 'ft-map', html: mapArt() });
  ctx.stage.append(map);
  const from = parkedAt();
  const plane = makePlane(map, from);
  const passport = makePassport(map, PLACES, (s) => ctx.say(s));
  const dest = await choose(ctx, map, plane, destinations(ctx, from, big ? 2 : 1), big);
  ctx.hintTarget = null;
  if (!ctx.alive) return;
  const to = dest.place;
  const route = makeRoute(from, to);
  const line = drawRoute(map, route);
  await sleep(350);
  if (big) {
    await pilot(ctx, map, plane, route, ctx.lv([1, 2, 2, 3, 3, 3]));
  } else {
    ctx.ask(() => ftPhrase('takeoff'));
    const loop = Math.random() < 0.5;
    if (loop) setTimeout(() => ctx.alive && ctx.say(ftPhrase('loop')), 1500);
    clouds(map);
    await flyAlong(plane, route, { loop, alive: () => ctx.alive });
  }
  if (!ctx.alive) return;
  dest.el.classList.add('gone');
  dest.ring.remove();
  line.remove();
  await touchDown(plane);
  await ctx.ask(() => ftPhrase('landed', to));
  if (!ctx.alive) return;
  if (Math.abs(to.x - from.x) > 350 && Math.random() < 0.5) await nightYawn(ctx, map, plane, to);
  const host = await welcome(ctx, map, to);
  if (big && ctx.alive) await discover(ctx, map, to);
  if (!ctx.alive) return;
  host.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' });
  await passport.stamp(ctx, to);
}
