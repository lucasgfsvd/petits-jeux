// Balloons rise from the bottom; tap to pop them. The pop itself (shreds,
// string, "POP!", sound), the special balloons and the surprises live in pop/.
// opts.mode: 'free' (any balloon, says its colour) | 'color' | 'number' | 'letter'
// opts.pool: the targets (colours, numbers, letters); opts.goal: pops per round [per level].
import { h, pickOne, freshTarget, randInt } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { swatch } from '../core/bubble.js';
import { lang, word, label } from '../core/i18n.js';
import { colors } from '../data/basics.js';
import { phrase } from '../data/phrases.js';
import { pickKind, kindWidth, squeeze, popBalloon, GIANT_TAPS } from './pop/special.js';
import { maybeSurprise } from './pop/surprise.js';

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
@keyframes sway { 50% { transform: rotate(4deg) translateX(6px); } }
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

/** What is asked, for the picture bubble. */
const pictureOf = (mode, t) => (mode === 'color' ? swatch(t.hex) : mode === 'letter' ? t.ch : mode === 'number' ? String(t.n) : '🎈');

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
  ctx.ask(() => promptFor(mode, target), { picture: () => pictureOf(mode, target) });

  return new Promise((resolve) => {
    let popped = 0;
    let finished = false;
    let lastLanes = [];

    function spawn() {
      if (!ctx.alive || finished) { clearInterval(timer); return; }
      const live = [...field.querySelectorAll('.balloon')];
      if (live.length >= MAX_ON_SCREEN) return;
      const want = mode === 'free' || !live.some((b) => b.isRight) || Math.random() < 0.45;
      const item = mode === 'free' ? pickOne(PALETTE) : (want || !others.length ? target : pickOne(others));
      const color = mode === 'color' || mode === 'free' ? item : pickOne(PALETTE);
      const text = mode === 'number' ? String(item.n) : mode === 'letter' ? item.ch : '';
      const body = h('span', { class: 'bb' }, text);
      const W = field.clientWidth;
      const H = field.clientHeight;
      const lanes = Math.max(1, Math.floor(W / (BW + 10)));
      let lane = randInt(0, lanes - 1);
      for (let i = 0; i < 6 && lastLanes.includes(lane); i++) lane = randInt(0, lanes - 1);
      lastLanes = [lane, ...lastLanes].slice(0, Math.min(3, lanes - 1));
      const right = mode === 'free' || item === target;
      const kind = right ? pickKind(mode) : 'normal';
      const bw = kindWidth(kind);
      const b = h('button', { class: `balloon ${kind}`, style: { left: `${Math.max(0, Math.min(W - bw, lane * (W / lanes) + (W / lanes - bw) / 2))}px` } },
        body, h('span', { class: 'str' }));
      b.style.setProperty('--c', color.hex);
      b.isRight = right;
      let hits = 0;
      if (b.isRight) ctx.hintTarget = body;
      const anim = b.animate([{ transform: `translateY(${H}px)` }, { transform: `translateY(-${kind === 'giant' ? 300 : 220}px)` }],
        { duration: randInt(7000, 9500) * (kind === 'giant' ? 1.4 : 1), easing: 'linear' });
      anim.onfinish = () => b.remove();

      b.addEventListener('pointerdown', async (e) => {
        e.preventDefault();
        if (finished || !b.isConnected) return;
        if (!b.isRight) { ctx.wrong(body); ctx.say(nameOf(mode, item)); return; }
        hits += 1;
        if (kind === 'giant' && hits < GIANT_TAPS) {
          squeeze(b, hits);
          if (hits === 1 && mode === 'free') ctx.say(phrase('giantBalloon'));
          return;
        }
        anim.pause();
        const at = popBalloon(field, b, color.hex, kind, mode);
        maybeSurprise(field, at, color.hex, ctx, { talk: mode === 'free' && !finished && popped + 1 < goal, chance: kind === 'normal' ? 0.28 : 0.12 });
        popped += 1;
        if (popped >= goal) {
          finished = true;
          clearInterval(timer);
          await ctx.say(nameOf(mode, item));
          await ctx.right(null);
          resolve();
        } else if (!(mode === 'free' && kind === 'gold')) {
          ctx.say(nameOf(mode, item));
        }
      });
      field.append(b);
    }

    const timer = setInterval(spawn, 1000);
    spawn();
  });
}
