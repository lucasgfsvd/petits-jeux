// Tidy the toys: toys lie on the floor; drag each into the toy box. Big world:
// books are there too and go on the shelf (sorting). Each one says its name.
import { h, sample, shuffle, flash } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { word } from '../../core/i18n.js';
import { sfx } from '../../core/sfx.js';
import { speakable } from '../../core/spoken.js';
import { sparkle } from '../../core/celebrate.js';
import { cw, toys, books } from '../../data/words-chores.js';
import { chorePhrase, countWord } from '../../data/phrases-chores.js';
import { put, carry, finished } from './kit.js';
import { choreSfx } from './sounds.js';

useStyle('chores-toys', `
.ch-box { width: 30vmin; height: 22vmin; border-radius: 10px 10px 18px 18px; background: linear-gradient(#ff8a65, #f4511e);
  box-shadow: var(--shadow); position: relative; display: flex; align-items: flex-start; justify-content: center; flex-wrap: wrap;
  gap: 0; font-size: 5vmin; padding-top: 1vmin; overflow: hidden; border-top: 2.4vmin solid #d84315; }
.ch-box::after { content: '★'; position: absolute; bottom: 6%; left: 50%; transform: translateX(-50%); color: #ffeb3b; font-size: 7vmin; }
.ch-shelf { width: 26vmin; height: 34vmin; border-radius: 8px; box-shadow: var(--shadow); background:
  linear-gradient(#8d6e63 0 5%, #d7ccc8 5% 47%, #8d6e63 47% 53%, #d7ccc8 53% 95%, #8d6e63 95%);
  display: flex; flex-wrap: wrap; align-content: space-around; justify-content: center; font-size: 6vmin; padding: 1.5vmin 1vmin; }
`);

export default {
  id: 'toys',
  icon: '🧸',
  room: 'living',
  by: 'family',
  async run({ ctx, room, big }) {
    const things = shuffle([...sample(toys, big ? 4 : ctx.lv([3, 4, 4])), ...(big ? sample(books, 2) : [])]);
    const box = speakable(put(room, h('div', { class: 'ch-box' }), big ? 56 : 80, 72), word(cw.toyBox));
    const shelf = big ? speakable(put(room, h('div', { class: 'ch-shelf' }), 86, 52), word(cw.shelf)) : null;
    const spots = [[12, 30], [30, 52], [14, 78], [38, 82], [30, 22], [52, 28], [60, 30]];
    const done = finished();
    let left = things.length;
    let n = 0;

    const items = things.map((t, i) => {
      const isBook = books.includes(t);
      const el = put(room, t.e, spots[i][0], spots[i][1], { size: 12 });
      el.style.rotate = `${(i % 2 ? 1 : -1) * (10 + i * 7)}deg`;
      return carry(ctx, el, room, {
        say: () => word(t),
        targets: () => (shelf ? [box, shelf] : [box]),
        drop: (target) => {
          const right = isBook ? shelf : box;
          if (target !== right) {
            sfx.bad();
            flash(right, 'hint', 1600);
            ctx.say(chorePhrase(isBook ? 'bookShelf' : 'toyBox'));
            return false;
          }
          el.dataset.done = '1';
          el.classList.add('gone');
          right.firstChild.append(h('span', {}, t.e));
          choreSfx.plop();
          sparkle(right, 6);
          n += 1;
          ctx.say(big ? countWord(n) : word(t));
          left -= 1;
          ctx.hintTarget = items.find((x) => !x.dataset.done) || null;
          if (!left) setTimeout(done.resolve, 900);
          return true;
        },
      });
    });
    ctx.hintTarget = items[0];
    ctx.ask(() => chorePhrase(big ? 'toysBig' : 'toys'));
    await done.p;
  },
};
