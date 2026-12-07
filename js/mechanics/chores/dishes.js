// Wash the dishes: a dirty plate waits in the sink; rub it with the sponge
// (bubbles, the dirt fades), touch the tap to rinse (it shines), and it hops
// onto the drying rack. Two plates, three in the big world (counted).
import { h, sleep, flash } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { word } from '../../core/i18n.js';
import { hits } from '../../core/drag.js';
import { speakable } from '../../core/spoken.js';
import { sparkle } from '../../core/celebrate.js';
import { cw } from '../../data/words-chores.js';
import { chorePhrase } from '../../data/phrases-chores.js';
import { countOf } from '../../data/phrases-make.js';
import { put, carry, bit, finished } from './kit.js';
import { choreSfx } from './sounds.js';

useStyle('chores-dishes', `
.ch-sink { position: absolute; left: 30%; top: 44%; width: 40%; height: 44%; border-radius: 16px 16px 40px 40px;
  background: linear-gradient(#b0bec5, #cfd8dc); box-shadow: inset 0 10px 0 rgba(0,0,0,.12), var(--shadow); }
.ch-tap { font-size: 12vmin; line-height: 1; background: none; border: 0; padding: 0; }
.ch-tap.ready { animation: hint 1.1s ease-in-out infinite; border-radius: 50%; }
.ch-water { position: absolute; left: 50%; top: 30%; width: 4vmin; height: 26%; transform: translateX(-50%); border-radius: 2vmin;
  background: linear-gradient(#81d4fa, #4fc3f7); opacity: 0; transition: opacity .3s; }
.ch-water.on { opacity: .9; }
.ch-dish { width: 26vmin; aspect-ratio: 1; border-radius: 50%; position: relative; transition: left .6s, top .6s, scale .6s;
  background: radial-gradient(circle, #fff 0 52%, var(--rim) 53% 62%, #fff 63%); box-shadow: 0 4px 0 rgba(0,0,0,.15); }
.ch-dirt { position: absolute; border-radius: 50%; background: #8d6e63; transition: opacity .2s; }
.ch-rack { position: absolute; right: 3%; top: 26%; width: 18%; height: 40%; border-radius: 12px;
  background: repeating-linear-gradient(90deg, #90a4ae 0 6px, transparent 6px 26px); border-bottom: 10px solid #78909c; }
`);

const RUB = 900; // px of scrubbing to clean a plate
const RIMS = ['#4fc3f7', '#f06292', '#aed581'];

export default {
  id: 'dishes',
  icon: '🍽️',
  room: 'kitchen',
  by: 'family',
  async run({ ctx, room, big }) {
    const n = big ? 3 : 2;
    const sink = speakable(h('div', { class: 'ch-sink' }), word(cw.sink));
    const water = h('div', { class: 'ch-water' });
    const rack = speakable(h('div', { class: 'ch-rack' }), word(cw.rack));
    room.append(rack, sink, water);
    const tap = h('button', { class: 'ch-tap', 'aria-label': 'tap' }, cw.tap.e);
    put(room, tap, 50, 22);
    const sponge = put(room, cw.sponge.e, 14, 62, { size: 13 });
    const done = finished();
    let dish = null;
    let k = 0;
    let last = null;

    const nextDish = () => {
      const plate = h('div', { class: 'ch-dish', style: { '--rim': RIMS[k % 3] } });
      const spots = Array.from({ length: 4 }, (_, i) => {
        const s = h('span', { class: 'ch-dirt', style: { left: `${20 + (i % 2) * 38}%`, top: `${22 + Math.floor(i / 2) * 36}%`,
          width: `${16 + (i * 7) % 10}%`, height: `${12 + (i * 5) % 8}%` } });
        plate.append(s);
        return s;
      });
      dish = { el: put(room, plate, 50, 66), plate, spots, dirt: 1, clean: false };
      speakable(dish.el, word(cw.plate));
      ctx.hintTarget = sponge;
    };

    carry(ctx, sponge, room, {
      say: () => word(cw.sponge),
      onEnd: () => { last = null; },
      onMove: (pt) => {
        const was = last;
        last = pt;
        if (!dish || dish.dirt <= 0 || !was || !hits(pt, dish.el, 10)) return;
        dish.dirt -= Math.hypot(pt.x - was.x, pt.y - was.y) / RUB;
        dish.spots.forEach((s) => { s.style.opacity = String(Math.max(0, dish.dirt)); });
        if (Math.random() < 0.35) { choreSfx.scrub(); bit(room, '🫧', pt, { dx: Math.random() * 60 - 30, dy: -50, size: 4, ms: 900 }); }
        if (dish.dirt <= 0) {
          tap.classList.add('ready');
          ctx.hintTarget = tap;
          ctx.say(chorePhrase('rinse'));
        }
      },
    });

    tap.addEventListener('pointerdown', async (e) => {
      e.preventDefault();
      if (!dish || dish.clean) return;
      if (dish.dirt > 0) { flash(sponge, 'hint', 1600); ctx.say(chorePhrase('scrubFirst')); return; }
      dish.clean = true;
      tap.classList.remove('ready');
      water.classList.add('on');
      choreSfx.splash();
      await sleep(900);
      water.classList.remove('on');
      sparkle(dish.plate, 10);
      await ctx.say(chorePhrase('shiny'));
      // hop onto the rack, a little higher each time
      dish.el.style.transition = 'left .6s, top .6s, scale .6s';
      dish.el.style.left = '88%';
      dish.el.style.top = `${54 - k * 8}%`;
      dish.el.style.scale = '.6';
      choreSfx.plop();
      k += 1;
      await sleep(700);
      if (!ctx.alive) return;
      if (k < n) { nextDish(); return; }
      if (big) await ctx.say(countOf(cw.plate, n));
      done.resolve();
    });

    nextDish();
    ctx.ask(() => chorePhrase('dishes'));
    await done.p;
  },
};
