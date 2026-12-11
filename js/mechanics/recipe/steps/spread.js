// Spread: rub the spoon of tomato sauce over the pizza base until it is red
// all over.
import { sleep } from '../../../core/ui.js';
import { word } from '../../../core/i18n.js';
import { speakable } from '../../../core/spoken.js';
import { sparkle } from '../../../core/celebrate.js';
import { recipePhrase } from '../../../data/phrases-recipe.js';
import { rw } from '../../../data/recipes.js';
import { put, bit, finished } from '../../chores/kit.js';
import { dishLook } from '../looks.js';
import { rubbing, rubMove } from '../rub.js';
import { recipeSfx } from '../sounds.js';

export default async function spread({ ctx, room, rc, big }) {
  const base = dishLook('pizza', rc.dish);
  const el = put(room, base.el, 58, 55);
  speakable(put(room, rw.sauce.e, 14, 70, { size: 11 }), word(rw.sauce)); // the jar it comes from
  const spoon = put(room, rw.spoon.e, 16, 32, { size: 14 });
  const need = big ? 1700 : 1200;
  let done = 0;
  const end = finished();

  rubbing(ctx, room, {
    tool: spoon,
    target: el,
    say: () => word(rw.sauce),
    onRub: async (px, pt) => {
      if (done >= need) return;
      done += px;
      rc.dish.sauce = Math.min(1, done / need);
      base.el.sauce.style.opacity = String(rc.dish.sauce);
      if (Math.random() < 0.2) { recipeSfx.stir(); bit(room, '🔴', pt, { dy: 10, ms: 400, size: 2.5 }); }
      if (done < need) return;
      spoon.dataset.done = '1';
      sparkle(el, 12);
      await ctx.say(recipePhrase('good'));
      await sleep(300);
      end.resolve();
    },
  });

  ctx.hintTarget = spoon;
  ctx.how = rubMove(spoon, el, 8);
  ctx.ask(() => recipePhrase('spread'), { picture: rw.sauce.e });
  await end.p;
}
