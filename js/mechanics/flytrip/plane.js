// The plane on the map: where it is (left/top % of the map, anchored at its
// middle), which way it points (it turns round rather than fly upside down),
// the looping it does when happy, the little white puffs it leaves behind,
// and the flight on its own along a route (the small world: tap, it flies).
import { h, sleep } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { sfx } from '../../core/sfx.js';
import { planeArt } from './art.js';
import { pct } from './map.js';

useStyle('flytrip-plane', `
.ft-plane { position: absolute; translate: -50% -50%; width: clamp(150px, 22vmin, 200px); height: clamp(96px, 14vmin, 124px);
  display: grid; place-items: center; z-index: 6; }
.ft-plane > .ft-loop, .ft-face, .ft-tilt { width: 100%; }
.ft-face.left { transform: scaleX(-1); }
.ft-tilt { transition: transform .25s; filter: drop-shadow(0 10px 6px rgba(0,0,0,.25)); }
.ft-tilt svg { width: 100%; height: auto; display: block; }
.ft-plane.parked .ft-tilt { animation: ft-idle 1.8s ease-in-out infinite; }
@keyframes ft-idle { 50% { translate: 0 -5px; } }
.ft-plane.back { transition: left .45s ease-out, top .45s ease-out; }
.ft-plane.off .ft-tilt { animation: ft-wobble .3s ease-in-out infinite alternate; }
@keyframes ft-wobble { from { rotate: -8deg; } to { rotate: 8deg; } }
.ft-puff { position: absolute; translate: -50% -50%; width: 26px; height: 26px; border-radius: 50%; background: #fff; opacity: .9;
  pointer-events: none; z-index: 5; animation: ft-puff 1.1s ease-out forwards; }
@keyframes ft-puff { to { scale: 2.2; opacity: 0; } }
`);

/** A plane parked at a place (map units). */
export function makePlane(map, at) {
  const tilt = h('div', { class: 'ft-tilt', html: planeArt() });
  const face = h('div', { class: 'ft-face' }, tilt);
  const loopEl = h('div', { class: 'ft-loop' }, face);
  const el = h('div', { class: 'ft-plane parked', 'data-tap': '' }, loopEl);
  Object.assign(el.style, pct(at));
  map.append(el);
  let lastPuff = null;

  const plane = {
    el,
    /** Point it along a heading (map units). */
    head({ dx, dy }) {
      if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) return;
      face.classList.toggle('left', dx < 0);
      const deg = Math.max(-40, Math.min(40, (Math.atan2(dy * 0.6, Math.abs(dx)) * 180) / Math.PI));
      tilt.style.transform = `rotate(${deg}deg)`;
    },
    level() { tilt.style.transform = ''; },
    moveTo(p) { Object.assign(el.style, pct(p)); },
    /** A looping: round a point above it, nose first (happy). */
    loop() {
      sfx.whoosh(0.7);
      const side = face.classList.contains('left') ? 1 : -1;
      const k = [0, 90, 180, 270, 360].map((a) => ({ transform: `translateY(-70px) rotate(${side * a}deg) translateY(70px)` }));
      return loopEl.animate(k, { duration: 1100, easing: 'ease-in-out' }).finished.catch(() => {});
    },
    /** A small white puff where the plane is now (every so often). */
    puff() {
      const p = { x: parseFloat(el.style.left), y: parseFloat(el.style.top) };
      if (lastPuff && Math.hypot(p.x - lastPuff.x, p.y - lastPuff.y) < 3) return;
      lastPuff = p;
      const s = h('span', { class: 'ft-puff', style: { left: `${p.x}%`, top: `${p.y}%` } });
      map.append(s);
      setTimeout(() => s.remove(), 1200);
    },
  };
  return plane;
}

/** Fly on its own along a route (ms long), maybe with a looping halfway. */
export async function flyAlong(plane, route, { ms = 3600, loop = false, alive = () => true } = {}) {
  plane.el.classList.remove('parked');
  sfx.whoosh(1.2);
  const t0 = performance.now();
  let looped = !loop;
  await new Promise((done) => {
    const frame = (now) => {
      if (!alive() || !plane.el.isConnected) { done(); return; }
      const lin = Math.min(1, (now - t0) / ms);
      const t = lin < 0.5 ? 2 * lin * lin : 1 - (-2 * lin + 2) ** 2 / 2; // ease in and out
      plane.moveTo(route.at(t));
      plane.head(route.dir(t));
      plane.puff();
      if (!looped && t > 0.45) { looped = true; plane.loop(); }
      if (lin < 1) requestAnimationFrame(frame); else done();
    };
    requestAnimationFrame(frame);
  });
  plane.level();
}

/** Land: a little bump on the ground, then it sits there. */
export async function touchDown(plane) {
  sfx.drop();
  await plane.el.animate([{ translate: '-50% -50%' }, { translate: '-50% -42%' }, { translate: '-50% -50%' }], { duration: 380, easing: 'ease-out' }).finished.catch(() => {});
  plane.el.classList.add('parked');
  await sleep(150);
}
