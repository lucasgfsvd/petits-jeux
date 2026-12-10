// Car town missions: something happens somewhere (a fire, a thief, children
// waiting…), the child drives the right vehicle there (and, for some, on to
// a building). The place pulses, the bubble shows vehicle ➡️ place, the hand
// shows the drag, the right vehicle glows after a while, a wrong vehicle is
// gently told who is needed. No timer ever punishes. The missions come from
// data/town-missions.js, those of the day or of the night.
import { h, shuffle, pickOne } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { sfx } from '../../core/sfx.js';
import { word } from '../../core/i18n.js';
import { confetti } from '../../core/celebrate.js';
import { vehicleWord } from '../../data/town.js';
import { missionsFor } from '../../data/town-missions.js';
import { missionLine, wrongVehicle } from '../../data/phrases-cars.js';
import { center, runThief, spray } from './mission-fx.js';

const FIRST_AFTER = 4000;
const NEXT_AFTER = 6000;
const HINT_AFTER = 8000;

useStyle('cars-missions', `
.t-marker { position: absolute; transform: translate(-50%, -50%); font-size: clamp(40px, 8vmin, 72px); line-height: 1; pointer-events: auto; min-width: 88px; min-height: 88px; display: grid; place-items: center; }
.t-marker .bd { position: absolute; right: -4px; top: -4px; font-size: .5em; }
.roam.v-hint span { animation: v-hint 1s ease-in-out infinite; }
@keyframes v-hint { 50% { filter: drop-shadow(0 0 14px #fff176) drop-shadow(0 0 6px #ffb300) brightness(1.15); } }
.roam .carry { position: absolute; left: 50%; top: -38%; transform: translateX(-50%); font-size: clamp(26px, 5vmin, 46px); pointer-events: none; white-space: nowrap; }
.ask-pic .t-pic { position: relative; }
.ask-pic .t-pic .bd { position: absolute; right: -6px; bottom: -2px; font-size: .45em; }
.t-spray { position: absolute; font-size: 34px; pointer-events: none; transform: translate(-50%, -50%); }
`);

/**
 * town: { el, layer, buildings }; cars: Map vehicleId → roamer element;
 * onReward(): called after each mission (the medal counter).
 * Returns { check(vehicleId, el) } to call while a vehicle moves, and
 * setTime('day' | 'night') to draw the next missions from that time.
 */
export function startMissions(ctx, town, cars, onReward) {
  let time = 'day';
  let queue = [];
  let last = null;
  let m = null; // { def, leg, marker, target, building, dest, legStart }
  const lastWrong = new Map();

  const later = (fn, ms) => setTimeout(() => { if (ctx.alive) fn(); }, ms);
  const near = (a, b) => {
    const r = town.el.getBoundingClientRect();
    const p = center(a);
    const q = center(b);
    return Math.hypot(p.x - q.x, p.y - q.y) < Math.max(70, 0.11 * Math.min(r.width, r.height));
  };
  /** A small picture for the bubble: an emoji with its badge (and colour filter). */
  const pic = (e, badge, filter) => h('span', { class: 't-pic', style: filter ? { filter } : {} }, e, badge ? h('span', { class: 'bd' }, badge) : null);
  const vehiclePic = (id) => {
    const el = cars.get(id);
    return pic(el?.firstChild.textContent || '', el?.querySelector('.bd')?.textContent, el?.firstChild.style.filter);
  };

  function placeOf(at) {
    const spot = Array.isArray(at) ? pickOne(at) : at;
    if (Array.isArray(spot)) return { x: spot[0], y: spot[1], building: null };
    const b = town.buildings.get(spot);
    return { x: b.x, y: b.y - 7, building: b };
  }

  /** Say the step and show it in the bubble: vehicle ➡️ where. */
  function askStep(step, where) {
    const { def } = m;
    ctx.ask(() => missionLine(def.id, step), { picture: () => h('span', {}, vehiclePic(def.vehicle), '➡️', where) });
  }

  function begin() {
    if (!queue.length) queue = shuffle(missionsFor(time).filter((d) => d !== last));
    const def = queue.shift();
    last = def;
    const place = placeOf(def.at);
    const marker = h('button', { class: 't-marker pulse', style: { left: `${place.x}%`, top: `${place.y}%` } },
      def.marker, def.badge ? h('span', { class: 'bd' }, def.badge) : null);
    marker.dataset.mission = def.id;
    marker.dataset.vehicle = def.vehicle;
    marker.addEventListener('pointerdown', (e) => { e.preventDefault(); ctx.repeat(); });
    town.layer.append(marker);
    const dest = def.to && town.buildings.get(Array.isArray(def.to) ? pickOne(def.to) : def.to);
    if (dest) marker.dataset.to = dest.id;
    m = { def, leg: 0, marker, target: marker, building: place.building, dest };
    place.building?.el.classList.add('pulse');
    if (def.moving) { const my = m; runThief(marker, () => ctx.alive && m === my && my.leg === 0); }
    startLeg();
    sfx.fanfare();
    askStep('start', pic(def.marker, def.badge));
  }

  function startLeg() {
    m.legStart = Date.now();
    const my = m;
    later(() => { if (m === my && Date.now() - m.legStart >= HINT_AFTER - 50) cars.get(m.def.vehicle)?.classList.add('v-hint'); }, HINT_AFTER);
  }

  function arriveFirst(vehicle) {
    const { def, marker, dest } = m;
    m.building?.el.classList.remove('pulse');
    vehicle.classList.remove('v-hint');
    if (dest) {
      marker.remove();
      vehicle.append(h('div', { class: 'carry' }, def.marker, def.badge || ''));
      sfx.good();
      m.leg = 1;
      dest.el.classList.add('pulse');
      m.target = dest.el;
      m.building = dest;
      askStep('picked', pic(dest.e, dest.badge));
      startLeg();
      return;
    }
    if (def.effect === 'spray') spray(town, marker);
    marker.animate([{ transform: 'translate(-50%, -50%) scale(1)' }, { transform: 'translate(-50%, -50%) scale(0)', opacity: 0 }],
      { duration: 1200, delay: def.effect === 'spray' ? 600 : 0, fill: 'forwards' });
    later(() => marker.remove(), 2000);
    finish();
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

  // The showing hand drags the needed vehicle to where it must go.
  ctx.how = () => (m ? { move: 'drag', from: cars.get(m.def.vehicle), to: m.target } : null);
  later(begin, FIRST_AFTER);

  return {
    setTime(t) {
      if (t !== time) queue = [];
      time = t;
    },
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
