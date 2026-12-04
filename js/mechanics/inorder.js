// Days or months in order: n consecutive ones (wrapping Sunday→Monday,
// December→January) shown shuffled; tap them in order. Each says its name.
// opts: pool, n [per level], prompt ('daysInOrder' | 'monthsInOrder')
import { h, shuffle, randInt } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { useStyle } from '../core/style.js';
import { label } from '../core/i18n.js';
import { calPhrase } from '../data/phrases-calendar.js';

useStyle('inorder', `
.ino-row { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; max-width: 980px; }
.ino-card { position: relative; background: var(--card); border-radius: 24px; box-shadow: var(--shadow);
  width: clamp(120px, 20vmin, 170px); min-height: clamp(110px, 18vmin, 160px); padding: 10px 6px;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; }
.ino-card .ino-e { font-size: clamp(44px, 9vmin, 76px); line-height: 1; }
.ino-card .ino-w { font-size: clamp(20px, 3.6vmin, 30px); font-weight: 800; text-align: center; }
.ino-card.done { background: #c8e6c9; }
.ino-num { position: absolute; top: -12px; left: -12px; width: 44px; height: 44px; border-radius: 50%;
  background: var(--good); color: #fff; font-weight: 800; font-size: 26px; display: grid; place-items: center;
  box-shadow: var(--shadow); }
`);

export function round(ctx) {
  const pool = ctx.pool();
  const n = Math.min(ctx.lv(ctx.opts.n || [4, 5, 7]), pool.length - 1);
  let start = randInt(0, pool.length - 1);
  if (start === ctx.last) start = (start + 1) % pool.length;
  ctx.last = start;
  const seq = Array.from({ length: n }, (_, i) => pool[(start + i) % pool.length]);

  const cards = seq.map((it) => h('button', { class: 'ino-card' },
    it.e ? h('span', { class: 'ino-e' }, it.e) : null,
    h('span', { class: 'ino-w' }, label(it))));
  ctx.stage.append(h('div', { class: 'ino-row' }, ...shuffle(cards)));
  ctx.ask(() => calPhrase(ctx.opts.prompt || 'daysInOrder'));

  return new Promise((resolve) => {
    let next = 0;
    ctx.hintTarget = cards[0];
    cards.forEach((card, i) => card.addEventListener('pointerdown', async (e) => {
      e.preventDefault();
      if (next >= cards.length) return;
      if (card.classList.contains('done')) { ctx.say(label(seq[i])); return; }
      if (i !== next) {
        ctx.wrong(card);
        ctx.say(label(seq[i]));
        return;
      }
      card.classList.add('done');
      card.append(h('span', { class: 'ino-num' }, String(i + 1)));
      next += 1;
      ctx.misses = 0;
      ctx.hintTarget = cards[next] || null;
      if (next === cards.length) {
        await ctx.say(label(seq[i]));
        await ctx.right(card);
        resolve();
      } else {
        sfx.tap();
        ctx.say(label(seq[i]));
      }
    }));
  });
}
