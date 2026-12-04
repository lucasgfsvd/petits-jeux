// "Qu'est-ce qui vient après ?" — continue the pattern (AB, AAB, ABB, ABC).
// opts: pool
import { h, pickOne, sample, shuffle } from '../core/ui.js';
import { speakable } from '../core/spoken.js';
import { choose } from '../core/choices.js';
import { visual } from '../core/render.js';
import { word } from '../core/i18n.js';
import { phrase } from '../data/phrases.js';
import { useStyle } from '../core/style.js';

useStyle('pattern', `
.pattern-row { flex-wrap: wrap; max-width: 95vw; }
.pattern-row .emo { font-size: clamp(44px, 9vmin, 90px); }
.pattern-row .slot { font-size: clamp(44px, 9vmin, 90px); line-height: 1; animation: hint 1.2s ease-in-out infinite; }
`);

const UNITS = [['AB'], ['AB', 'AAB', 'ABB'], ['ABC', 'AAB', 'ABB', 'AABB']];

export async function round(ctx) {
  const pool = ctx.pool();
  const unit = pickOne(ctx.lv(UNITS));
  const letters = [...new Set(unit)];
  const pick = sample(pool, letters.length);
  const map = Object.fromEntries(letters.map((l, i) => [l, pick[i]]));
  const len = Math.max(6, unit.length * 2 + 1);
  const seq = Array.from({ length: len + 1 }, (_, i) => map[unit[i % unit.length]]);
  const answer = seq.pop();

  const slot = h('span', { class: 'slot' }, '❓');
  ctx.stage.append(h('div', { class: 'show pattern-row' }, ...seq.map((it) => speakable(visual(it), word(it))), slot));

  const others = [...new Set(pick.filter((it) => it !== answer))];
  while (others.length < 2) others.push(...sample(pool, 1, [answer, ...others]));
  ctx.ask(() => phrase('whatNext'));
  await choose(ctx, {
    items: shuffle([answer, ...others.slice(0, 2)]),
    correct: answer,
    render: (it) => visual(it),
    after: (it) => {
      slot.replaceWith(speakable(visual(it), word(it)));
      return word(it);
    },
  });
}
