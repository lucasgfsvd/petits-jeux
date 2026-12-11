// Blend: touch the big button — the blender whirs and shakes, the fruit
// spins into one pink drink. n presses (more in the big world).
import { h, sleep } from '../../../core/ui.js';
import { useStyle } from '../../../core/style.js';
import { word } from '../../../core/i18n.js';
import { makeDraggable } from '../../../core/grab.js';
import { sparkle } from '../../../core/celebrate.js';
import { countWord } from '../../../data/phrases-chores.js';
import { recipePhrase } from '../../../data/phrases-recipe.js';
import { rw } from '../../../data/recipes.js';
import { put, finished } from '../../chores/kit.js';
import { vessel } from '../vessels.js';
import { recipeSfx } from '../sounds.js';

useStyle('recipe-blend', `
.rc-go { width: 16vmin; height: 16vmin; min-width: 96px; min-height: 96px; border-radius: 50%; background: radial-gradient(#ff8a80, #e53935);
  box-shadow: 0 8px 0 #b71c1c, var(--shadow); }
.rc-go:active, .rc-go.down { translate: 0 6px; box-shadow: 0 2px 0 #b71c1c; }
.rc-blender.whirr { animation: rc-shake .08s linear infinite; }
@keyframes rc-shake { 50% { translate: 3px -2px; } }
.rc-blender.whirr .rc-bits span { animation: rc-spin .3s linear infinite; }
@keyframes rc-spin { to { rotate: 360deg; } }
`);

export default async function blend({ ctx, room, step, rc, big, amt }) {
  const v = vessel('blender', { level: rc.dish.level || 0.7, mix: '#fffde7', bits: rc.dish.bits });
  put(room, v.el, 44, 52);
  const go = put(room, h('div', { class: 'rc-go', 'aria-label': word(rw.button) }), 78, 66);
  const n = amt(step.n);
  let k = 0;
  let busy = false;
  const end = finished();

  makeDraggable(go, {
    mode: 'none',
    lift: false,
    enabled: () => ctx.alive && k < n,
    onTap: async () => {
      if (busy) return;
      busy = true;
      ctx.hintTarget = null;
      k += 1;
      go.firstChild.classList.add('down');
      v.el.classList.add('whirr');
      recipeSfx.whirr(1.1);
      v.blend(k / n);
      v.setMix(k === n ? rc.dish.mix : '#fce4ec');
      if (big) ctx.say(countWord(k));
      await sleep(1100);
      v.el.classList.remove('whirr');
      go.firstChild.classList.remove('down');
      busy = false;
      if (k < n) { ctx.hintTarget = go; return; }
      rc.dish.bits = [];
      sparkle(v.el, 12);
      await ctx.say(recipePhrase('smooth'));
      end.resolve();
    },
  });

  ctx.hintTarget = go;
  ctx.how = () => (ctx.hintTarget ? { move: 'tap', from: go } : null);
  ctx.ask(() => recipePhrase('blend'), { picture: '🌀' });
  await end.p;
}
