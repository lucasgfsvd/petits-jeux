// Funny surprises in the dinosaur games: the dinosaur sneezes (leaves fly
// off), a pterodactyl flies past waving, the volcano burps smoke.
import { h, pickOne } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { dinoPhrase } from '../../data/phrases-dino.js';
import { dinosaurs } from '../../data/fun-things.js';
import { funny } from '../sports/funny.js';
import { roar } from './roar.js';
import { dinoPicture } from './draw.js';

useStyle('dino-surprise', `
.dz-actor { position: absolute; transform: translate(-50%, -50%); font-size: clamp(50px, 9vmin, 84px); line-height: 1; z-index: 9; pointer-events: none; }
.dz-ptero { width: 18%; }
.dz-sneeze { animation: dz-sneeze .7s; }
@keyframes dz-sneeze { 30% { transform: scale(.9, 1.1) rotate(-6deg); } 50% { transform: scale(1.15, .85) rotate(8deg); } }
`);

const actor = (area, kids, x, y, cls = '') => {
  const el = h('div', { class: `dz-actor ${cls}`, style: { left: `${x}%`, top: `${y}%` } }, kids);
  area.append(el);
  return el;
};
const fly = (el, frames, ms) => el.animate(frames.map(([x, y, s = 1]) => ({ left: `${x}%`, top: `${y}%`, transform: `translate(-50%,-50%) scale(${s})` })),
  { duration: ms, fill: 'forwards' }).finished.catch(() => {});

const EVENTS = {
  async sneeze(ctx, area, dinoEl) {
    funny.sneeze();
    await new Promise((r) => setTimeout(r, 380));
    dinoEl?.classList.remove('dz-sneeze');
    void dinoEl?.offsetWidth;
    dinoEl?.classList.add('dz-sneeze');
    const puff = actor(area, '💨🍃🍂', 50, 50);
    const go = fly(puff, [[50, 50, 0.6], [85, 30, 1.4], [110, 20, 1]], 1200);
    await ctx.say(dinoPhrase('sneeze'));
    await go;
    puff.remove();
  },
  async ptero(ctx, area) {
    const p = actor(area, dinoPicture(dinosaurs.find((d) => d.id === 'ptero')), -12, 14, 'dz-ptero');
    roar('screech');
    const go = fly(p, [[-12, 14], [30, 22], [60, 10], [112, 18]], 2600);
    await ctx.say(dinoPhrase('ptero'));
    await go;
    p.remove();
  },
  async volcano(ctx, area) {
    const v = actor(area, '🌋', 88, 22);
    funny.thud();
    const smoke = actor(area, '💨', 88, 12);
    const go = fly(smoke, [[88, 12, 0.5], [86, 4, 1.6], [84, -8, 2]], 1500);
    await ctx.say(dinoPhrase('volcano'));
    await go;
    smoke.remove();
    v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' }).onfinish = () => v.remove();
  },
};

/** Maybe play a surprise (chance 0…1) over `area`, with dinoEl the dinosaur on show. */
export async function dinoSurprise(ctx, area, dinoEl, chance = 0.3, kinds = Object.keys(EVENTS)) {
  if (Math.random() >= chance || !ctx.alive) return;
  await EVENTS[pickOne(kinds)](ctx, area, dinoEl);
}
