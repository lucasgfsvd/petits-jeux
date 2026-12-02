// Toy: a little town with a road. Drag the vehicles anywhere (several fingers
// at once work); tap one and it honks its own sound and says its name.
import { h, flash } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { honk } from '../core/horns.js';
import { word } from '../core/i18n.js';
import { vehicles } from '../data/words-things.js';
import { phrase } from '../data/phrases.js';
import { toyPhrase } from '../data/phrases-toys.js';

useStyle('cars', `
.cars-town { position: relative; flex: 1; align-self: stretch; border-radius: 28px; overflow: hidden;
  background: linear-gradient(#bbdefb 0 18%, #8bc34a 18%); box-shadow: var(--shadow); }
.cars-road { position: absolute; left: 7%; right: 7%; top: 30%; bottom: 9%; border: 64px solid #78909c; border-radius: 130px; }
.cars-road::after { content: ''; position: absolute; inset: -34px; border: 4px dashed #fff; border-radius: 110px; }
.cars-deco { position: absolute; font-size: clamp(34px, 6.5vmin, 64px); transform: translate(-50%, -50%); pointer-events: none; }
.car { position: absolute; transform: translate(-50%, -50%); touch-action: none; padding: 6px; }
.car span { display: block; font-size: clamp(50px, 9.5vmin, 88px); line-height: 1; transition: transform .15s; }
.car.flip span { transform: scaleX(-1); }
.car.driving span { animation: car-rumble .18s infinite; }
.car.flip.driving span { animation-name: car-rumble-flip; }
@keyframes car-rumble { 50% { transform: translateY(-3px) rotate(-2deg); } }
@keyframes car-rumble-flip { 0%, 100% { transform: scaleX(-1); } 50% { transform: scaleX(-1) translateY(-3px) rotate(2deg); } }
.car.honk { animation: car-honk .5s; }
@keyframes car-honk { 30% { transform: translate(-50%, -50%) scale(1.3); } }
`);

// Apple's emoji drawn from the side facing left: flipped when driven right.
const FACES_LEFT = new Set(['car', 'taxi', 'police', 'firetruck', 'ambulance', 'bus', 'truck', 'tractor', 'motorbike', 'scooter', 'helicopter']);

// Where each vehicle starts (percent of the town), on the road or in the sky.
const START = {
  plane: [18, 8], helicopter: [50, 9], rocket: [84, 9],
  car: [30, 30], taxi: [55, 30], bus: [78, 32],
  police: [93, 55], firetruck: [7, 60], ambulance: [26, 91],
  truck: [52, 91], tractor: [76, 91], train: [34, 58],
  motorbike: [58, 60], bike: [46, 72], scooter: [66, 74], boat: [12, 90],
};
const DECOR = [['🏠', 15, 22], ['🏫', 42, 21], ['🌳', 64, 22], ['🏪', 90, 22], ['🌳', 24, 50],
  ['⛲', 50, 50], ['🌲', 76, 50], ['🚦', 88, 40], ['🌷', 28, 70], ['🌷', 72, 66], ['☁️', 34, 6], ['☀️', 94, 6]];

export function round(ctx) {
  const town = h('div', { class: 'cars-town' }, h('div', { class: 'cars-road' }),
    ...DECOR.map(([e, x, y]) => h('span', { class: 'cars-deco', style: { left: `${x}%`, top: `${y}%` } }, e)));
  ctx.stage.append(town);
  let z = 10;

  for (const v of vehicles) {
    const [x, y] = START[v.id] || [50, 50];
    const car = h('div', { class: 'car', 'data-tap': '', style: { left: `${x}%`, top: `${y}%` } }, h('span', {}, v.e));
    town.append(car);
    let drag = null;

    car.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      car.setPointerCapture?.(e.pointerId);
      car.style.zIndex = ++z;
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, t: Date.now(), moved: 0, lastX: e.clientX };
    });
    car.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const r = town.getBoundingClientRect();
      const px = Math.min(Math.max(e.clientX - r.left, 20), r.width - 20);
      const py = Math.min(Math.max(e.clientY - r.top, 20), r.height - 20);
      car.style.left = `${(px / r.width) * 100}%`;
      car.style.top = `${(py / r.height) * 100}%`;
      drag.moved = Math.max(drag.moved, Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy));
      const dx = e.clientX - drag.lastX;
      if (Math.abs(dx) > 3 && FACES_LEFT.has(v.id)) car.classList.toggle('flip', dx > 0);
      if (Math.abs(dx) > 3) drag.lastX = e.clientX;
      if (drag.moved > 12) car.classList.add('driving');
    });
    const end = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const tap = drag.moved < 12 && Date.now() - drag.t < 600;
      drag = null;
      car.classList.remove('driving');
      if (tap) {
        const ms = honk(v.id);
        flash(car, 'honk', 500);
        setTimeout(() => ctx.say(phrase('itIs', word(v))), ms + 100);
      }
    };
    car.addEventListener('pointerup', end);
    car.addEventListener('pointercancel', end);
  }

  ctx.ask(() => toyPhrase('cars'));
  return new Promise(() => {});
}
