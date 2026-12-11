// Bake: carry the dish into the oven; it glows and the timer turns (tick,
// tick… ding!); touch the oven and the dish comes out baked and golden.
import { h, sleep, flash } from '../../../core/ui.js';
import { useStyle } from '../../../core/style.js';
import { word } from '../../../core/i18n.js';
import { speakable } from '../../../core/spoken.js';
import { makeDraggable } from '../../../core/grab.js';
import { sparkle } from '../../../core/celebrate.js';
import { recipePhrase } from '../../../data/phrases-recipe.js';
import { rw } from '../../../data/recipes.js';
import { put, carry, finished } from '../../chores/kit.js';
import { dishLook } from '../looks.js';
import { recipeSfx } from '../sounds.js';

useStyle('recipe-bake', `
.rc-oven { width: 40vmin; height: 36vmin; border-radius: 18px; background: linear-gradient(#eceff1, #b0bec5); box-shadow: var(--shadow);
  position: relative; display: grid; place-items: center; }
.rc-oven .win { width: 76%; height: 54%; margin-top: 12%; border-radius: 12px; background: #37474f; border: 5px solid #90a4ae;
  transition: background .6s, box-shadow .6s; }
.rc-oven.on .win { background: radial-gradient(#ffcc80, #ef6c00); box-shadow: 0 0 30px #ffb74d; }
.rc-oven .knobs { position: absolute; top: 5%; font-size: 5vmin; letter-spacing: 1vmin; }
.rc-oven.ready { animation: hint 1.1s ease-in-out infinite; }
.rc-timer { font-size: 9vmin; transition: rotate 3s linear; }
.rc-baked { scale: .82; }
`);

export default async function bake({ ctx, room, step, rc }) {
  const raw = dishLook(step.look, rc.dish);
  const dish = put(room, raw.el, 24, 58);
  dish.classList.add('rc-baked');
  const oven = speakable(h('div', { class: 'rc-oven' }, h('div', { class: 'knobs' }, '⚪⚪⚪'), h('div', { class: 'win' })), word(rw.oven));
  const ovenEl = put(room, oven, 70, 55);
  const timer = put(room, h('span', { class: 'rc-timer' }, '⏲️'), 70, 12);
  let ready = false;
  const end = finished();

  carry(ctx, dish, room, {
    targets: [ovenEl],
    say: () => word(rw.oven),
    drop: async () => {
      dish.dataset.done = '1';
      ctx.hintTarget = null;
      dish.animate([{ opacity: 1 }, { opacity: 0, scale: '.3' }], { duration: 400, fill: 'forwards' });
      recipeSfx.door();
      oven.classList.add('on');
      await sleep(400);
      timer.firstChild.style.rotate = '360deg';
      for (let i = 0; i < 10 && ctx.alive; i++) { recipeSfx.tick(); await sleep(300); }
      if (!ctx.alive) return true;
      recipeSfx.ding();
      ready = true;
      oven.classList.add('ready');
      ctx.hintTarget = ovenEl;
      ctx.say(recipePhrase('ding'));
      return true;
    },
  });

  makeDraggable(ovenEl, {
    mode: 'none',
    lift: false,
    enabled: () => ctx.alive,
    onTap: async () => {
      if (!ready) { flash(oven, 'wiggle'); return; }
      ready = false;
      ctx.hintTarget = null;
      oven.classList.remove('ready', 'on');
      recipeSfx.door();
      rc.dish.baked = true;
      const out = put(room, dishLook(step.look, rc.dish, { baked: true }).el, 34, 58);
      out.animate([{ translate: '30vmin 0', scale: '.4' }, { translate: '0 0', scale: '1' }], { duration: 600, easing: 'ease-out' });
      await sleep(600);
      sparkle(out, 14);
      await ctx.say(recipePhrase('baked'));
      end.resolve();
    },
  });

  ctx.hintTarget = dish;
  ctx.how = () => (ctx.hintTarget === dish ? { move: 'drag', from: dish, to: ovenEl } : ready ? { move: 'tap', from: ovenEl } : null);
  ctx.ask(() => recipePhrase('bake'), { picture: '🔥' });
  await end.p;
}
