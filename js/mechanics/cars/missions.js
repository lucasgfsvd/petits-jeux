// Car town missions: something happens somewhere (a fire, a thief, children
// waiting…), the child drives the right vehicle there (and, for some, on to
// a building). The place pulses, the right vehicle glows after a while, a
// wrong vehicle is gently told who is needed. No timer ever punishes.
import { h, shuffle, pickOne } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { sfx } from '../../core/sfx.js';
import { word } from '../../core/i18n.js';
import { confetti } from '../../core/celebrate.js';
import { MISSIONS, THIEF_ROUTE, vehicleWord } from '../../data/town.js';
import { missionLine, wrongVehicle } from '../../data/phrases-cars.js';

const FIRST_AFTER = 4000;
const NEXT_AFTER = 6000;
const HINT_AFTER = 8000;
const THIEF_SPEED = 3; // % of the town per second

useStyle('cars-missions', `
.t-marker { position: absolute; transform: translate(-50%, -50%); font-size: clamp(40px, 8vmin, 72px); line-height: 1; pointer-events: auto; }
.t-marker .bd { position: absolute; right: -10px; top: -10px; font-size: .5em; }
.roam.v-hint span { animation: v-hint 1s ease-in-out infinite; }
@keyframes v-hint { 50% { filter: drop-shadow(0 0 14px #fff176) drop-shadow(0 0 6px #ffb300) brightness(1.15); } }
.roam .carry { position: absolute; left: 50%; top: -38%; transform: translateX(-50%); font-size: clamp(26px, 5vmin, 46px); pointer-events: none; white-space: nowrap; }
.t-spray { position: absolute; font-size: 34px; pointer-events: none; transform: translate(-50%, -50%); }
`);

const center = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };

/**
 * town: { el, layer, buildings }; cars: Map vehicleId → roamer element;
 * onReward(): called after each mission (the medal counter).
 * Returns { check(vehicleId, el) } to call while a vehicle moves.
 */
