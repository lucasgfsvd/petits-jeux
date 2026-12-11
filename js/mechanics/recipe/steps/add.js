// Add: carry each ingredient into the bowl (pot, blender). It falls in, the
// level rises, its picture floats inside. Big world: some are needed twice
// or more (dots on the jar), counted aloud.
import { h, sleep } from '../../../core/ui.js';
import { useStyle } from '../../../core/style.js';
import { word } from '../../../core/i18n.js';
import { sparkle } from '../../../core/celebrate.js';
import { countWord } from '../../../data/phrases-chores.js';
import { recipePhrase } from '../../../data/phrases-recipe.js';
import { rw } from '../../../data/recipes.js';
import { put, carry, bit, centre, finished } from '../../chores/kit.js';
import { vessel } from '../vessels.js';
import { recipeSfx } from '../sounds.js';

useStyle('recipe-add', `
.rc-jar { width: 15vmin; height: 15vmin; min-width: 96px; min-height: 96px; border-radius: 24px; background: #fff; box-shadow: var(--shadow);
  display: grid; place-items: center; font-size: 9vmin; line-height: 1; position: relative; }
.rc-jar .dots { position: absolute; bottom: -6px; left: 0; right: 0; text-align: center; font-size: 3.4vmin; color: #ff7043; letter-spacing: 2px; }
`);

const SPOTS = [[14, 26], [14, 74], [34, 18], [34, 84]];
const SAY = { pot: 'addPot', blender: 'addBlender' };

export default async function add({ ctx, room, step, rc, amt }) {
  const v = vessel(step.into, { mix: null, bits: rc.dish.bits });
  put(room, v.el, 64, 58);
  const items = step.items.map((it) => ({ w: rw[it.w], left: amt(it.n) }));
  const total = items.reduce((s, it) => s + it.left, 0);
  let added = 0;
  const done = finished();

  const jars = items.map((it, i) => {
    const dots = h('span', { class: 'dots' }, it.left > 1 ? '●'.repeat(it.left) : '');
    const jar = put(room, h('div', { class: 'rc-jar' }, it.w.e, dots), ...SPOTS[i]);
    it.jar = jar;
    carry(ctx, jar, room, {
      targets: [v.el],
      say: () => word(it.w),
      drop: async () => {
        if (it.left <= 0) return false;
        it.left -= 1;
        added += 1;
        dots.textContent = it.left > 1 ? '●'.repeat(it.left) : '';
        if (it.w.id === 'egg') recipeSfx.crack(); else recipeSfx.pour();
        bit(room, it.w.id === 'egg' ? '🟡' : it.w.e, centre(v.el), { dy: 40, ms: 500, size: 6 });
        v.setLevel((added / total) * 0.75);
        if (it.w.color) v.setMix(it.w.color);
        const piece = it.w.id === 'egg' ? '🟡' : it.w.color ? '' : it.w.e;
        if (piece) { v.addBit(piece); rc.dish.bits.push(piece); }
        if (step.items.some((x) => amt(x.n) > 1)) ctx.say(`${word(it.w)}, ${countWord(amt(step.items[i].n) - it.left)}`);
        else ctx.say(word(it.w));
        if (it.left === 0) { jar.dataset.done = '1'; jar.classList.add('gone'); }
        const next = items.find((x) => x.left > 0);
        ctx.hintTarget = next ? next.jar : null;
        if (!next) {
          sparkle(v.el, 10);
          await sleep(700);
          done.resolve();
        }
        return false; // the jar goes back to its place
      },
    });
    return jar;
  });

  rc.dish.mix = step.mix;
  rc.dish.level = 0.75;
  ctx.hintTarget = jars[0];
  ctx.how = () => (ctx.hintTarget ? { move: 'drag', from: ctx.hintTarget, to: v.el } : null);
  ctx.ask(() => recipePhrase(SAY[step.into] || 'add'), { picture: () => step.items.map((it) => rw[it.w].e).join('') });
  await done.p;
}
