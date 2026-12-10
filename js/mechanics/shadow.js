// Drag each picture onto its black silhouette.
// opts: pool, n: [per level]
import { h, shuffle, sample, sleep } from '../core/ui.js';
import { speakable } from '../core/spoken.js';
import { draggable, hits } from '../core/drag.js';
import { visual } from '../core/render.js';
import { word } from '../core/i18n.js';
import { phrase } from '../data/phrases.js';
import { sfx } from '../core/sfx.js';
import { useStyle } from '../core/style.js';
import { backdrop } from './backdrop/backdrop.js';

useStyle('shadow', `
.sh-row { display: flex; justify-content: center; gap: clamp(14px, 3vw, 36px); flex-wrap: wrap; width: 100%; }
.sh-slot { width: clamp(120px, 22vmin, 190px); aspect-ratio: 1; border-radius: 28px; border: 5px dashed #d7ccc8;
  display: grid; place-items: center; background: #fffdf7; }
.sh-slot .emo { filter: brightness(0); opacity: .35; }
.sh-slot.filled { border-style: solid; border-color: var(--good); background: #e8f5e9; }
.sh-slot.filled .emo { filter: none; opacity: 1; }
.sh-piece { width: clamp(110px, 20vmin, 170px); aspect-ratio: 1; display: grid; place-items: center;
  background: #fff; border-radius: 28px; box-shadow: var(--shadow); }
.sh-piece.done { visibility: hidden; }
`);

export async function round(ctx) {
  const pool = ctx.pool();
  const n = Math.min(ctx.lv(ctx.opts.n || [2, 3, 3]), pool.length);
  const items = sample(pool, n);
  const slots = items.map((it) => h('div', { class: 'sh-slot' }, visual(it)));
  const pieces = items.map((it) => speakable(h('div', { class: 'sh-piece' }, visual(it)), word(it)));
  backdrop(ctx, 'theatre');
  ctx.stage.append(
    h('div', { class: 'sh-row' }, ...shuffle(slots)),
    h('div', { class: 'sh-row' }, ...shuffle(pieces)),
  );

  let left = n;
  const nextHint = () => { ctx.hintTarget = pieces.find((p) => !p.classList.contains('done')) || null; };
  nextHint();
  ctx.ask(() => phrase('dragShadow'));
  ctx.how = () => ctx.hintTarget && { move: 'drag', from: ctx.hintTarget, to: slots[pieces.indexOf(ctx.hintTarget)] };

  await new Promise((resolve) => {
    items.forEach((it, i) => {
      draggable(pieces[i], {
        places: () => slots.filter((s) => !s.classList.contains('filled')),
        onDrop: async (pt, el) => {
          if (hits(pt, slots[i], 40)) {
            el.classList.add('done');
            slots[i].classList.add('filled');
            sfx.drop();
            left -= 1;
            nextHint();
            ctx.say(word(it));
            if (left === 0) resolve();
            return true;
          }
          const other = slots.find((s, j) => j !== i && !s.classList.contains('filled') && hits(pt, s, 0));
          if (other) ctx.wrong(el);
          return false;
        },
      });
    });
  });
  await sleep(900);
  await ctx.right(null);
}
