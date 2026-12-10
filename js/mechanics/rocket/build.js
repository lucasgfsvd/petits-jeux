// Rocket, part 1: the launch pad. Tap the four parts (or drag them onto the
// rocket) to stack it, tap the astronaut (or drag them into the rocket) to get
// in, press the pump to fill the tank.
import { h, sleep, shuffle } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { word } from '../../core/i18n.js';
import { sparkle } from '../../core/celebrate.js';
import { rocketParts } from '../../data/fun-things.js';
import { funPhrase } from '../../data/phrases-fun.js';
import { makeDraggable } from '../../core/grab.js';
import { hits } from '../../core/drag.js';

const ST = 'stroke="#37474f" stroke-width="4" stroke-linejoin="round"';
export const PARTS = { // also the ship of rocket/stars.js
  nose: `<svg viewBox="0 0 120 90"><polygon points="30,90 90,90 60,4" fill="#e53935" ${ST}/></svg>`,
  window: `<svg viewBox="0 0 120 80"><rect x="30" y="0" width="60" height="80" fill="#eceff1" ${ST}/><circle cx="60" cy="40" r="18" fill="#4fc3f7" ${ST}/><circle cx="54" cy="34" r="5" fill="#fff"/></svg>`,
  tank: `<svg viewBox="0 0 120 90"><rect x="30" y="0" width="60" height="90" fill="#eceff1" ${ST}/><rect x="30" y="20" width="60" height="14" fill="#1e88e5"/><rect x="30" y="56" width="60" height="14" fill="#1e88e5"/></svg>`,
  engine: `<svg viewBox="0 0 120 84"><polygon points="32,6 4,70 32,56" fill="#e53935" ${ST}/><polygon points="88,6 116,70 88,56" fill="#e53935" ${ST}/>
<rect x="30" y="0" width="60" height="56" fill="#eceff1" ${ST}/><polygon points="40,56 80,56 72,82 48,82" fill="#607d8b" ${ST}/></svg>`,
};

const tap = (el, fn) => el.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(); });

/** Fly el (absolute in scene) onto target's box, then put it inside target. */
async function flyInto(scene, el, target) {
  const s = scene.getBoundingClientRect();
  const a = el.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  el.style.transition = 'left .6s ease-in-out, top .6s ease-in-out, width .6s';
  el.style.left = `${b.left - s.left + b.width / 2}px`;
  el.style.top = `${b.top - s.top + b.height / 2}px`;
  el.style.width = `${b.width}px`;
  void a;
  await sleep(650);
  el.removeAttribute('style');
  el.className = 'rk-part placed';
  target.replaceWith(el);
}

/** Resolves when the rocket is built, boarded and full. Returns the rocket element. */
export async function buildRocket(ctx, scene) {
  const rocket = h('div', { class: 'rk-rocket' });
  const slots = {};
  for (const p of [...rocketParts].reverse()) { // top first in the column
    slots[p.id] = h('div', { class: `rk-slot rk-${p.id}`, html: PARTS[p.id] });
    rocket.append(slots[p.id]);
  }
  scene.append(h('div', { class: 'rk-pad' }), h('div', { class: 'rk-tower' }), rocket);

  const spots = shuffle([[12, 30], [86, 28], [14, 62], [84, 60]]);
  let left = rocketParts.length;
  await new Promise((done) => {
    rocketParts.forEach((p, i) => {
      const el = h('div', { class: 'rk-part loose', html: PARTS[p.id], style: { left: `${spots[i][0]}%`, top: `${spots[i][1]}%` } });
      scene.append(el);
      const attach = async () => {
        if (el.classList.contains('busy')) return;
        el.classList.add('busy');
        sfx.drop();
        ctx.say(word(p));
        await flyInto(scene, el, slots[p.id]);
        sparkle(el);
        left -= 1;
        if (!left) done();
      };
      makeDraggable(el, {
        area: scene,
        enabled: () => !el.classList.contains('busy'),
        onTap: attach,
        onPick: () => ctx.say(word(p)),
        onDrop: (pt) => { if (hits(pt, rocket, 40)) attach(); else sfx.drop(); return true; },
      });
      // the showing hand carries a loose part onto the rocket
      ctx.how = () => { const part = scene.querySelector('.rk-part.loose:not(.busy)'); return part && { move: 'drag', from: part, to: rocket }; };
    });
  });

  // The astronaut gets in.
  await sleep(500);
  const astro = h('div', { class: 'rk-astro', 'data-tap': '' }, '🧑‍🚀');
  scene.append(astro);
  ctx.how = null;
  ctx.hintTarget = astro;
  ctx.ask(() => funPhrase('board'));
  await new Promise((done) => {
    let gone = false;
    const board = async () => {
      if (gone) return;
      gone = true;
      sfx.good();
      astro.style.translate = '';
      astro.classList.add('walk-in');
      await sleep(1200);
      astro.remove();
      done();
    };
    makeDraggable(astro, {
      mode: 'float',
      onTap: board,
      onDrop: (pt) => { if (!hits(pt, rocket, 40)) return false; board(); return true; },
    });
  });

  // Fill the tank: five presses on the pump.
  const fill = h('div', { class: 'rk-fill' });
  const gauge = h('div', { class: 'rk-gauge' }, fill);
  const pump = h('button', { class: 'rk-pump' }, '⛽');
  scene.append(gauge, pump);
  ctx.hintTarget = pump;
  ctx.ask(() => funPhrase('fuel'));
  let level = 0;
  await new Promise((done) => tap(pump, () => {
    if (level >= 100) return;
    level = Math.min(100, level + 20);
    fill.style.height = `${level}%`;
    sfx.note(220 + level * 4, 0.25);
    pump.classList.remove('press'); void pump.offsetWidth; pump.classList.add('press');
    if (level >= 100) { sparkle(gauge); setTimeout(done, 400); }
  }));
  pump.remove();
  gauge.remove();
  return rocket;
}
