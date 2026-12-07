// 🌙 Night basketball: a dark court, the moon, a glowing ball and a glowing
// rim. Every basket lights up one more star in the sky, counted aloud.
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { word } from '../../core/i18n.js';
import { speakable } from '../../core/spoken.js';
import { sparkle } from '../../core/celebrate.js';
import { sportsPhrase, sportsWords } from '../../data/phrases-sports.js';
import { sports } from '../sports/sounds.js';
import { buildCourt } from './court.js';
import { playThrows } from './throw.js';

useStyle('bb-night', `
.bb-court.night { background: linear-gradient(#0d1b3d 0 55%, #3e2f4f 55%); }
.bb-court.night .bb-ball { filter: drop-shadow(0 0 14px #ffeb3b) drop-shadow(0 0 30px #ff9800); }
.bb-court.night .bb-rim { box-shadow: 0 0 18px #ff9800, inset 0 0 10px #ffeb3b; border-color: #ffab40; }
.bb-court.night .bb-board { background: #263238; border-color: #80deea; box-shadow: 0 0 16px #80deea; }
.bb-court.night .bb-net { background: repeating-linear-gradient(60deg, #b2ebf2 0 2px, transparent 2px 10px), repeating-linear-gradient(-60deg, #b2ebf2 0 2px, transparent 2px 10px); }
.bb-star { position: absolute; font-size: clamp(30px, 6vmin, 54px); opacity: .18; filter: grayscale(1); transition: opacity .6s, filter .6s, transform .6s; z-index: 1; }
.bb-star.lit { opacity: 1; filter: drop-shadow(0 0 10px #fff59d); transform: scale(1.3); }
.bb-moon { position: absolute; right: 6%; top: 6%; font-size: clamp(50px, 10vmin, 90px); }
`);

const SPOTS = [[10, 10], [24, 22], [80, 30], [12, 38], [68, 12]];

export function night(ctx, team) {
  const c = buildCourt({ ball: team.ball.e, team, cls: 'night' });
  const stars = SPOTS.map(([x, y]) => speakable(h('div', { class: 'bb-star', style: { left: `${x}%`, top: `${y}%` } }, '⭐'), () => word(sportsWords.star)));
  const moon = speakable(h('div', { class: 'bb-moon' }, '🌙'), () => word(sportsWords.moon));
  c.court.prepend(moon, ...stars);
  ctx.stage.append(c.court);
  ctx.ask(() => sportsPhrase('nightAsk'));
  return playThrows(ctx, c, {
    tol: ctx.lv(ctx.opts.tol || [0.12]),
    ballWord: team.ball,
    kinds: ['wind', 'boing', 'monkey'],
    onIn: (hoop, n) => {
      const s = stars[n - 1];
      s.classList.add('lit');
      sparkle(s, 10);
      sports.ding();
      return ctx.say(sportsPhrase('starLit', n));
    },
  }).done;
}
