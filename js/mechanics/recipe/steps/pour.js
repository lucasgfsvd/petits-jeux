// Pour: carry the bowl (pot, blender) onto the pan (soup plate, glass): it
// tips over and everything flows in.
import { h, sleep } from '../../../core/ui.js';
import { useStyle } from '../../../core/style.js';
import { word } from '../../../core/i18n.js';
import { sparkle } from '../../../core/celebrate.js';
import { recipePhrase } from '../../../data/phrases-recipe.js';
import { rw } from '../../../data/recipes.js';
import { put, carry, finished } from '../../chores/kit.js';
import { vessel } from '../vessels.js';
import { recipeSfx } from '../sounds.js';

useStyle('recipe-pour', `
.rc-batter { position: absolute; left: 50%; top: 50%; width: 0; height: 0; translate: -50% -50%; border-radius: 50%;
  background: var(--mix); transition: width 1.2s ease-out, height 1.2s ease-out; }
.rc-straw { position: absolute; left: 60%; top: -40%; width: 2vmin; height: 20vmin; background: repeating-linear-gradient(#f06292 0 2vmin, #fff 2vmin 4vmin);
  border-radius: 1vmin; rotate: 12deg; }
`);

const SAY = { soupbowl: 'pourBowl', glass: 'pourGlass' };

export default async function pour({ ctx, room, step, rc }) {
  const src = vessel(step.from, { level: rc.dish.level || 0.7, mix: rc.dish.mix });
  const dst = vessel(step.into, { mix: rc.dish.mix });
  const from = put(room, src.el, 26, 50);
  put(room, dst.el, 68, 60);
  const end = finished();

  carry(ctx, from, room, {
    targets: [dst.el],
    say: () => word(rw[step.from]),
    drop: async () => {
      from.dataset.done = '1';
      ctx.hintTarget = null;
      const a = from.getBoundingClientRect();
      const b = dst.el.getBoundingClientRect();
      from.style.translate = `${b.left - a.left - a.width * 0.6}px ${b.top - a.top - a.height * 0.9}px`;
      src.el.classList.add('tilt');
      recipeSfx.pour();
      if (step.into === 'pan') {
        const batter = h('div', { class: 'rc-batter', style: { '--mix': rc.dish.mix } });
        dst.el.append(batter);
        requestAnimationFrame(() => { batter.style.width = '72%'; batter.style.height = '72%'; });
      } else {
        dst.setLevel(0.7);
      }
      src.setLevel(0);
      await sleep(1300);
      src.el.classList.remove('tilt');
      if (step.into === 'glass') dst.el.append(h('div', { class: 'rc-straw' }));
      sparkle(dst.el, 10);
      await ctx.say(recipePhrase('good'));
      end.resolve();
      return true;
    },
  });

  ctx.hintTarget = from;
  ctx.how = () => (ctx.hintTarget ? { move: 'drag', from, to: dst.el } : null);
  ctx.ask(() => recipePhrase(SAY[step.into] || 'pour'), { picture: '🫗' });
  await end.p;
}
