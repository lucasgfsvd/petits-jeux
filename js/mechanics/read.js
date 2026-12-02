// "Lis le mot !" — read the written word, tap its picture. The word is said
// only after the right answer, so the child really reads.
// opts: pool, n [per level]
import { h, sample, shuffle, freshTarget } from '../core/ui.js';
import { choose } from '../core/choices.js';
import { visual } from '../core/render.js';
import { word } from '../core/i18n.js';
import { phrase } from '../data/phrases.js';

export async function round(ctx) {
  const pool = ctx.pool();
  const n = Math.min(ctx.lv(ctx.opts.n || [2, 3, 4]), pool.length);
  const target = freshTarget(ctx, pool);
  ctx.stage.append(h('div', { class: 'show' }, visual(target, 'word')));
  ctx.ask(() => phrase('readIt'));
  await choose(ctx, {
    items: shuffle([target, ...sample(pool, n - 1, [target])]),
    correct: target,
    render: (it) => visual(it),
    after: (it) => word(it),
  });
}
