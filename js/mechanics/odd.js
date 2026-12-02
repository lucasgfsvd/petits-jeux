// "Lequel est différent ?" — all from one family except one.
// opts: groups (arrays of items), n [per level]
import { pickOne, sample, shuffle } from '../core/ui.js';
import { choose } from '../core/choices.js';
import { visual } from '../core/render.js';
import { word } from '../core/i18n.js';
import { phrase } from '../data/phrases.js';

export async function round(ctx) {
  const groups = ctx.opts.groups;
  const n = ctx.lv(ctx.opts.n || [3, 4, 4]);
  let main = pickOne(groups);
  if (main === ctx.last && groups.length > 1) main = pickOne(groups.filter((g) => g !== main));
  ctx.last = main;
  const other = pickOne(groups.filter((g) => g !== main));
  const intruder = pickOne(other);

  ctx.ask(() => phrase('oddOne'));
  await choose(ctx, {
    items: shuffle([intruder, ...sample(main, n - 1)]),
    correct: intruder,
    render: (it) => visual(it),
    after: (it) => word(it),
  });
}
