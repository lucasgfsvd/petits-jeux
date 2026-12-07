// Yesterday / today / tomorrow: the week as a strip (Monday…Sunday) with a
// random "today" marked ⭐. "Aujourd'hui, c'est jeudi. Demain, c'est quel jour ?"
// Levels: 0 tomorrow, 1 tomorrow or yesterday, 2 also the day after / before.
import { h, randInt, pickOne } from '../core/ui.js';
import { choose } from '../core/choices.js';
import { useStyle } from '../core/style.js';
import { label, lang } from '../core/i18n.js';
import { days } from '../data/calendar.js';
import { calPhrase } from '../data/phrases-calendar.js';

useStyle('week', `
.week-strip { flex-wrap: nowrap; gap: 10px; max-width: 1080px; }
.week-strip .card { width: clamp(84px, 13vmin, 140px); aspect-ratio: auto; min-height: clamp(130px, 22vmin, 190px);
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; padding: 8px 4px; position: relative; }
.wk-short { font-size: clamp(34px, 7vmin, 60px); font-weight: 800; line-height: 1; white-space: nowrap; }
.wk-short.long { font-size: clamp(22px, 4.2vmin, 36px); }
.wk-full { font-size: clamp(13px, 2.3vmin, 18px); font-weight: 700; text-align: center; }

.week-strip .card:has(.wk-star) { background: #fff8c4; outline: 5px solid var(--accent); }
.wk-star { position: absolute; top: -26px; font-size: 40px; }
.wk-label { position: absolute; bottom: -30px; font-size: 18px; font-weight: 800; white-space: nowrap; }
@media (max-width: 760px) { .week-strip { gap: 5px; } .week-strip .card { width: 13vw; } .wk-full { display: none; } }
`);

const QUESTIONS = [
  { key: 'tomorrow', off: 1 },
  { key: 'yesterday', off: -1 },
  { key: 'dayAfterTomorrow', off: 2 },
  { key: 'dayBeforeYesterday', off: -2 },
];

export async function round(ctx) {
  const kinds = QUESTIONS.slice(0, ctx.lv(ctx.opts.kinds || [1, 2, 4]));
  let ti = randInt(0, 6);
  if (ti === ctx.last) ti = (ti + 3) % 7;
  ctx.last = ti;
  const q = pickOne(kinds);
  const today = days[ti];
  const target = days[(ti + q.off + 7) % 7];

  ctx.ask(() => `${calPhrase('today', label(today))} ${calPhrase(q.key)}`);
  await choose(ctx, {
    items: days,
    correct: target,
    cls: 'week-strip',
    render: (d) => {
      const kids = [
        h('span', { class: `wk-short${d.short[lang()].length > 1 ? ' long' : ''}` }, d.short[lang()]),
        h('span', { class: 'wk-full' }, label(d)),
      ];
      if (d === today) {
        kids.push(h('span', { class: 'wk-star' }, '⭐'), h('span', { class: 'wk-label' }, calPhrase('todayWord')));
      }
      return h('span', { style: { display: 'contents' } }, ...kids);
    },
    after: (d) => label(d),
  });
}

