// Toy: the car town. Drive any vehicle anywhere (several fingers at once);
// a tap honks its own sound and says its name. Missions keep coming: a fire,
// a thief, children waiting… drive the right vehicle there for a medal.
// Day and night alternate on each opening; the corner button switches.
import { h, flash } from '../core/ui.js';
import { addRoamer } from '../core/roam.js';
import { useStyle } from '../core/style.js';
import { honk } from '../core/horns.js';
import { word } from '../core/i18n.js';
import { speakable } from '../core/spoken.js';
import { phrase } from '../data/phrases.js';
import { toyPhrase } from '../data/phrases-toys.js';
import { numbers } from '../data/basics.js';
import { VEHICLES } from '../data/town.js';
import { drawTown } from './cars/town.js';
import { startMissions } from './cars/missions.js';
import { startDayNight } from './cars/night.js';

useStyle('cars', `
.town .roam span { font-size: clamp(42px, 8vmin, 74px); }
.town .roam .bd { position: absolute; right: -2px; bottom: 0; font-size: clamp(18px, 3.4vmin, 30px); pointer-events: none; }
.t-medals { left: 1.5%; top: 2%; z-index: 30; background: #fff; border-radius: 999px; padding: 4px 14px; font-size: clamp(26px, 5vmin, 40px);
  font-weight: 800; box-shadow: var(--shadow); display: flex; align-items: center; gap: 6px; }
`);

export function round(ctx) {
  const town = drawTown(ctx);
  const cars = new Map();
  let missions = null;

  let medals = 0;
  const count = h('span', {}, '0');
  const medalBox = speakable(h('div', { class: 't-medals' }, '🏅', count), () => word(numbers[Math.min(medals, 20)]));
  town.el.append(medalBox);
  const reward = () => {
    medals += 1;
    count.textContent = String(medals);
    flash(medalBox, 'bounce', 600);
  };

  for (const v of VEHICLES) {
    const el = addRoamer(town.el, {
      e: v.e, x: v.x, y: v.y, cls: 'car', flips: v.left,
      onTap: () => {
        const ms = honk(v.id);
        setTimeout(() => ctx.say(phrase('itIs', word(v.word))), ms + 100);
      },
      onMove: (node) => missions?.check(v.id, node),
      onDrop: (node) => missions?.check(v.id, node),
    });
    if (v.filter) el.firstChild.style.filter = v.filter;
    if (v.badge) el.append(h('div', { class: 'bd' }, v.badge));
    if (!v.left) el.classList.add('face-r'); // headlights at night go in front
    el.dataset.vehicle = v.id;
    cars.set(v.id, el);
  }

  missions = startMissions(ctx, town, cars, reward);
  startDayNight(ctx, town.el, (time) => missions.setTime(time));
  ctx.ask(() => toyPhrase('cars'));
  return new Promise(() => {});
}
