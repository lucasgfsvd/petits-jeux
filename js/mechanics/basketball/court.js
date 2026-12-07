// The basketball court: backboards with their hoops and nets, the ball, the
// player, and the throw itself (an arc that shrinks the ball as it flies away).
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { speakable } from '../../core/spoken.js';
import { word } from '../../core/i18n.js';
import { sportsWords } from '../../data/phrases-sports.js';
import { playerEl } from '../sports/team.js';

useStyle('basketball', `
.bb-court { position: relative; flex: 1; align-self: stretch; border-radius: 28px; overflow: hidden; box-shadow: var(--shadow); touch-action: none;
  background: linear-gradient(#90caf9 0 55%, #d7a86e 55%); }
.bb-court::after { content: ''; position: absolute; left: 10%; right: 10%; top: 72%; height: 4px; background: #fff; opacity: .7; }
.bb-hoop { position: absolute; transform: translateX(-50%); }
.bb-board { position: absolute; inset: 0 0 25% 0; background: #fff; border: 6px solid #37474f; border-radius: 10px; display: grid; place-items: start; padding: 0 6%;
  font-size: clamp(22px, 5vmin, 44px); font-weight: 800; color: #37474f; }
.bb-board::after { content: ''; position: absolute; left: 32%; right: 32%; top: 38%; bottom: 8%; border: 5px solid #e53935; }
.bb-rim { position: absolute; left: 28%; right: 28%; top: 70%; height: 14px; border: 6px solid #ff5722; border-radius: 50%; background: transparent; z-index: 3; }
.bb-net { position: absolute; left: 31%; right: 31%; top: 76%; height: 22%; clip-path: polygon(0 0, 100% 0, 82% 100%, 18% 100%);
  background: repeating-linear-gradient(60deg, #fff 0 2px, transparent 2px 10px), repeating-linear-gradient(-60deg, #fff 0 2px, transparent 2px 10px); z-index: 2; }
.bb-net.swish { animation: bb-swish .5s; }
@keyframes bb-swish { 50% { transform: scaleY(1.3) translateY(6%); } }
.bb-ball { position: absolute; transform: translate(-50%, -50%); font-size: clamp(70px, 13vmin, 120px); line-height: 1; z-index: 1; will-change: left, top, transform; }
.bb-score { position: absolute; left: 50%; bottom: 3%; transform: translateX(-50%); display: flex; gap: 8px; font-size: clamp(22px, 4vmin, 36px); background: rgba(255,255,255,.9); border-radius: 16px; padding: 2px 12px; z-index: 7; }
.bb-me { position: absolute; left: 28%; top: 80%; transform: translate(-50%, -50%); z-index: 2; }
.bb-actor { position: absolute; transform: translate(-50%, -50%); font-size: clamp(56px, 10vmin, 96px); line-height: 1; z-index: 5; pointer-events: none; }
`);

/**
 * A hoop at x (fraction), its top at `top`, `w` wide (fractions of the court).
 * label: what is drawn on the board. Returns { el, net, x, rimY, w }.
 */
export function makeHoop({ x = 0.5, top = 0.08, w = 0.26, label = '', say = () => word(sportsWords.hoop) } = {}) {
  const net = h('div', { class: 'bb-net' });
  const hgt = 0.3 * (w / 0.26);
  const el = speakable(h('div', { class: 'bb-hoop', style: { left: `${x * 100}%`, top: `${top * 100}%`, width: `${w * 100}%`, height: `${hgt * 100}%` } },
    h('div', { class: 'bb-board' }, label), h('div', { class: 'bb-rim' }), net), say);
  return { el, net, x, w, rimY: top + hgt * 0.7 };
}

/** The court with its hoops, the ball, the player and the five score marks. */
export function buildCourt({ hoops = [makeHoop()], ball = '🏀', team = null, cls = '' } = {}) {
  const ballEl = h('div', { class: 'bb-ball' }, ball);
  const score = h('div', { class: 'bb-score' }, ...Array.from({ length: 5 }, () => h('span', {}, '⚪')));
  const me = team ? speakable(h('div', { class: 'bb-me' }, playerEl(team.animal, team.kit)), () => word(team.animal)) : null;
  const court = h('div', { class: `bb-court ${cls}`, 'data-tap': '', 'data-quiet': '' }, ...hoops.map((x) => x.el), ...(me ? [me] : []), ballEl, score);
  return { court, hoops, ball: ballEl, score, me, team, ballEmoji: ball };
}

/** Put the ball at (x, y) fractions of the court, at a given scale. */
export function placeBall(ball, x, y, scale = 1, spin = 0) {
  ball.style.left = `${x * 100}%`;
  ball.style.top = `${y * 100}%`;
  ball.style.transform = `translate(-50%, -50%) scale(${scale}) rotate(${spin}deg)`;
}

/**
 * Fly the ball from (x0, y0) to (x1, y1) in an arc peaking `lift` above the
 * higher end, over `ms`. Resolves when it arrives. alive() stops it early.
 */
export function arc(ball, { x0, y0, x1, y1, lift, ms, s0 = 1, s1 = 0.55 }, alive) {
  return new Promise((resolve) => {
    const t0 = performance.now();
    const top = Math.min(y0, y1) - lift;
    const frame = (now) => {
      if (!alive()) { resolve(); return; }
      const t = Math.min(1, (now - t0) / ms);
      // a parabola through y0 (t=0), top (t=0.6), y1 (t=1)
      const y = t < 0.6 ? y0 + (top - y0) * (1 - (1 - t / 0.6) ** 2) : top + (y1 - top) * ((t - 0.6) / 0.4) ** 2;
      placeBall(ball, x0 + (x1 - x0) * t, y, s0 + (s1 - s0) * t, t * 720);
      if (t < 1) requestAnimationFrame(frame); else resolve();
    };
    requestAnimationFrame(frame);
  });
}
