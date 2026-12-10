// Big world: the child flies the plane along the dotted line with a finger
// (makeDraggable: carry it, or tap it and tap where it goes). Near the line
// the trip moves on; off it nothing goes wrong — the plane wobbles and glides
// back to the line when let go. Things on the way (things.js) happen when the
// plane flies into them. Resolves once the plane reaches the end of the line.
import { makeDraggable } from '../../core/grab.js';
import { ftPhrase } from '../../data/phrases-flytrip.js';
import { nearestOn, screenOf } from './map.js';
import { putThings } from './things.js';

const NEAR_PX = 120; // a finger this close to the line is "on it"
const ARRIVE_T = 0.9;

export function pilot(ctx, map, plane, route, nThings) {
  const scr = screenOf(map);
  const things = putThings(ctx, map, route, nThings);
  let progress = 0;
  let done = false;
  let last = null;
  plane.el.classList.remove('parked');
  plane.head(route.dir(0));

  // the hand: slide the plane along the rest of the line
  ctx.hintTarget = null;
  ctx.how = () => {
    if (done) return null;
    const pts = [scr.toScreen(route.at(progress))];
    for (let i = 1; i <= 8; i++) pts.push(scr.toScreen(route.at(progress + ((1 - progress) * i) / 8)));
    return { move: 'swipe', points: pts };
  };
  ctx.ask(() => ftPhrase('fly'), { picture: () => plane.el.querySelector('svg')?.cloneNode(true) });

  return new Promise((resolve) => {
    const arrive = () => {
      done = true;
      ctx.how = null;
      plane.el.classList.remove('off', 'back');
      plane.moveTo(route.b);
      plane.level();
      map.querySelectorAll('.ft-thing').forEach((t) => t.remove());
      resolve();
    };

    makeDraggable(plane.el, {
      area: map,
      enabled: () => !done && ctx.alive,
      places: () => [...map.querySelectorAll('.ft-dest.chosen')],
      onMove(el, pt) {
        if (done) return;
        const m = scr.toMap(pt);
        if (last) plane.head({ dx: m.x - last.x, dy: m.y - last.y });
        last = m;
        plane.puff();
        things.meet(m, plane, scr.px);
        const near = nearestOn(route, m, scr.px);
        const on = near.d < NEAR_PX;
        el.classList.toggle('off', !on);
        if (on && near.t > progress) progress = near.t;
        if (progress >= ARRIVE_T && !done) arrive();
      },
      onDrop() {
        last = null;
        if (done) { plane.moveTo(route.b); return true; }
        // let go off the line (or short of the end): glide back onto it
        plane.el.classList.remove('off');
        plane.el.classList.add('back');
        plane.moveTo(route.at(progress));
        plane.head(route.dir(progress));
        setTimeout(() => plane.el.classList.remove('back'), 500);
        return true;
      },
    });
  });
}
