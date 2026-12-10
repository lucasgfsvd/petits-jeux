// Hide and seek: animals peek out, hide behind bushes; find the one asked for.
// Tap a bush to look behind it, or push it aside with a finger.
// opts: pool, spots: [bushes per level]
import { h, sample, shuffle, freshTarget, sleep } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { useStyle } from '../core/style.js';
import { word } from '../core/i18n.js';
import { phrase } from '../data/phrases.js';
import { makeDraggable } from '../core/grab.js';
import { backdrop } from './backdrop/backdrop.js';

useStyle('hide', `
.hide-row { display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-end; gap: 20px; }
.hide-spot { position: relative; width: clamp(150px, 22vmin, 200px); height: clamp(230px, 34vmin, 300px); }
.hide-animal {
  position: absolute; left: 0; right: 0; bottom: 14%; text-align: center;
  font-size: clamp(80px, 12vmin, 110px); line-height: 1; transition: transform .45s cubic-bezier(.3,1.5,.6,1);
  transform: translateY(-62%);
}
.hide-spot.hidden .hide-animal { transform: translateY(0); }
.hide-bush {
  position: absolute; left: -6%; right: -6%; bottom: 0; height: 56%; z-index: 1;
  background: var(--leaves), radial-gradient(circle at 30% 30%, #81c784, #43a047 60%, #2e7d32);
  border-radius: 50% 50% 22% 22% / 62% 62% 22% 22%; box-shadow: inset 0 -12px 0 rgba(0,0,0,.15);
}
.hide-bush::before, .hide-bush::after {
  content: ''; position: absolute; top: -18%; width: 46%; height: 60%; border-radius: 50%;
  background: var(--leaves), radial-gradient(circle at 40% 35%, #81c784, #43a047 70%);
}
.hide-spot { /* leaf clumps: light tufts on top, shade between them */
  --leaves: radial-gradient(circle at 24% 30%, rgba(200,230,201,.55), transparent 16%), radial-gradient(circle at 62% 22%, rgba(200,230,201,.5), transparent 14%),
  radial-gradient(circle at 44% 52%, rgba(165,214,167,.45), transparent 15%), radial-gradient(circle at 80% 46%, rgba(165,214,167,.4), transparent 13%),
  radial-gradient(circle at 34% 72%, rgba(27,94,32,.28), transparent 15%), radial-gradient(circle at 70% 76%, rgba(27,94,32,.25), transparent 14%); }
.hide-spot::before { content: ''; position: absolute; left: -2%; right: -2%; bottom: -12px; height: 26px; border-radius: 50%; background: rgba(51,105,30,.22); }
.hide-bush { transition: translate .3s ease-out; }
.hide-spot.pushing .hide-bush { transition: none; }
.hide-bush::before { left: 4%; }
.hide-bush::after { right: 4%; }
`);

export async function round(ctx) {
  const pool = ctx.pool();
  const count = Math.min(ctx.lv(ctx.opts.spots || [2, 3, 4]), pool.length);
  const target = freshTarget(ctx, pool);
  const animals = shuffle([target, ...sample(pool, count - 1, [target])]);
  const row = h('div', { class: 'hide-row' });
  backdrop(ctx, 'garden');
  ctx.stage.append(row);

  const spots = animals.map((a) => {
    const spot = h('button', { class: 'hide-spot' },
      h('span', { class: 'hide-animal' }, a.e), h('span', { class: 'hide-bush' }));
    spot.animal = a;
    if (a === target) ctx.hintTarget = spot;
    row.append(spot);
    return spot;
  });

  // Show everyone, then they hide.
  await sleep(1600);
  if (!ctx.alive) return;
  sfx.flip();
  spots.forEach((s) => s.classList.add('hidden'));
  await sleep(500);
  ctx.ask(() => phrase('whereIs', word(target)), { picture: target.e });

  await new Promise((resolve) => {
    let done = false;
    for (const spot of spots) {
      const look = async () => {
        if (done) return;
        if (!spot.classList.contains('hidden')) { ctx.say(word(spot.animal)); return; }
        spot.classList.remove('hidden');
        if (spot.animal === target) {
          done = true;
          await ctx.say(word(target));
          await ctx.right(spot);
          resolve();
          return;
        }
        ctx.wrong(spot);
        await ctx.say(phrase('itIs', word(spot.animal)));
        await sleep(400);
        spot.classList.add('hidden');
        if (!done) ctx.repeat();
      };
      const bush = spot.querySelector('.hide-bush');
      let x0 = 0;
      spot.addEventListener('pointerdown', (e) => { x0 = e.clientX; }, true);
      makeDraggable(spot, {
        mode: 'none',
        onTap: look,
        onPick: () => spot.classList.add('pushing'),
        onMove: (el, pt) => {
          const dx = Math.max(-110, Math.min(110, pt.x - x0));
          bush.style.translate = `${dx}px 0`;
          if (Math.abs(dx) > 50 && !spot.peeked) { spot.peeked = true; look(); }
        },
        onDrop: () => { spot.classList.remove('pushing'); bush.style.translate = ''; spot.peeked = false; return true; },
      });
    }
  });
}