export function startMissions(ctx, town, cars, onReward) {
  let queue = [];
  let m = null; // { def, leg, marker, target, legStart, hinted, pos, step }
  const lastWrong = new Map();

  const later = (fn, ms) => setTimeout(() => { if (ctx.alive) fn(); }, ms);
  const near = (a, b) => {
    const r = town.el.getBoundingClientRect();
    const p = center(a);
    const q = center(b);
    return Math.hypot(p.x - q.x, p.y - q.y) < Math.max(70, 0.11 * Math.min(r.width, r.height));
  };

  function placeOf(at) {
    const spot = Array.isArray(at) ? pickOne(at) : at;
    if (Array.isArray(spot)) return { x: spot[0], y: spot[1], building: null };
    const b = town.buildings.get(spot);
    return { x: b.x, y: b.y - 7, building: b };
  }

  function begin() {
    if (!queue.length) queue = shuffle(MISSIONS);
    const def = queue.shift();
    const place = placeOf(def.at);
    const marker = h('button', { class: 't-marker pulse', style: { left: `${place.x}%`, top: `${place.y}%` } },
      def.marker, def.badge ? h('span', { class: 'bd' }, def.badge) : null);
    marker.dataset.mission = def.id;
    marker.dataset.vehicle = def.vehicle;
    if (def.to) marker.dataset.to = def.to;
    marker.addEventListener('pointerdown', (e) => { e.preventDefault(); ctx.repeat(); });
    town.layer.append(marker);
    m = { def, leg: 0, marker, target: marker, building: place.building, pos: [place.x, place.y], step: 0 };
    place.building?.el.classList.add('pulse');
    if (def.moving) runThief();
    startLeg();
    sfx.fanfare();
    ctx.ask(() => missionLine(def.id, m?.leg === 1 ? 'picked' : 'start'));
  }

  function startLeg() {
    m.legStart = Date.now();
    const my = m;
    later(() => { if (m === my && Date.now() - m.legStart >= HINT_AFTER - 50) cars.get(m.def.vehicle)?.classList.add('v-hint'); }, HINT_AFTER);
  }

  function runThief() {
    const my = m;
    let i = 0;
    let [x, y] = THIEF_ROUTE[0];
    const tick = setInterval(() => {
      if (!ctx.alive || m !== my || my.leg !== 0) { clearInterval(tick); return; }
      const [tx, ty] = THIEF_ROUTE[(i + 1) % THIEF_ROUTE.length];
      const d = Math.hypot(tx - x, ty - y);
      const stepLen = THIEF_SPEED / 20;
      if (d <= stepLen) { i = (i + 1) % THIEF_ROUTE.length; x = tx; y = ty; } else { x += ((tx - x) / d) * stepLen; y += ((ty - y) / d) * stepLen; }
      my.marker.style.left = `${x}%`;
      my.marker.style.top = `${y}%`;
      my.marker.style.transform = `translate(-50%, -50%) scaleX(${tx > x ? -1 : 1})`;
    }, 50);
  }

  function arriveFirst(vehicle) {
    const { def, marker } = m;
    m.building?.el.classList.remove('pulse');
    vehicle.classList.remove('v-hint');
    if (def.to) {
      marker.remove();
      vehicle.append(h('div', { class: 'carry' }, def.marker, def.badge || ''));
      sfx.good();
      m.leg = 1;
      const dest = town.buildings.get(def.to);
      dest.el.classList.add('pulse');
      m.target = dest.el;
      m.building = dest;
      ctx.ask(() => missionLine(def.id, 'picked'));
      startLeg();
      return;
    }
    if (def.effect === 'spray') spray(marker);
    marker.animate([{ transform: 'translate(-50%, -50%) scale(1)' }, { transform: 'translate(-50%, -50%) scale(0)', opacity: 0 }],
      { duration: 1200, delay: def.effect === 'spray' ? 600 : 0, fill: 'forwards' });
    later(() => marker.remove(), 2000);
    finish();
  }

  function spray(marker) {
    const p = center(marker);
    const r = town.el.getBoundingClientRect();
    for (let i = 0; i < 10; i++) {
      const s = h('span', { class: 't-spray', style: { left: `${p.x - r.left}px`, top: `${p.y - r.top}px` } }, '💦');
      town.layer.append(s);
      s.animate([{ transform: 'translate(-50%, -50%) scale(.3)', opacity: 1 },
        { transform: `translate(${-50 + (Math.random() * 160 - 80)}%, ${-50 + (Math.random() * 160 - 80)}%) scale(1.3)`, opacity: 0 }],
      { duration: 900, delay: i * 90 }).onfinish = () => s.remove();
    }
  }

  function arriveSecond(vehicle) {
    vehicle.querySelector('.carry')?.remove();
    vehicle.classList.remove('v-hint');
    m.building?.el.classList.remove('pulse');
    finish();
  }

  function finish() {
    const { def } = m;
    m = null;
    sfx.fanfare();
    confetti(24);
    onReward();
    ctx.ask(() => missionLine(def.id, 'done'));
    later(begin, NEXT_AFTER);
  }

  later(begin, FIRST_AFTER);

  return {
    check(vehicleId, el) {
      if (!m || !near(el, m.target)) return;
      if (vehicleId === m.def.vehicle) {
        if (m.leg === 0) arriveFirst(el); else arriveSecond(el);
        return;
      }
      if (m.leg === 1) return; // another vehicle passing the destination: nothing to say
      if (Date.now() - (lastWrong.get(vehicleId) || 0) < 6000) return;
      lastWrong.set(vehicleId, Date.now());
      sfx.bad();
      cars.get(m.def.vehicle)?.classList.add('v-hint');
      ctx.say(wrongVehicle(word(vehicleWord(vehicleId)), word(vehicleWord(m.def.vehicle))));
    },
  };
}
