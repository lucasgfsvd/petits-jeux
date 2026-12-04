// "Où il y en a le plus ?" — tap the bigger group, or the bigger number.
// opts: mode ('groups'|'digits'), max [per level]
import { randInt, pickOne, shuffle } from '../core/ui.js';
import { choose } from '../core/choices.js';
import { visual, emojiGroup } from '../core/render.js';
import { word } from '../core/i18n.js';
import { phrase } from '../data/phrases.js';
import { numbers } from '../data/basics.js';
import { counters } from '../data/counters.js';
import { useStyle } from '../core/style.js';

useStyle('compare', `
.compare-groups .card { width: clamp(220px, 40vmin, 400px); }
.group.in-card { padding: 12px; }
.group.in-card .emo-s { font-size: clamp(34px, 7vmin, 60px); }
`);

function twoDifferent(lo, hi) {
  const a = randInt(lo, hi);
  let b = randInt(lo, hi - 1);
  if (b >= a) b += 1;
  return [a, b];
}

export async function round(ctx) {
  const max = ctx.lv(ctx.opts.max || [5]);
  if (ctx.opts.mode === 'digits') {
    const [a, b] = twoDifferent(0, max);
    const items = [numbers[a], numbers[b]];
    ctx.ask(() => phrase('biggerNumber'));
    await choose(ctx, {
      items,
      correct: numbers[Math.max(a, b)],
      render: (it) => visual(it, 'number'),
      after: (it) => word(it),
    });
    return;
  }
  const [a, b] = twoDifferent(1, max);
  const e = pickOne(counters);
  const items = shuffle([{ n: a }, { n: b }]);
  ctx.ask(() => phrase('more'));
  await choose(ctx, {
    items,
    correct: (it) => it.n === Math.max(a, b),
    render: (it) => emojiGroup(e, it.n, 'in-card'),
    onWrong: (it) => phrase('itIs', word(numbers[it.n])),
    after: (it) => word(numbers[it.n]),
    cls: 'compare-groups',
  });
}
