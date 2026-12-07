// Toy: the kart race. Pick an animal driver, race three laps against three
// other animals (stars, puddles, turbo pads), then the podium. Again and again.
import { h, sleep, shuffle } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { sfx } from '../core/sfx.js';
import { word } from '../core/i18n.js';
import { speakable } from '../core/spoken.js';
import { confetti } from '../core/celebrate.js';
import { allAnimals } from '../data/words-living.js';
import { sportsPhrase } from '../data/phrases-sports.js';
import { phrase } from '../data/phrases.js';
import { sports } from './sports/sounds.js';
import { runRace } from './kart/race.js';

useStyle('kart', `
.kart-wrap { position: relative; flex: 1; align-self: stretch; border-radius: 28px; overflow: hidden; box-shadow: var(--shadow); background: #8bc34a; }
.kart-canvas { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: none; }
.kart-hud { position: absolute; top: 12px; font-size: 34px; font-weight: 800; background: rgba(255,255,255,.85); border-radius: 18px; padding: 4px 14px; }
.kart-hud.left { left: 12px; } .kart-hud.right { right: 12px; }
.kart-big { position: absolute; inset: 0; display: grid; place-items: center; font-size: min(30vw, 30vh); pointer-events: none; }
.kart-pick { display: grid; grid-template-columns: repeat(4, minmax(110px, 170px)); gap: 18px; justify-content: center; }
.kart-driver { aspect-ratio: 1; border-radius: 28px; font-size: clamp(60px, 11vmin, 100px); box-shadow: var(--shadow); }
.kart-podium { display: flex; align-items: flex-end; justify-content: center; gap: 12px; }
.kart-step { width: clamp(110px, 20vmin, 170px); border-radius: 18px 18px 0 0; display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding-bottom: 8px; font-size: 40px; font-weight: 800; color: #fff; }
.kart-step .who { font-size: clamp(60px, 12vmin, 110px); margin-top: -0.9em; }
.kart-step.me .who { animation: bounce .6s infinite alternate; }
.kart-again { display: flex; gap: 20px; }
.kart-again button { font-size: 52px; width: 110px; height: 90px; border-radius: 26px; background: #fff; box-shadow: var(--shadow); }
`);

const DRIVERS = [['dog', '#e53935'], ['cat', '#1e88e5'], ['rabbit', '#ec407a'], ['panda', '#43a047'],
  ['fox', '#fb8c00'], ['frog', '#8e24aa'], ['lion', '#fdd835'], ['pig', '#00acc1']]
  .map(([id, color]) => ({ ...allAnimals.find((a) => a.id === id), color }));

const STEPS = [{ h: '46%', bg: '#ffb300', n: '1' }, { h: '34%', bg: '#90a4ae', n: '2' }, { h: '24%', bg: '#a1887f', n: '3' }];

export async function round(ctx) {
  let driver = await pickDriver(ctx);
  for (;;) {
    if (!ctx.alive) return;
    const wrap = h('div', { class: 'kart-wrap' });
    ctx.stage.replaceChildren(wrap);
    const rivals = shuffle(DRIVERS.filter((d) => d !== driver)).slice(0, 3);
    const res = await runRace(ctx, wrap, driver, rivals);
    if (!res || !ctx.alive) return;
    sports.whistle();
    ctx.say(sportsPhrase('finish'));
    await sleep(900);
    const again = await podium(ctx, driver, rivals, res);
    if (again === 'pick') driver = await pickDriver(ctx);
  }
}

function pickDriver(ctx) {
  return new Promise((resolve) => {
    const btns = DRIVERS.map((d) => {
      const b = h('button', { class: 'kart-driver', style: { background: d.color } }, d.e);
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        sfx.tap();
        sports.boost();
        ctx.say(phrase('itIs', word(d)));
        resolve(d);
      });
      return b;
    });
    ctx.stage.replaceChildren(h('div', { class: 'kart-pick' }, ...btns));
    ctx.ask(() => sportsPhrase('pickDriver'));
  });
}

function podium(ctx, driver, rivals, res) {
  return new Promise((resolve) => {
    const order = [...rivals];
    order.splice(res.place, 0, driver);
    const top3 = order.slice(0, 3);
    const steps = [1, 0, 2].map((i) => {
      const who = top3[i];
      const s = STEPS[i];
      const el = h('div', { class: `kart-step${who === driver ? ' me' : ''}`, style: { height: s.h, background: s.bg } },
        speakable(h('span', { class: 'who' }, who.e), word(who)), s.n);
      return el;
    });
    const btn = (label, value) => {
      const b = h('button', {}, label);
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); sfx.tap(); resolve(value); });
      return b;
    };
    ctx.stage.replaceChildren(h('div', { class: 'kart-podium', style: { height: '62%', width: '100%' } }, ...steps),
      h('div', { class: 'kart-again' }, btn('🔁', 'again'), btn('🐾', 'pick')));
    sfx.fanfare();
    confetti(50);
    ctx.say(sportsPhrase('place', res.place)).then(() => ctx.say(sportsPhrase('starsCaught', res.stars)));
  });
}
