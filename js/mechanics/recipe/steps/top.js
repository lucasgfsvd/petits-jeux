// Top: tap a bowl (or carry it onto the dish) and a piece lands on the
// pizza, the pancakes, the salad or the baking tray, until n are on it.
// Chocolate on the cookie tray lands on the balls of dough already there.
// Big world: the pieces are counted aloud.
import { h, sleep } from '../../../core/ui.js';
import { word } from '../../../core/i18n.js';
import { draggable, hits } from '../../../core/drag.js';
import { sparkle } from '../../../core/celebrate.js';
import { countWord } from '../../../data/phrases-chores.js';
import { recipePhrase } from '../../../data/phrases-recipe.js';
import { rw } from '../../../data/recipes.js';
import { put, finished } from '../../chores/kit.js';
import { dishLook, placeTop, topSpot } from '../looks.js';
import { recipeSfx } from '../sounds.js';

const BOWLS = [[13, 24], [13, 76], [87, 24], [87, 76], [13, 50]];

export default async function top({ ctx, room, step, rc, big, amt }) {
  const look = dishLook(step.on, rc.dish);
  const dish = put(room, look.el, 50, 55);
  const n = amt(step.n);
  const items = step.items.map((id) => rw[id]);
  const under = rc.dish.toppings.filter((t) => !step.items.includes(t.id)); // e.g. the balls of dough
  let k = 0;
  const end = finished();

  const land = async (w) => {
    if (k >= n) return;
    const at = under.length ? { x: under[k % under.length].x + 3, y: under[k % under.length].y - 6 } : topSpot(step.on, rc.dish.toppings.length);
    const t = { id: w.id, e: w.e, baked: w.baked, ...at };
    rc.dish.toppings.push(t);
    placeTop(look.surface, t, true);
    recipeSfx.plop();
    k += 1;
    ctx.say(big ? countWord(k) : word(w));
    ctx.hintTarget = bowls[k % bowls.length];
    if (k < n) return;
    bowls.forEach((b) => b.classList.add('done'));
    ctx.hintTarget = null;
    sparkle(look.el, 12);
    await sleep(600);
    await ctx.say(recipePhrase('good'));
    end.resolve();
  };

  const bowls = items.map((w, i) => {
    const bowl = put(room, h('div', { class: 'rc-jar', 'data-tap': '' }, w.e), ...BOWLS[i]);
    draggable(bowl, {
      onTap: () => land(w),
      onDrop: (pt) => { if (hits(pt, dish, 30)) land(w); return false; },
    });
    return bowl;
  });

  ctx.hintTarget = bowls[0];
  ctx.how = () => (ctx.hintTarget ? { move: 'tap', from: ctx.hintTarget } : null);
  ctx.ask(() => recipePhrase(step.on === 'tray' ? 'topTray' : 'top'), { picture: () => items.map((w) => w.e).join('') });
  await end.p;
}
