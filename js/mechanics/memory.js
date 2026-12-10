// Memory pairs: flip two cards, find the same picture. Each flip says the word.
// opts: pool, pairs: [per level]
import { h, sample, shuffle, sleep } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { sparkle } from '../core/celebrate.js';
import { useStyle } from '../core/style.js';
import { word } from '../core/i18n.js';
import { phrase } from '../data/phrases.js';
import { backdrop } from './backdrop/backdrop.js';

useStyle('memory', `
.mem-field { flex: 1; align-self: stretch; display: grid; place-items: center; }
.mem-grid { display: grid; gap: 12px; justify-content: center; }
.mem-card { width: var(--s); height: var(--s); perspective: 700px; display: block; }
.mem-in { display: block; position: relative; width: 100%; height: 100%; transition: transform .35s; transform-style: preserve-3d; }
.mem-card.open .mem-in { transform: rotateY(180deg); }
.mem-face {
  position: absolute; inset: 0; border-radius: 22px; display: grid; place-items: center;
  backface-visibility: hidden; -webkit-backface-visibility: hidden; box-shadow: var(--shadow);
}
.mem-back { background: linear-gradient(135deg, #ffb74d, #ff8a65); font-size: calc(var(--s) * .38); }
.mem-front { background: #fff; transform: rotateY(180deg); font-size: calc(var(--s) * .62); line-height: 1; }
.mem-card.matched .mem-front { background: #c8e6c9; }
`);

const GAP = 12;

/** Biggest square card size that fits n cards in W×H. */
function layout(n, W, H) {
  let best = { cols: n, s: 0 };
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols);
    const s = Math.min((W - GAP * (cols - 1)) / cols, (H - GAP * (rows - 1)) / rows);
    if (s > best.s) best = { cols, s };
  }
  return { cols: best.cols, s: Math.floor(Math.min(best.s, 200)) };
}

export function round(ctx) {
  const pool = ctx.pool();
  const pairs = Math.min(ctx.lv(ctx.opts.pairs || [2, 3, 4]), pool.length);
  const deck = shuffle(sample(pool, pairs).flatMap((it) => [it, it]));
  const field = h('div', { class: 'mem-field' });
  backdrop(ctx, 'picnic');
  ctx.stage.append(field);
  const r = field.getBoundingClientRect();
  const { cols, s } = layout(deck.length, r.width, r.height);
  const grid = h('div', { class: 'mem-grid', style: { gridTemplateColumns: `repeat(${cols}, ${s}px)` } });
  grid.style.setProperty('--s', `${s}px`);
  field.append(grid);
  ctx.ask(() => phrase('memory'));
  ctx.how = () => ({ move: 'tap', from: grid.querySelector('.mem-card:not(.open):not(.matched)') });

  return new Promise((resolve) => {
    let open = [];
    let busy = false;
    let matched = 0;
    for (const item of deck) {
      const card = h('button', { class: 'mem-card' },
        h('span', { class: 'mem-in' },
          h('span', { class: 'mem-face mem-back' }, '⭐'),
          h('span', { class: 'mem-face mem-front' }, item.e)));
      card.item = item;
      card.addEventListener('pointerdown', async (e) => {
        e.preventDefault();
        if (card.classList.contains('open')) { ctx.say(word(item)); return; }
        if (busy) return;
        sfx.flip();
        card.classList.add('open');
        ctx.say(word(item));
        open.push(card);
        if (open.length < 2) return;
        const [a, b] = open;
        open = [];
        if (a.item === b.item) {
          a.classList.add('matched');
          b.classList.add('matched');
          sfx.good();
          sparkle(b, 6);
          matched += 1;
          if (matched === pairs) {
            await sleep(600);
            await ctx.right(null);
            resolve();
          }
        } else {
          busy = true;
          await sleep(1100);
          a.classList.remove('open');
          b.classList.remove('open');
          busy = false;
        }
      });
      grid.append(card);
    }
  });
}
