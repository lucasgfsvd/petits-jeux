// "When do we eat breakfast?" — tap morning, afternoon, evening or night.
// opts: n [dayparts shown per level]
import { h, shuffle, sample, freshTarget } from '../core/ui.js';
import { speakable } from '../core/spoken.js';
import { choose } from '../core/choices.js';
import { visual } from '../core/render.js';
import { lang, word } from '../core/i18n.js';
import { phrase } from '../data/phrases.js';
import { dayparts, dayActivities } from '../data/calendar.js';

export async function round(ctx) {
  const n = ctx.lv(ctx.opts.n || [2, 3, 4]);
  const act = freshTarget(ctx, dayActivities);
  const right = dayparts.find((d) => d.id === act.when);
  const items = shuffle([right, ...sample(dayparts, n - 1, [right])]);

  ctx.stage.append(speakable(h('div', { class: 'show' }, h('span', { class: 'emo' }, act.e)), () => act[lang()]));
  ctx.ask(() => act[lang()]);
  await choose(ctx, {
    items,
    correct: right,
    render: (d) => visual(d, 'emoji-label'),
    after: (d) => word(d),
    onWrong: (d) => phrase('itIs', word(d)),
  });
}
