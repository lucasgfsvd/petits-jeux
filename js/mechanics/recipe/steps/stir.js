// Stir: rub the spoon round in the bowl (or pot) — or the finger right in it —
// until everything melts into one smooth colour (a salad gets tossed instead).
import { sleep } from '../../../core/ui.js';
import { word } from '../../../core/i18n.js';
import { sparkle } from '../../../core/celebrate.js';
import { recipePhrase } from '../../../data/phrases-recipe.js';
import { rw } from '../../../data/recipes.js';
import { put, finished } from '../../chores/kit.js';
import { vessel } from '../vessels.js';
import { rubbing, rubMove } from '../rub.js';
import { recipeSfx } from '../sounds.js';

export default async function stir({ ctx, room, step, rc, big }) {
  const mixes = !!rc.dish.mix;
  const v = vessel(step.in, { level: rc.dish.level || 0.6, mix: mixes ? '#fff3d6' : '#dcedc8', bits: rc.dish.bits });
  put(room, v.el, 58, 58);
  v.fill.classList.add('swirl');
  const spoon = put(room, rw.spoon.e, 20, 40, { size: 14 });
  const need = big ? 1900 : 1300;
  let done = 0;
  let turn = 0;
  const end = finished();

  rubbing(ctx, room, {
    tool: spoon,
    target: v.el,
    say: () => word(rw.spoon),
    onRub: async (px) => {
      if (done >= need) return;
      done += px;
      const x = Math.min(1, done / need);
      turn += px / 3;
      v.fill.style.setProperty('--turn', `${turn % 360}deg`);
      if (mixes) { v.blend(x); if (x > 0.3) v.setMix(rc.dish.mix); } else v.el.querySelectorAll('.rc-bits span').forEach((b) => { b.style.rotate = `${turn}deg`; });
      if (Math.random() < 0.25) recipeSfx.stir();
      if (done < need) return;
      spoon.dataset.done = '1';
      if (mixes) rc.dish.bits = [];
      sparkle(v.el, 12);
      await ctx.say(recipePhrase('smooth'));
      await sleep(300);
      end.resolve();
    },
  });

  ctx.hintTarget = spoon;
  ctx.how = rubMove(spoon, v.el, 8);
  ctx.ask(() => recipePhrase('stir'), { picture: rw.spoon.e });
  await end.p;
}
