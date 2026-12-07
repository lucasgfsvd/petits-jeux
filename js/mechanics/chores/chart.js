// The helper chart: one sticker slot per chore, kept between sessions. A chore
// done puts its sticker in; a full chart is a big party, then it starts again.
import { h, sleep } from '../../core/ui.js';
import { get, set } from '../../core/store.js';
import { useStyle } from '../../core/style.js';
import { speakable } from '../../core/spoken.js';
import { sparkle, confetti } from '../../core/celebrate.js';
import { sfx } from '../../core/sfx.js';
import { chorePhrase } from '../../data/phrases-chores.js';
import { choreSfx } from './sounds.js';

const KEY = 'choreChart';

useStyle('chores-chart', `
.ch-chart { display: flex; gap: 6px; padding: 6px 10px; background: #fffde7; border-radius: 18px; box-shadow: var(--shadow);
  border: 3px solid #ffe082; }
.ch-slot { width: clamp(34px, 6vmin, 50px); aspect-ratio: 1; border-radius: 50%; background: #fff8e1; border: 3px dashed #ffcc80;
  display: grid; place-items: center; font-size: clamp(20px, 3.8vmin, 32px); line-height: 1; }
.ch-slot.on { background: #fff; border: 3px solid #ffb300; }
.ch-slot.new { animation: ch-stick .7s; }
@keyframes ch-stick { 0% { transform: scale(2.6) rotate(-30deg); } 60% { transform: scale(.9); } }
`);

export function makeChart(chores) {
  const done = () => (get(KEY) || []).filter((id) => chores.some((c) => c.id === id));
  const slots = chores.map(() => h('span', { class: 'ch-slot' }));
  const el = speakable(h('div', { class: 'ch-chart' }, ...slots), () => chorePhrase('chartLabel'));
  const draw = () => {
    const ids = done();
    slots.forEach((s, i) => {
      const c = chores.find((x) => x.id === ids[i]);
      s.textContent = c ? c.icon : '';
      s.classList.toggle('on', !!c);
    });
  };
  draw();

  return {
    el,
    /** Ids already stickered (so the next chore can be a new one). */
    done,
    async add(ctx, chore) {
      const ids = done();
      if (!ids.includes(chore.id)) ids.push(chore.id);
      set(KEY, ids);
      draw();
      const slot = slots[ids.indexOf(chore.id)];
      slot.classList.add('new');
      choreSfx.ding();
      sparkle(slot, 10);
      await ctx.say(chorePhrase('sticker'));
      if (ids.length < chores.length || !ctx.alive) return;
      sfx.fanfare();
      confetti(50);
      await ctx.say(chorePhrase('chartFull'));
      await sleep(800);
      set(KEY, []);
      draw();
    },
  };
}
