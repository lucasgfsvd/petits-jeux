// "Qu'est-ce qui vient après mardi ?" — the day is shown big; tap the next
// (or, at the levels opts.before allows, the previous) day.
// opts: pool (days), n [per level], before [per level: ask "before" half the time]
import { h, shuffle, sample, randInt } from '../core/ui.js';
import { speakable } from '../core/spoken.js';
import { choose } from '../core/choices.js';
import { useStyle } from '../core/style.js';
import { label } from '../core/i18n.js';
import { calPhrase } from '../data/phrases-calendar.js';

useStyle('nextitem', `
.nxt-show { font-size: clamp(40px, 9vmin, 72px); font-weight: 800; padding: 22px 40px; }
.nxt-show .nxt-arrow { font-size: .8em; opacity: .6; }
.nxt-day { font-size: clamp(20px, 3.8vmin, 32px); font-weight: 800; text-align: center; padding: 0 6px; white-space: nowrap; }
`);

export async function round(ctx) {
  const pool = ctx.pool();
  const n = Math.min(ctx.lv(ctx.opts.n || [3, 3, 4]), pool.length);
  const before = ctx.lv(ctx.opts.before || [false]) && Math.random() < 0.5;
  let i = randInt(0, pool.length - 1);
  if (i === ctx.last) i = (i + 1) % pool.length;
  ctx.last = i;
  const given = pool[i];
  const target = pool[(i + (before ? -1 : 1) + pool.length) % pool.length];
  const items = shuffle([target, ...sample(pool, n - 1, [target, given])]);

  ctx.stage.append(speakable(h('div', { class: 'show nxt-show' },
    before ? h('span', { class: 'nxt-arrow' }, '❓ ⬅') : null,
    h('span', {}, label(given)),
    before ? null : h('span', { class: 'nxt-arrow' }, '➡ ❓')), label(given)));
  ctx.ask(() => calPhrase(before ? 'before' : 'after', label(given)));
  await choose(ctx, {
    items,
    correct: target,
    render: (it) => h('span', { class: 'nxt-day' }, label(it)),
    after: (it) => label(it),
  });
}
