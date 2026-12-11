// Les recettes / レシピ: make a simple dish step by step with the fingers —
// crack and pour into the bowl, stir, knead, roll, cut, wash, flip, bake,
// blend — then an animal tastes it. Each ROUND is one step, and every recipe
// has five, so five progress dots = one dish = one star. The next dish starts
// at once (corner button: all dishes). opts.big: more to count and do.
// Recipes are data (js/data/recipes.js); each kind of step is its own module
// in ./recipe/steps/, run with { ctx, room, step, rc, big, amt }, resolving
// when the step is done. rc (kept on ctx between rounds) is the recipe being
// made: { recipe, i, dish } — dish is what the steps made so far.
import { h, sleep } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { word } from '../core/i18n.js';
import { playWay, setNow } from '../core/modes.js';
import { recipes } from '../data/recipes.js';
import { recipePhrase } from '../data/phrases-recipe.js';
import { recipeCard } from './recipe/card.js';
import { serve } from './recipe/serve.js';
import add from './recipe/steps/add.js';
import stir from './recipe/steps/stir.js';
import knead from './recipe/steps/knead.js';
import roll from './recipe/steps/roll.js';
import spread from './recipe/steps/spread.js';
import top from './recipe/steps/top.js';
import cut from './recipe/steps/cut.js';
import wash from './recipe/steps/wash.js';
import pour from './recipe/steps/pour.js';
import flip from './recipe/steps/flip.js';
import bake from './recipe/steps/bake.js';
import blend from './recipe/steps/blend.js';

const STEPS = { add, stir, knead, roll, spread, top, cut, wash, pour, flip, bake, blend };

useStyle('recipe', `
.game.recipe .stage { padding-top: 0; gap: 8px; }
.rc-room { position: relative; flex: 1; align-self: stretch; border-radius: 28px; box-shadow: var(--shadow); min-height: 0; overflow: hidden;
  background: linear-gradient(#fff3e0 0 30%, #ffe0b2 30% 31%, #fff8ec 31% 62%, #bcaaa4 62% 64%, #d7ccc8 64%); }
`);

const emptyDish = () => ({ bits: [], toppings: [], mix: null, level: 0, sauce: 0, pancakes: 0, baked: false });

/** The recipe being made; a new one (the next dish) when the last is finished. */
function current(ctx) {
  const rc = ctx._rc;
  if (rc && rc.i < rc.recipe.steps.length) return rc;
  if (rc) setNow(ctx, recipes[(recipes.indexOf(rc.recipe) + 1) % recipes.length], 'dish');
  const recipe = playWay(ctx, recipes, { key: 'dish', pic: (r) => r.e, tile: (r) => r.e, say: (r) => word(r) });
  ctx._rc = { recipe, i: 0, dish: emptyDish(), fresh: !!rc };
  return ctx._rc;
}

export async function round(ctx) {
  const rc = current(ctx);
  const big = !!ctx.opts.big;
  const amt = (n) => (n ? n[big ? 1 : 0] : 1);
  const step = rc.recipe.steps[rc.i];
  const room = h('div', { class: 'rc-room' });
  ctx.stage.replaceChildren(recipeCard(rc.recipe, rc.i), room);
  // a new dish is named while its first step is drawn; that step's instruction waits for it (like the game's name)
  if (rc.i === 0 && rc.fresh) ctx.intro = Promise.race([ctx.say(recipePhrase('letsMake', word(rc.recipe))), sleep(2500)]);
  await sleep(50); // let the room get its size before things are placed in it
  if (!ctx.alive) return;
  await STEPS[step.do]({ ctx, room, step, rc, big, amt });
  if (!ctx.alive) return;
  rc.i += 1;
  ctx.stage.firstChild.replaceWith(recipeCard(rc.recipe, rc.i));
  if (rc.i < rc.recipe.steps.length) { await sleep(300); return; }
  ctx.hintTarget = null;
  ctx.how = null;
  await sleep(400);
  await serve(ctx, room, rc.recipe);
}
