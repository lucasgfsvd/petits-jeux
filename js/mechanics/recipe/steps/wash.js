// Wash: a muddy vegetable (or fruit) sits under the running tap; rub it with
// the finger (or tap it) until the mud is gone and it shines, then the next.
import { h, sleep } from '../../../core/ui.js';
import { useStyle } from '../../../core/style.js';
import { word } from '../../../core/i18n.js';
import { speakable } from '../../../core/spoken.js';
import { sparkle } from '../../../core/celebrate.js';
import { recipePhrase } from '../../../data/phrases-recipe.js';
import { rw } from '../../../data/recipes.js';
import { put, bit, finished } from '../../chores/kit.js';
import { rubbing, rubMove } from '../rub.js';
import { recipeSfx } from '../sounds.js';

useStyle('recipe-wash', `
.rc-sink { width: 50vmin; height: 26vmin; border-radius: 16px 16px 40px 40px; background: linear-gradient(#b0bec5, #cfd8dc);
  box-shadow: inset 0 10px 0 rgba(0,0,0,.12), var(--shadow); }
.rc-stream { width: 5vmin; height: 30vmin; border-radius: 3vmin; background: linear-gradient(90deg, #b3e5fc, #4fc3f7, #b3e5fc); opacity: .8;
  animation: rc-flow .4s linear infinite; }
@keyframes rc-flow { 50% { opacity: .6; } }
.rc-veg { position: relative; font-size: 22vmin; line-height: 1; width: 26vmin; height: 26vmin; display: grid; place-items: center; }
.rc-mud { position: absolute; border-radius: 50%; background: #6d4c41; opacity: .85; pointer-events: none; }
.rc-clean { display: flex; flex-direction: column; font-size: 9vmin; line-height: 1.1; }
`);

const MUD = [[30, 30, 22], [58, 44, 18], [38, 62, 20], [62, 22, 14]];

export default async function wash({ ctx, room, step, big }) {
  put(room, h('div', { class: 'rc-sink' }), 46, 72);
  put(room, h('div', { class: 'rc-stream' }), 46, 30);
  put(room, '🚰', 46, 9, { size: 11 });
  const clean = h('div', { class: 'rc-clean' });
  put(room, clean, 86, 55);
  const items = step.items.map((id) => rw[id]);
  const need = big ? 1200 : 900;
  const end = finished();
  let i = 0;

  const next = () => {
    const w = items[i];
    const mud = MUD.map(([x, y, s]) => h('span', { class: 'rc-mud', style: { left: `${x}%`, top: `${y}%`, width: `${s}%`, height: `${s * 0.8}%` } }));
    const veg = speakable(h('div', { class: 'rc-veg' }, w.e, ...mud), word(w));
    const el = put(room, veg, 46, 58);
    let done = 0;
    rubbing(ctx, room, {
      target: el,
      onRub: async (px, pt) => {
        if (done >= need) return;
        done += px;
        const left = Math.max(0, 1 - done / need);
        mud.forEach((m) => { m.style.opacity = String(0.85 * left); });
        if (Math.random() < 0.35) { recipeSfx.scrub(); bit(room, pickBubble(), pt, { dx: Math.random() * 60 - 30, dy: -50, size: 4, ms: 800 }); }
        if (done < need) return;
        sparkle(veg, 10);
        await ctx.say(recipePhrase('clean'));
        el.remove();
        clean.append(speakable(h('span', {}, w.e), word(w)));
        i += 1;
        if (i < items.length) { next(); return; }
        await sleep(300);
        end.resolve();
      },
    });
    ctx.hintTarget = el;
    ctx.how = rubMove(null, el, 8);
  };

  next();
  ctx.ask(() => recipePhrase('wash'), { picture: () => `💧${items.map((w) => w.e).join('')}` });
  await end.p;
}

const pickBubble = () => (Math.random() < 0.5 ? '🫧' : '💧');
