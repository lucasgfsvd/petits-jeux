// Toy: a little town with a road. Drag the vehicles anywhere (several fingers
// at once work); tap one and it honks its own sound and says its name.
import { h } from '../core/ui.js';
import { addRoamer } from '../core/roam.js';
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
  for (const v of vehicles) {
    const [x, y] = START[v.id] || [50, 50];
    addRoamer(town, {
      e: v.e, x, y, cls: 'car', flips: FACES_LEFT.has(v.id),
      onTap: () => {
        const ms = honk(v.id);
        setTimeout(() => ctx.say(phrase('itIs', word(v))), ms + 100);
      },
    });
  }

  ctx.ask(() => toyPhrase('cars'));
  return new Promise(() => {});
}
