// Toy: tap the night sky, a star appears and is counted out loud.
// opts.max: after this many stars, fireworks and the sky clears.
import { h, sleep } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { confetti } from '../core/celebrate.js';
import { useStyle } from '../core/style.js';
import { word } from '../core/i18n.js';
import { numbers } from '../data/basics.js';
import { phrase } from '../data/phrases.js';

useStyle('stars', `
.sky {
  position: absolute; inset: 0; overflow: hidden; touch-action: none;
  background: radial-gradient(ellipse at 70% 20%, #3949ab, #1a237e 55%, #0d1240);
}
.sky-star { position: absolute; font-size: 64px; line-height: 1; transform: translate(-50%, -50%); pointer-events: none; }
.sky-num { position: absolute; font-size: 26px; font-weight: 800; color: #fff59d; transform: translate(-50%, 26px); pointer-events: none; }
.sky-moon { position: absolute; right: 24px; bottom: 18px; font-size: 80px; pointer-events: none; }
`);

export function round(ctx) {
  const max = ctx.opts.max || 10;
  const sky = h('div', { class: 'sky', 'data-tap': '' }, h('span', { class: 'sky-moon' }, '🌙'));
  ctx.stage.append(sky);
  let n = 0;
  let busy = false;

  sky.addEventListener('pointerdown', async (e) => {
    e.preventDefault();
    if (busy) return;
    const r = sky.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    n += 1;
    const star = h('span', { class: 'sky-star', style: { left: `${x}px`, top: `${y}px` } }, '⭐');
    const num = h('span', { class: 'sky-num', style: { left: `${x}px`, top: `${y}px` } }, String(n));
    sky.append(star, num);
    star.animate([{ scale: 0, rotate: '-90deg' }, { scale: 1.3 }, { scale: 1, rotate: '0deg' }], { duration: 400 });
    sfx.note(440 + n * 40, 0.3);
    ctx.say(word(numbers[n]));
    if (n >= max) {
      busy = true;
      await sleep(900);
      sfx.fanfare();
      confetti(40);
      await ctx.say(phrase('bravo'));
      await sleep(1200);
      sky.querySelectorAll('.sky-star, .sky-num').forEach((s) => s.remove());
      n = 0;
      busy = false;
    }
  });

  ctx.ask(() => phrase('touchSky'));
  return new Promise(() => {});
}
