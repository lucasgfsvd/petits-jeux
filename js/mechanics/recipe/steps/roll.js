// Roll: rub the rolling pin over the ball of dough until it is a big flat
// round base (for the pizza).
import { h, sleep } from '../../../core/ui.js';
import { useStyle } from '../../../core/style.js';
import { word } from '../../../core/i18n.js';
import { sparkle } from '../../../core/celebrate.js';
import { recipePhrase } from '../../../data/phrases-recipe.js';
import { rw } from '../../../data/recipes.js';
import { put, finished } from '../../chores/kit.js';
import { dough } from '../looks.js';
import { rubbing, rubMove } from '../rub.js';
import { recipeSfx } from '../sounds.js';

useStyle('recipe-roll', `
.rc-pin { width: 34vmin; height: 6vmin; border-radius: 3vmin; background: linear-gradient(#e0b47c, #b9844a); position: relative;
  box-shadow: 0 4px 0 rgba(0,0,0,.15); }
.rc-pin::before, .rc-pin::after { content: ''; position: absolute; top: 1vmin; width: 7vmin; height: 4vmin; border-radius: 2vmin; background: #8d5a2b; }
.rc-pin::before { left: -6vmin; } .rc-pin::after { right: -6vmin; }
`);

export default async function roll({ ctx, room, big }) {
  const ball = dough();
  const el = put(room, ball, 56, 56);
  const pin = put(room, h('div', { class: 'rc-pin' }), 22, 22);
  const need = big ? 1600 : 1100;
  let done = 0;
  const end = finished();

  rubbing(ctx, room, {
    tool: pin,
    target: el,
    say: () => word(rw.pin),
    onRub: async (px) => {
      if (done >= need) return;
      done += px;
      const x = Math.min(1, done / need);
      const w = 30 + 16 * x;
      ball.style.width = `${w}vmin`;
      ball.style.height = `${22 + 24 * x}vmin`;
      ball.style.borderRadius = '50%';
      if (Math.random() < 0.3) recipeSfx.roll();
      if (done < need) return;
      pin.dataset.done = '1';
      sparkle(ball, 12);
      await ctx.say(recipePhrase('flat'));
      await sleep(300);
      end.resolve();
    },
  });

  ctx.hintTarget = pin;
  ctx.how = rubMove(pin, el, 8);
  ctx.ask(() => recipePhrase('roll'), { picture: '🫓' });
  await end.p;
}
