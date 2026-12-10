// "Qui est parti ?" — look at the pictures, a curtain falls, one has gone.
// opts: pool, n [per level: how many pictures are shown]
import { h, sample, shuffle } from '../core/ui.js';
import { speakable } from '../core/spoken.js';
import { choose } from '../core/choices.js';
import { visual } from '../core/render.js';
import { word } from '../core/i18n.js';
import { phrase } from '../data/phrases.js';
import { useStyle } from '../core/style.js';

useStyle('missing', `
.missing-row { position: relative; flex-wrap: wrap; max-width: 95vw; min-height: 120px; }
.missing-row .emo { font-size: clamp(54px, 11vmin, 100px); }
.missing-row .gap { font-size: clamp(54px, 11vmin, 100px); line-height: 1; opacity: .5; }
.curtain {
  position: absolute; inset: -6px; border-radius: var(--radius);
  background: repeating-linear-gradient(90deg, #c62828 0 26px, #b71c1c 26px 52px);
  display: grid; place-items: center; font-size: 60px;
  animation: curtain-in .4s ease-out;
}
@keyframes curtain-in { from { transform: scaleY(0); transform-origin: top; } }
`);

export async function round(ctx) {
  const pool = ctx.pool();
  const n = ctx.lv(ctx.opts.n || [3, 4, 5]);
  const shown = sample(pool, n);
  const gone = shown[Math.floor(Math.random() * n)];
  const cells = shown.map((it) => speakable(visual(it), word(it)));
  const row = h('div', { class: 'show missing-row' }, ...cells);
  ctx.stage.append(row);

  await ctx.ask(() => phrase('lookCarefully'), { picture: '👀' });
  await ctx.wait(1500 + n * 500);
  if (!ctx.alive) return;
  const curtain = h('div', { class: 'curtain' }, '🙈');
  row.append(curtain);
  await ctx.wait(1500);
  if (!ctx.alive) return;
  cells[shown.indexOf(gone)].replaceWith(h('span', { class: 'gap' }, '❓'));
  curtain.remove();

  const others = sample(pool, 2, shown);
  ctx.ask(() => phrase('whatsMissing'), { picture: '❓' });
  await choose(ctx, {
    items: shuffle([gone, ...others]),
    correct: gone,
    render: (it) => visual(it),
    after: (it) => phrase('itIs', word(it)),
  });
}
