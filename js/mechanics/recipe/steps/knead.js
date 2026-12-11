// Knead: tap (pat, squash) the lumpy dough until it is a smooth ball.
// Big world: the pats are counted aloud.
import { sleep, flash } from '../../../core/ui.js';
import { makeDraggable } from '../../../core/grab.js';
import { sparkle } from '../../../core/celebrate.js';
import { countWord } from '../../../data/phrases-chores.js';
import { recipePhrase } from '../../../data/phrases-recipe.js';
import { put, bit, finished } from '../../chores/kit.js';
import { dough } from '../looks.js';
import { recipeSfx } from '../sounds.js';

export default async function knead({ ctx, room, step, big, amt }) {
  const ball = dough(true);
  const el = put(room, ball, 50, 55);
  const n = amt(step.n);
  let k = 0;
  const end = finished();

  makeDraggable(el, {
    mode: 'none',
    lift: false,
    enabled: () => ctx.alive && k < n,
    onTap: async (_, pt) => {
      k += 1;
      recipeSfx.pat();
      flash(ball, 'squash', 180);
      bit(room, '☁️', pt, { dx: Math.random() * 80 - 40, dy: -50, size: 4, ms: 600 });
      if (k * 2 >= n) ball.classList.remove('lumpy');
      if (big) ctx.say(countWord(k));
      if (k < n) return;
      sparkle(ball, 12);
      await sleep(big ? 600 : 200);
      await ctx.say(recipePhrase('good'));
      end.resolve();
    },
  });

  ctx.hintTarget = el;
  ctx.how = () => ({ move: 'tap', from: el });
  ctx.ask(() => recipePhrase('knead'), { picture: '✋' });
  await end.p;
}
