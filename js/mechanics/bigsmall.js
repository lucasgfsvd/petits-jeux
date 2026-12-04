// "Touche le plus grand !" / "le plus petit" — the same picture in different sizes.
// opts: pool, n [per level]
import { h, pickOne, shuffle } from '../core/ui.js';
import { choose } from '../core/choices.js';
import { phrase } from '../data/phrases.js';
import { word } from '../core/i18n.js';
import { useStyle } from '../core/style.js';

useStyle('bigsmall', `
.bs-emo { line-height: 1; display: block; }
`);

const SIZES = [0.32, 0.6, 0.95];

export async function round(ctx) {
  const pool = ctx.pool();
  const n = ctx.lv(ctx.opts.n || [2, 3, 3]);
  const item = pickOne(pool.filter((it) => it.e && it.id !== ctx.last?.id)) || pickOne(pool);
  ctx.last = item;
  ctx.wantBig = !ctx.wantBig; // alternate every round
  const want = ctx.wantBig;
  const sizes = n === 2 ? [SIZES[0], SIZES[2]] : SIZES;
  const best = want ? Math.max(...sizes) : Math.min(...sizes);

  ctx.ask(() => phrase(want ? 'biggest' : 'smallest'));
  await choose(ctx, {
    items: shuffle(sizes),
    correct: best,
    onWrong: () => word(item),
    after: () => word(item),
    render: (s) => h('span', { class: 'bs-emo', style: { fontSize: `calc(clamp(120px, 26vmin, 220px) * ${s})` } }, item.e),
  });
}
