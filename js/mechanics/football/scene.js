// The football pitch: a goal with its net, a goalkeeper (an animal with
// gloves), the ball, and the shots of the round at the top.
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { speakable } from '../../core/spoken.js';
import { word } from '../../core/i18n.js';
import { sportsWords } from '../../data/phrases-sports.js';

useStyle('football', `
.fb-pitch { position: relative; flex: 1; align-self: stretch; border-radius: 28px; overflow: hidden; box-shadow: var(--shadow); touch-action: none;
  background: repeating-linear-gradient(#66bb6a 0 12%, #5cad60 12% 24%); }
.fb-crowd { position: absolute; left: 0; right: 0; top: 0; height: 9%; background: #455a64; font-size: clamp(18px, 3vmin, 30px); white-space: nowrap; overflow: hidden; letter-spacing: 2px; }
.fb-crowd.cheer { animation: fb-cheer .25s 8 alternate; }
@keyframes fb-cheer { to { transform: translateY(-5px); } }
.fb-goal { position: absolute; top: 12%; height: 30%; transform: translateX(-50%); border: 10px solid #fff; border-bottom: 0; border-radius: 8px 8px 0 0;
  background: repeating-linear-gradient(45deg, rgba(255,255,255,.35) 0 2px, transparent 2px 16px), repeating-linear-gradient(-45deg, rgba(255,255,255,.35) 0 2px, transparent 2px 16px), rgba(0,0,0,.08); }
.fb-goal.ripple { animation: fb-ripple .5s 2; }
@keyframes fb-ripple { 50% { transform: translateX(-50%) scaleY(1.06); } }
.fb-line { position: absolute; left: 4%; right: 4%; top: 42%; height: 6px; background: rgba(255,255,255,.8); }
.fb-keeper { position: absolute; top: 24%; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; line-height: 1; transition: transform .3s; z-index: 2; }
.fb-keeper .face { font-size: clamp(54px, 10vmin, 96px); }
.fb-keeper .gloves { font-size: clamp(26px, 5vmin, 46px); margin-top: -8px; position: relative; z-index: 2; }
.fb-keeper.dive-l { transform: translateX(-50%) rotate(-70deg); } .fb-keeper.dive-r { transform: translateX(-50%) rotate(70deg); }
.fb-keeper.slip { transform: translateX(-50%) translateY(30%) rotate(180deg); transition: transform .5s cubic-bezier(.5,-0.6,.6,1.6); }
.fb-ball { position: absolute; left: 50%; top: 78%; transform: translate(-50%, -50%); font-size: clamp(70px, 13vmin, 120px); line-height: 1; z-index: 3; }
.fb-shots { position: absolute; left: 50%; top: 1.5%; transform: translateX(-50%); display: flex; gap: 8px; font-size: clamp(22px, 4vmin, 36px); background: rgba(255,255,255,.9); border-radius: 16px; padding: 2px 12px; z-index: 4; }
.fb-actor { position: absolute; transform: translate(-50%, -50%); font-size: clamp(60px, 11vmin, 100px); line-height: 1; z-index: 5; pointer-events: none; }
`);

/**
 * Build the pitch. goalW: goal width as a fraction of the pitch.
 * keeper: the goalkeeper's face (an element or an emoji); ball: the ball's emoji.
 */
export function buildPitch(goalW, { keeper = '🐻', keeperWord = sportsWords.keeper, ball = '⚽', shots = 5 } = {}) {
  const crowd = h('div', { class: 'fb-crowd' }, '🙂😀🥳😃🙂😄🤩😀🙂😆😃🥳🙂😀😄🤩🙂😃😆😀🥳🙂😄😀🙂😃🤩😆');
  const goal = speakable(h('div', { class: 'fb-goal', style: { left: '50%', width: `${goalW * 100}%` } }), () => word(sportsWords.goal));
  const face = typeof keeper === 'string' ? h('span', { class: 'face' }, keeper) : keeper;
  const keeperEl = speakable(h('div', { class: 'fb-keeper', style: { left: '50%' } }, face, h('span', { class: 'gloves' }, '🧤🧤')),
    () => word(keeperWord));
  const ballEl = h('div', { class: 'fb-ball' }, ball);
  const shotsEl = h('div', { class: 'fb-shots' }, ...Array.from({ length: shots }, () => h('span', {}, '⚪')));
  const pitch = h('div', { class: 'fb-pitch', 'data-tap': '', 'data-quiet': '' }, crowd, h('div', { class: 'fb-line' }), goal, keeperEl, ballEl, shotsEl);
  return { pitch, crowd, goal, keeper: keeperEl, ball: ballEl, shots: shotsEl, ballEmoji: ball };
}

/** The goal celebration: the net ripples and the crowd jumps. */
export function celebrate(s, on = true) {
  s.goal.classList.toggle('ripple', on);
  s.crowd.classList.toggle('cheer', on);
}

/** Fly the ball from (x0,y0) to (x1,y1) (fractions of the pitch), shrinking it away. */
export function kickBall(ball, { x0 = 0.5, y0 = 0.78, x1, y1, ms = 550, s1 = 0.55, curve = 0 }) {
  const mid = { left: `${((x0 + x1) / 2 + curve) * 100}%`, top: `${((y0 + y1) / 2) * 100}%`, transform: `translate(-50%,-50%) scale(${(1 + s1) / 2}) rotate(270deg)` };
  return ball.animate([
    { left: `${x0 * 100}%`, top: `${y0 * 100}%`, transform: 'translate(-50%,-50%) scale(1) rotate(0)' },
    ...(curve ? [mid] : []),
    { left: `${x1 * 100}%`, top: `${y1 * 100}%`, transform: `translate(-50%,-50%) scale(${s1}) rotate(540deg)` },
  ], { duration: ms, easing: 'ease-out', fill: 'forwards' });
}

/** Where a swipe (dx, dy in px) from the ball at (bx, by) crosses the height gy. */
export function aimAt(pitch, dx, dy, bx = 0.5, by = 0.78, gy = 0.3) {
  const r = pitch.getBoundingClientRect();
  const tx = bx + (dx / r.width) * ((by - gy) / (-dy / r.height));
  return Math.max(0.05, Math.min(0.95, tx));
}
