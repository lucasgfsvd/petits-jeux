// Balloons rise from the bottom; tap to pop them.
// opts.mode: 'free' (any balloon, says its colour) | 'color' | 'number' | 'letter'
// opts.pool: the targets (colours, numbers, letters); opts.goal: pops per round [per level].
import { h, pickOne, freshTarget, randInt } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { sparkle } from '../core/celebrate.js';
import { useStyle } from '../core/style.js';
import { lang, word, label } from '../core/i18n.js';
import { colors } from '../data/basics.js';
import { phrase } from '../data/phrases.js';

useStyle('pop', `
.pop-field { position: relative; flex: 1; align-self: stretch; overflow: hidden; }
.balloon { position: absolute; top: 0; width: 130px; height: 190px; touch-action: none; }
.balloon .bb {
  display: grid; place-items: center; width: 130px; height: 158px;
  background: radial-gradient(circle at 32% 28%, rgba(255,255,255,.55), transparent 32%), var(--c);
  border-radius: 50% 50% 48% 48% / 55% 55% 45% 45%;
  box-shadow: inset -10px -14px 0 rgba(0,0,0,.12);
  color: #fff; font-size: 70px; font-weight: 800; text-shadow: 0 3px 0 rgba(0,0,0,.3);
  animation: sway 2.4s ease-in-out infinite;
}
.balloon .str { display: block; width: 2px; height: 32px; margin: 0 auto; background: #8d6e63; }
.balloon.burst { pointer-events: none; animation: burst .25s ease-out forwards; }
@keyframes sway { 50% { transform: rotate(4deg) translateX(6px); } }
@keyframes burst { to { opacity: 0; scale: 1.6; } }
`);

const PALETTE = colors.filter((c) => !['white', 'black', 'brown'].includes(c.id));
const MAX_ON_SCREEN = 6;
const BW = 130;

function promptFor(mode, t) {
  if (mode === 'color') return phrase('popColor', lang() === 'fr' ? t.frPl : t.ja);
  if (mode === 'letter') return phrase('popThe', phrase('letter', t.ch));
  if (mode === 'number') return phrase('popThe', word(t));
  return phrase('popAll');
}

const nameOf = (mode, item) => (mode === 'letter' ? phrase('letter', item.ch) : label(item));

export function round(ctx) {
  const o = ctx.opts;
  const mode = o.mode || 'free';
  const goal = ctx.lv(o.goal || [5]);
  const pool = mode === 'free' ? PALETTE : ctx.pool();
  const target = mode === 'free' ? null : freshTarget(ctx, pool);
  const others = pool.filter((p) => p !== target);
  const field = h('div', { class: 'pop-field' });
  ctx.stage.append(field);
  ctx.ask(() => promptFor(mode, target));

  return new Promise((resolve) => {
    let popped = 0;
    let finished = false;
    let lastLanes = [];

    function spawn() {
      if (!ctx.alive || finished) { clearInterval(timer); return; }
      const live = [...field.children].filter((b) => !b.classList.contains('burst'));
      if (live.length >= MAX_ON_SCREEN) return;
      const right = mode === 'free' || !live.some((b) => b.isRight) || Math.random() < 0.45;
      const item = mode === 'free' ? pickOne(PALETTE) : (right || !others.length ? target : pickOne(others));
      const color = mode === 'color' || mode === 'free' ? item : pickOne(PALETTE);
      const text = mode === 'number' ? String(item.n) : mode === 'letter' ? item.ch : '';
      const body = h('span', { class: 'bb' }, text);
      const W = field.clientWidth;
      const H = field.clientHeight;
      const lanes = Math.max(1, Math.floor(W / (BW + 10)));
      let lane = randInt(0, lanes - 1);
      for (let i = 0; i < 6 && lastLanes.includes(lane); i++) lane = randInt(0, lanes - 1);
      lastLanes = [lane, ...lastLanes].slice(0, Math.min(3, lanes - 1));
      const b = h('button', { class: 'balloon', style: { left: `${lane * (W / lanes) + (W / lanes - BW) / 2}px` } },
        body, h('span', { class: 'str' }));
      b.style.setProperty('--c', color.hex);
      b.isRight = mode === 'free' || item === target;
      if (b.isRight) ctx.hintTarget = body;
      const anim = b.animate([{ transform: `translateY(${H}px)` }, { transform: 'translateY(-220px)' }],
        { duration: randInt(7000, 9500), easing: 'linear' });
      anim.onfinish = () => b.remove();

      b.addEventListener('pointerdown', async (e) => {
        e.preventDefault();
        if (finished || b.classList.contains('burst')) return;
        if (!b.isRight) { ctx.wrong(body); ctx.say(nameOf(mode, item)); return; }
        sfx.pop();
        sparkle(body, 6);
        anim.pause();
        b.classList.add('burst');
        setTimeout(() => b.remove(), 260);
        popped += 1;
        if (popped >= goal) {
          finished = true;
          clearInterval(timer);
          await ctx.say(nameOf(mode, item));
          await ctx.right(null);
          resolve();
        } else {
          ctx.say(nameOf(mode, item));
        }
      });
      field.append(b);
    }

    const timer = setInterval(spawn, 1000);
    spawn();
  });
}
