// Special balloons, now and then: a giant one (three taps: it swells and
// squeaks, then bursts big), a golden one (stars), and one that bursts into
// little balloons that can be popped too (a bonus: they never count).
import { h, pickOne } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { confetti } from '../../core/celebrate.js';
import { popSound, squeak } from './sound.js';
import { burst } from './burst.js';
import { confettiAt, starAt } from './surprise.js';

useStyle('pop-special', `
.balloon.giant { width: 190px; height: 270px; }
.balloon.giant .bb { width: 190px; height: 232px; font-size: 100px; transition: scale .15s; }
.balloon.giant .str { height: 38px; }
.balloon.gold .bb { background: radial-gradient(circle at 32% 28%, #fff 0 8%, rgba(255,255,255,.6) 14%, transparent 34%),
  conic-gradient(from 30deg, #ffd54f, #ffb300, #fff59d, #ffa000, #ffd54f); box-shadow: inset -10px -14px 0 rgba(0,0,0,.12), 0 0 26px 6px #ffe082; }
.balloon.cluster .bb { position: relative; }
.balloon.cluster .bb::before, .balloon.cluster .bb::after { content: ''; position: absolute; top: 58%; width: 40px; height: 48px;
  border-radius: 50%; background: radial-gradient(circle at 32% 28%, rgba(255,255,255,.6), transparent 40%), var(--c);
  box-shadow: inset -4px -5px 0 rgba(0,0,0,.15); }
.balloon.cluster .bb::before { left: -22px; rotate: -24deg; }
.balloon.cluster .bb::after { right: -22px; rotate: 24deg; }
.pop-mini { position: absolute; z-index: 3; width: 70px; height: 96px; touch-action: none; }
.pop-mini .bb { display: block; width: 70px; height: 84px; background: radial-gradient(circle at 32% 28%, rgba(255,255,255,.55), transparent 32%), var(--c);
  border-radius: 50% 50% 48% 48% / 55% 55% 45% 45%; }
.pop-mini .str { display: block; width: 2px; height: 12px; margin: 0 auto; background: #8d6e63; }
`);

export const GIANT_TAPS = 3;

/** Which kind the next (right) balloon is: mostly normal. No gold when the colour is the lesson. */
export function pickKind(mode) {
  const r = Math.random();
  if (r < 0.05) return 'giant';
  if (r < 0.10) return mode === 'color' ? 'normal' : 'gold';
  if (r < 0.15) return 'cluster';
  return 'normal';
}

export const kindWidth = (kind) => (kind === 'giant' ? 190 : 130);

/** A tap on a giant balloon that does not burst it yet. */
export function squeeze(b, hits) {
  squeak(hits);
  const body = b.querySelector('.bb');
  body.style.scale = `${1 + hits * 0.12}`;
  body.animate([{ transform: 'scaleX(1.12) scaleY(.9)' }, { transform: 'none' }], { duration: 220 });
}

const GOLD = '#ffc107';

function minis(field, at, color) {
  for (let i = 0; i < 5; i++) {
    const m = h('button', { class: 'pop-mini', 'data-tap': '', style: { left: `${at.x - 35}px`, top: `${at.y - 48}px`, '--c': color } },
      h('span', { class: 'bb' }), h('span', { class: 'str' }));
    field.append(m);
    const ang = -Math.PI / 2 + (i - 2) * 0.55;
    const dx = Math.cos(ang) * 140;
    const anim = m.animate([
      { transform: 'translate(0,0) scale(.3)' },
      { transform: `translate(${dx}px, ${Math.sin(ang) * 110}px) scale(1)`, offset: 0.12 },
      { transform: `translate(${dx * 1.3}px, ${-at.y - 160}px) scale(1)` },
    ], { duration: 6000 + i * 400, easing: 'ease-out' });
    anim.onfinish = () => m.remove();
    m.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (!m.isConnected) return;
      anim.pause();
      popSound(0.5);
      burst(field, m, color, 0.5, { word: false });
    });
  }
}

/**
 * Pop balloon `b` of this kind: sound, burst, and the kind's own reward.
 * Returns where it burst.
 */
export function popBalloon(field, b, color, kind, mode) {
  const size = kind === 'giant' ? 1.6 : 1;
  popSound(size);
  const at = burst(field, b, kind === 'gold' ? GOLD : color, size);
  if (kind === 'giant') { confettiAt(field, at); confetti(16); }
  if (kind === 'gold') { starAt(field, at); confettiAt(field, at); }
  if (kind === 'cluster') minis(field, at, mode === 'color' ? color : pickOne([color, color, GOLD]));
  return at;
}
