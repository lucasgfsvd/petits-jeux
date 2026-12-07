// Water the plants: carry the watering can over a pot, it tilts and pours;
// the sprout grows, then blooms. Big world: one more pot, flowers counted.
import { h, shuffle, sleep } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { word } from '../../core/i18n.js';
import { hits } from '../../core/drag.js';
import { speakable } from '../../core/spoken.js';
import { sparkle } from '../../core/celebrate.js';
import { cw, flowers } from '../../data/words-chores.js';
import { chorePhrase, countWord } from '../../data/phrases-chores.js';
import { countOf } from '../../data/phrases-make.js';
import { put, carry, bit, finished } from './kit.js';
import { choreSfx } from './sounds.js';

useStyle('chores-plants', `
.ch-pot { display: flex; flex-direction: column; align-items: center; }
.ch-pot .plant { font-size: 9vmin; line-height: 1; transform-origin: 50% 100%; transition: transform .4s; }
.ch-pot .base { width: 16vmin; height: 13vmin; background: linear-gradient(#e07a4f, #c25b33); clip-path: polygon(0 0, 100% 0, 84% 100%, 16% 100%);
  border-radius: 6px; margin-top: -1vmin; }
.ch-pot .rim { width: 18vmin; height: 3vmin; background: #d46a40; border-radius: 6px; }
.ch-can svg { width: 22vmin; height: auto; transition: transform .25s; transform-origin: 40% 70%; }
.ch-can.pour svg { transform: rotate(32deg); }
`);

const CAN = `<svg viewBox="0 0 120 90"><path d="M78 44 L110 16 L117 23 L84 56Z" fill="#43a047"/>
<ellipse cx="114" cy="19" rx="9" ry="6" fill="#2e7d32" transform="rotate(-40 114 19)"/>
<path d="M30 34 C30 4 74 4 74 34" fill="none" stroke="#2e7d32" stroke-width="7" stroke-linecap="round"/>
<rect x="20" y="30" width="62" height="52" rx="12" fill="#66bb6a"/><rect x="20" y="44" width="62" height="8" fill="#81c784"/></svg>`;

const NEED = 12; // pouring ticks (150 ms each) for a sprout to bloom

export default {
  id: 'plants',
  icon: '🌷',
  room: 'garden',
  by: 'family',
  async run({ ctx, room, big }) {
    const n = big ? 3 : 2;
    const xs = n === 3 ? [38, 60, 82] : [45, 75];
    const blooms = shuffle(flowers);
    const pots = xs.map((x, i) => {
      const plant = h('span', { class: 'plant' }, cw.sprout.e);
      const el = put(room, h('div', { class: 'ch-pot' }, plant, h('div', { class: 'rim' }), h('div', { class: 'base' })), x, 70);
      return { el, plant, water: 0, flower: blooms[i], open: false };
    });
    const can = h('div', { class: 'ch-can', html: CAN });
    put(room, can, 14, 40);
    const done = finished();
    let point = null;
    let timer = null;
    let opened = 0;

    const tick = async () => {
      if (!ctx.alive) { clearInterval(timer); return; }
      const pot = point && pots.find((p) => !p.open && hits(point, p.el, 50));
      can.classList.toggle('pour', !!pot);
      if (!pot) return;
      pot.water += 1;
      choreSfx.drip();
      const b = pot.el.getBoundingClientRect();
      bit(room, '💧', { x: b.left + b.width * (0.3 + Math.random() * 0.4), y: b.top }, { dy: 50, size: 3.5, ms: 500 });
      pot.plant.style.transform = `scale(${1 + pot.water / NEED})`;
      if (pot.water === Math.round(NEED / 2)) { pot.plant.textContent = '🌿'; ctx.say(chorePhrase('grow')); }
      if (pot.water < NEED) return;
      pot.open = true;
      opened += 1;
      pot.plant.textContent = pot.flower;
      pot.plant.style.transform = 'scale(1.9)';
      speakable(pot.el, () => word(cw.flower));
      choreSfx.bloom();
      sparkle(pot.plant, 10);
      ctx.hintTarget = can;
      if (opened < n) { ctx.say(big ? countWord(opened) : chorePhrase('bloom')); return; }
      clearInterval(timer);
      timer = null;
      point = null;
      can.classList.remove('pour');
      can.dataset.done = '1';
      await sleep(300);
      await ctx.say(big ? countOf(cw.flower, n) : chorePhrase('bloom'));
      done.resolve();
    };

    carry(ctx, can, room, {
      say: () => word(cw.can),
      onPick: () => { clearInterval(timer); timer = setInterval(tick, 150); },
      onMove: (pt) => { point = pt; },
      onEnd: () => { clearInterval(timer); timer = null; point = null; can.classList.remove('pour'); },
    });
    pots.forEach((p) => speakable(p.el, () => word(p.open ? cw.flower : cw.sprout)));
    ctx.hintTarget = can;
    ctx.ask(() => chorePhrase('plants'));
    await done.p;
  },
};
