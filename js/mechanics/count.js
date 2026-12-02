// "Combien ?" — count the pictures, tap the number.
// opts: max [per level]
import { h, randInt, pickOne, sample, shuffle } from '../core/ui.js';
import { choose } from '../core/choices.js';
import { visual, emojiGroup } from '../core/render.js';
import { word } from '../core/i18n.js';
import { phrase } from '../data/phrases.js';
import { numbers } from '../data/basics.js';
import { counters } from '../data/counters.js';

export async function round(ctx) {
  const max = ctx.lv(ctx.opts.max || [3, 4, 5]);
  let n = randInt(1, max);
  if (n === ctx.last && max > 1) n = (n % max) + 1;
  ctx.last = n;
  const target = numbers[n];
  const others = sample(numbers.slice(1, Math.max(max, 3) + 1), 2, [target]);

  ctx.stage.append(h('div', { class: 'show' }, emojiGroup(pickOne(counters), n)));
  ctx.ask(() => phrase('howMany'));
  await choose(ctx, {
    items: shuffle([target, ...others]).sort((a, b) => a.n - b.n),
    correct: target,
    render: (it) => visual(it, 'number'),
    after: (it) => word(it),
  });
}
