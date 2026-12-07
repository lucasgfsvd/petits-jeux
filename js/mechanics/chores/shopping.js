// Put the shopping away: things come out of the bag; cold things go in the
// fridge (its door opens while you carry something). Big world: the rest goes
// in the cupboard — sorting cold from not cold.
import { h, sample, shuffle, flash } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { word } from '../../core/i18n.js';
import { sfx } from '../../core/sfx.js';
import { speakable } from '../../core/spoken.js';
import { sparkle } from '../../core/celebrate.js';
import { cw, coldThings, dryThings } from '../../data/words-chores.js';
import { chorePhrase } from '../../data/phrases-chores.js';
import { put, carry, finished } from './kit.js';
import { choreSfx } from './sounds.js';

useStyle('chores-shopping', `
.ch-fridge { width: 26vmin; height: 52vmin; border-radius: 18px; background: #eceff1; box-shadow: var(--shadow); position: relative;
  border: 4px solid #b0bec5; display: flex; flex-direction: column; justify-content: space-around; padding: 2vmin; perspective: 600px; }
.ch-fridge .shelf { min-height: 9vmin; border-bottom: 5px solid #90caf9; display: flex; flex-wrap: wrap; align-items: flex-end;
  justify-content: center; font-size: 6vmin; line-height: 1; }
.ch-fridge .door { position: absolute; inset: -4px; border-radius: 18px; background: linear-gradient(90deg, #f5f5f5, #e0e0e0);
  border: 4px solid #b0bec5; transform-origin: 0 50%; transition: transform .35s; display: grid; place-items: center; font-size: 8vmin; }
.ch-fridge .door::after { content: ''; position: absolute; right: 10%; top: 30%; width: 1.6vmin; height: 16vmin; background: #90a4ae; border-radius: 1vmin; }
.ch-fridge.open .door { transform: rotateY(-75deg); }
.ch-cupboard { width: 28vmin; height: 36vmin; border-radius: 12px; background: #d7a86e; box-shadow: var(--shadow); border: 5px solid #a1887f;
  display: flex; flex-direction: column; justify-content: space-around; padding: 1.5vmin; }
.ch-cupboard .shelf { min-height: 9vmin; border-bottom: 6px solid #8d6e63; display: flex; flex-wrap: wrap; align-items: flex-end;
  justify-content: center; font-size: 6vmin; line-height: 1; }
`);

function storage(cls, nShelves, inner = []) {
  const shelves = Array.from({ length: nShelves }, () => h('div', { class: 'shelf' }));
  return { el: h('div', { class: cls }, ...shelves, ...inner), shelves };
}

export default {
  id: 'shopping',
  icon: '🥛',
  room: 'kitchen',
  by: 'family',
  async run({ ctx, room, big }) {
    const cold = sample(coldThings, 3);
    const dry = big ? sample(dryThings, 3) : [];
    const things = shuffle([...cold, ...dry]);
    const fridge = storage('ch-fridge', 3, [h('div', { class: 'door' }, '❄️')]);
    const fEl = speakable(put(room, fridge.el, big ? 56 : 72, 52), word(cw.fridge));
    const cup = big ? storage('ch-cupboard', 2) : null;
    const cEl = big ? speakable(put(room, cup.el, 84, 60), word(cw.cupboard)) : null;
    put(room, '🛍️', 12, 40, { size: 16 });
    const done = finished();
    let left = things.length;
    let k = 0;
    const open = (on) => { fridge.el.classList.toggle('open', on); if (on) choreSfx.door(); };

    const items = things.map((t, i) => {
      const isCold = cold.includes(t);
      const el = put(room, t.e, 10 + (i % 3) * 13, 66 + Math.floor(i / 3) * 18, { size: 10 });
      return carry(ctx, el, room, {
        say: () => word(t),
        targets: () => (cEl ? [fEl, cEl] : [fEl]),
        pad: 20,
        onPick: () => open(true),
        onEnd: () => setTimeout(() => open(false), 500),
        drop: (target) => {
          const right = isCold ? fEl : cEl;
          if (target !== right) {
            sfx.bad();
            flash(right, 'hint', 1600);
            ctx.say(chorePhrase(isCold ? 'isCold' : 'notCold', word(t)));
            return false;
          }
          el.dataset.done = '1';
          el.classList.add('gone');
          const store = isCold ? fridge : cup;
          store.shelves[(k++) % store.shelves.length].append(h('span', {}, t.e));
          choreSfx.plop();
          sparkle(right, 6);
          ctx.say(word(t));
          left -= 1;
          ctx.hintTarget = items.find((x) => !x.dataset.done) || null;
          if (!left) setTimeout(done.resolve, 1000);
          return true;
        },
      });
    });
    ctx.hintTarget = items[0];
    ctx.ask(() => chorePhrase(big ? 'shoppingBig' : 'shopping'));
    await done.p;
  },
};
