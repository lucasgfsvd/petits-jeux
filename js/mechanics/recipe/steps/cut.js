// Cut: on the board, move the knife across the vegetable (fruit, bread) — or
// just tap it — and a slice falls off each time, until it is all slices.
// Several items: one after the other.
import { h, sleep } from '../../../core/ui.js';
import { useStyle } from '../../../core/style.js';
import { word } from '../../../core/i18n.js';
import { speakable } from '../../../core/spoken.js';
import { sparkle } from '../../../core/celebrate.js';
import { countWord } from '../../../data/phrases-chores.js';
import { recipePhrase } from '../../../data/phrases-recipe.js';
import { rw } from '../../../data/recipes.js';
import { put, finished } from '../../chores/kit.js';
import { rubbing, rubMove } from '../rub.js';
import { recipeSfx } from '../sounds.js';

useStyle('recipe-cut', `
.rc-board { width: 70vmin; height: 36vmin; border-radius: 20px; background: linear-gradient(#e6b77a, #c8965b); box-shadow: var(--shadow); }
.rc-whole { font-size: 22vmin; line-height: 1; transition: clip-path .15s; }
.rc-whole.gone { opacity: 0; transition: opacity .3s; }
.rc-slices { display: flex; flex-wrap: wrap; gap: 0 1vmin; width: 26vmin; justify-content: center; }
.rc-slice { font-size: 9vmin; line-height: 1; clip-path: inset(0 38% 0 38%); margin: 0 -3vmin; animation: rc-fall .3s ease-out; }
@keyframes rc-fall { from { transform: translate(-6vmin, -4vmin) rotate(-20deg); } }
`);

export default async function cut({ ctx, room, step, big, amt }) {
  put(room, h('div', { class: 'rc-board' }), 54, 60);
  const knife = put(room, rw.knife.e, 12, 26, { size: 13 });
  const slices = h('div', { class: 'rc-slices' });
  put(room, slices, 75, 60);
  const n = amt(step.n);
  const items = step.items.map((id) => rw[id]);
  const end = finished();
  let item = 0;
  let k = 0;
  let px = 0;
  let whole = null;
  let target = null;
  const PER = 140;

  const next = () => {
    const w = items[item];
    whole = speakable(h('div', { class: 'rc-whole' }, w.e), word(w));
    target = put(room, whole, 44, 60);
    k = 0;
    px = 0;
    rubbing(ctx, room, { target, tapPx: PER, onRub: chop });
    ctx.how = rubMove(knife, target, 4);
  };

  const chop = async (d) => {
    if (k >= n || !ctx.alive) return;
    px += d;
    if (px < PER) return;
    px = 0;
    k += 1;
    recipeSfx.chop();
    whole.style.clipPath = `inset(0 ${Math.round((k / (n + 1)) * 70)}% 0 0)`;
    slices.append(h('span', { class: 'rc-slice' }, items[item].e));
    if (big) ctx.say(countWord(k));
    if (k < n) return;
    whole.classList.add('gone');
    sparkle(slices, 8);
    item += 1;
    await sleep(500);
    if (!ctx.alive) return;
    target.remove();
    if (item < items.length) { next(); return; }
    knife.dataset.done = '1';
    await ctx.say(recipePhrase('good'));
    end.resolve();
  };

  // the knife cuts whatever vegetable is on the board now
  rubbing(ctx, room, { tool: knife, target: room.querySelector('.rc-board'), say: () => word(rw.knife), tapPx: 0, onRub: (d, pt) => {
    if (target?.isConnected && pt && hitsEl(pt, target)) chop(d);
  } });
  next();
  ctx.hintTarget = knife;
  ctx.ask(() => recipePhrase('cut'), { picture: rw.knife.e });
  await end.p;
}

function hitsEl(pt, el) {
  const r = el.getBoundingClientRect();
  return pt.x >= r.left - 10 && pt.x <= r.right + 10 && pt.y >= r.top - 10 && pt.y <= r.bottom + 10;
}
