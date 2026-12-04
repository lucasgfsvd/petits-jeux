// "Trouve le même !" — the target is shown big; tap the identical picture.
// opts: pool, n [per level]
import { h, sample, shuffle, freshTarget } from '../core/ui.js';
import { speakable } from '../core/spoken.js';
import { choose } from '../core/choices.js';
import { visual } from '../core/render.js';
import { word } from '../core/i18n.js';
import { phrase } from '../data/phrases.js';

export async function round(ctx) {
  const pool = ctx.pool();
  const n = Math.min(ctx.lv(ctx.opts.n || [2, 3, 4]), pool.length);
  const target = freshTarget(ctx, pool);
  ctx.stage.append(speakable(h('div', { class: 'show' }, visual(target)), word(target)));
  ctx.ask(() => phrase('findSame'));
  await choose(ctx, {
    items: shuffle([target, ...sample(pool, n - 1, [target])]),
    correct: target,
    render: (it) => visual(it),
    after: (it) => word(it),
  });
}
