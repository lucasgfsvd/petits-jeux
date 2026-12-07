// Set the table: the family sits around it; put one plate on each place mat.
// Big world: 3 or 4 people, a pile with spare plates (count, don't empty the
// pile), then a fork beside every plate. Each one placed is counted aloud.
import { h, sample, sleep, randInt } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { word } from '../../core/i18n.js';
import { speakable } from '../../core/spoken.js';
import { sparkle } from '../../core/celebrate.js';
import { cw, people } from '../../data/words-chores.js';
import { chorePhrase, countWord } from '../../data/phrases-chores.js';
import { put, carry, settle, finished } from './kit.js';
import { choreSfx } from './sounds.js';

useStyle('chores-table', `
.ch-tabletop { position: absolute; left: 26%; top: 34%; width: 66%; height: 36%; border-radius: 30px; background: #a1887f;
  box-shadow: 0 12px 0 #6d4c41; }
.ch-mat { width: 14vmin; height: 14vmin; border-radius: 50%; background: rgba(255,255,255,.35); border: 4px dashed rgba(255,255,255,.8); }
.ch-plate2 { width: 12vmin; height: 12vmin; border-radius: 50%; background: radial-gradient(circle, #fff 0 55%, #90caf9 56% 64%, #fff 65%);
  box-shadow: 0 3px 0 rgba(0,0,0,.18); }
.ch-diner { font-size: 13vmin; line-height: 1; }
`);

export default {
  id: 'table',
  icon: '🍴',
  room: 'kitchen',
  by: 'family',
  async run({ ctx, room, big }) {
    const n = big ? randInt(3, 4) : 2;
    const xs = Array.from({ length: n }, (_, i) => 26 + ((i + 0.5) * 66) / n);
    room.append(speakable(h('div', { class: 'ch-tabletop' }), word(cw.table)));
    sample(people, n).forEach((e, i) => put(room, e, xs[i], 22, { cls: 'ch-diner' }));
    const mats = xs.map((x) => ({ el: put(room, h('div', { class: 'ch-mat' }), x, 50), plate: null, fork: null }));

    // a pile of plates (spares in the big world), then forks
    const pile = async (count, make, thing, key, dx) => {
      const ready = finished();
      let placed = 0;
      const els = Array.from({ length: count }, (_, i) => {
        const [x, y] = key === 'fork' ? [7 + (i % 3) * 6, 64 + Math.floor(i / 3) * 16] : [12, 76 - i * 3];
        const el = put(room, make(), x, y);
        return carry(ctx, el, room, {
          say: () => word(thing),
          targets: () => mats.filter((m) => !m[key]).map((m) => m.el),
          drop: (target) => {
            const m = mats.find((x) => x.el === target);
            m[key] = el;
            el.dataset.done = '1';
            settle(el, room, target, dx, 0);
            choreSfx.plop();
            sparkle(target, 5);
            placed += 1;
            ctx.say(countWord(placed));
            ctx.hintTarget = els.find((x) => !x.dataset.done) || null;
            if (placed === n) { els.forEach((x) => { x.dataset.done = '1'; }); setTimeout(ready.resolve, 800); }
            return true;
          },
        });
      });
      ctx.hintTarget = els[els.length - 1];
      return ready.p;
    };

    ctx.ask(() => (big ? chorePhrase('tableBig', n) : chorePhrase('table')));
    await pile(big ? n + 2 : n, () => h('div', { class: 'ch-plate2' }), cw.plate, 'plate', 0);
    if (big && ctx.alive) {
      ctx.ask(() => chorePhrase('forks'));
      await pile(n + 1, () => h('span', { style: { fontSize: '8vmin' } }, cw.fork.e), cw.fork, 'fork', 6);
    }
    if (!ctx.alive) return;
    await sleep(300);
    await ctx.say(chorePhrase('tableDone'));
  },
};
