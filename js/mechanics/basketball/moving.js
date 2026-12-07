// 🐦 The flying hoop: a big bird carries the hoop across the sky, up and
// down. Throw at the right moment. Five baskets.
import { h } from '../../core/ui.js';
import { word } from '../../core/i18n.js';
import { speakable } from '../../core/spoken.js';
import { sportsPhrase, sportsWords } from '../../data/phrases-sports.js';
import { buildCourt, makeHoop } from './court.js';
import { playThrows } from './throw.js';
import { swayLoop } from './sway.js';

export function moving(ctx, team) {
  const hoop = makeHoop({ top: 0.14, w: 0.24 });
  const c = buildCourt({ hoops: [hoop], ball: team.ball.e, team });
  const bird = speakable(h('div', { class: 'bb-actor', style: { left: '50%', top: '9%', pointerEvents: 'auto', zIndex: 4 } }, '🦅'), () => word(sportsWords.bird));
  c.court.append(bird);
  ctx.stage.append(c.court);
  ctx.ask(() => sportsPhrase('movingAsk'));
  const play = playThrows(ctx, c, { tol: ctx.lv([0.15, 0.13, 0.11]), ballWord: team.ball });
  const speed = ctx.lv([2600, 2100, 1700]);
  const top0 = 0.14;
  swayLoop(ctx, hoop, play.state, (t) => 0.5 + Math.sin(t / speed) * 0.3, {
    carrier: bird,
    bob: (t) => {
      const dy = Math.sin(t / 380) * 0.02;
      hoop.el.style.top = `${(top0 + dy) * 100}%`;
      hoop.rimY = top0 + dy + 0.3 * 0.7 * (0.24 / 0.26);
      bird.style.top = `${(0.09 + dy) * 100}%`;
      bird.style.transform = `translate(-50%, -50%) scaleX(${Math.cos(t / speed) > 0 ? -1 : 1})`;
    },
  });
  return play.done;
}
