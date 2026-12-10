// "Où est le chat ?" — hear a word, tap its picture.
// opts: pool, kind ('emoji'|'color'|'shape'|'number'|'letter'), n: [per level],
//       prompt ('whereIs'|'whoIs'|'popThe'), say (item => spoken word),
//       wrongSay (false = don't name the wrong pick), caption (show the word).
import { shuffle, sample, freshTarget } from '../core/ui.js';
import { choose } from '../core/choices.js';
import { visual } from '../core/render.js';
import { word } from '../core/i18n.js';
import { phrase } from '../data/phrases.js';
import { backdrop } from './backdrop/backdrop.js';

export async function round(ctx) {
  const o = ctx.opts;
  const pool = ctx.pool();
  const n = Math.min(ctx.lv(o.n || [2, 3, 4]), pool.length);
  const target = freshTarget(ctx, pool);
  const items = shuffle([target, ...sample(pool, n - 1, [target])]);
  const spoken = (it) => (o.say ? o.say(it) : word(it));
  const kind = o.caption && (o.kind || 'emoji') === 'emoji' ? 'emoji-label' : (o.kind || 'emoji');

  backdrop(ctx); // only games listed in backdrop.js (the seasons)
  ctx.ask(() => phrase(o.prompt || 'whereIs', spoken(target)), { picture: () => visual(target, o.kind || 'emoji') });
  await choose(ctx, {
    items,
    correct: target,
    render: (it) => visual(it, kind),
    after: (it) => spoken(it),
    onWrong: o.wrongSay === false ? null : (it) => phrase('itIs', spoken(it)),
  });
}
