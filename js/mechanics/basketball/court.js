// The basketball court: a backboard with its hoop and net, the ball, and
// the throw itself (an arc that shrinks the ball as it flies away).
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { speakable } from '../../core/spoken.js';
import { word } from '../../core/i18n.js';
import { sportsWords } from '../../data/phrases-sports.js';

useStyle('basketball', `
.bb-court { position: relative; flex: 1; align-self: stretch; border-radius: 28px; overflow: hidden; box-shadow: var(--shadow); touch-action: none;
  background: linear-gradient(#90caf9 0 55%, #d7a86e 55%); }
.bb-court::after { content: ''; position: absolute; left: 10%; right: 10%; top: 72%; height: 4px; background: #fff; opacity: .7; }
.bb-hoop { position: absolute; top: 8%; width: 26%; height: 30%; transform: translateX(-50%); }
.bb-board { position: absolute; inset: 0 0 25% 0; background: #fff; border: 6px solid #37474f; border-radius: 10px; }
.bb-board::after { content: ''; position: absolute; left: 32%; right: 32%; top: 38%; bottom: 8%; border: 5px solid #e53935; }
.bb-rim { position: absolute; left: 28%; right: 28%; top: 70%; height: 14px; border: 6px solid #ff5722; border-radius: 50%; background: transparent; z-index: 3; }
.bb-net { position: absolute; left: 31%; right: 31%; top: 76%; height: 22%; clip-path: polygon(0 0, 100% 0, 82% 100%, 18% 100%);
  background: repeating-linear-gradient(60deg, #fff 0 2px, transparent 2px 10px), repeating-linear-gradient(-60deg, #fff 0 2px, transparent 2px 10px); z-index: 2; }
.bb-net.swish { animation: bb-swish .5s; }
@keyframes bb-swish { 50% { transform: scaleY(1.3) translateY(6%); } }
.bb-ball { position: absolute; transform: translate(-50%, -50%); font-size: clamp(70px, 13vmin, 120px); line-height: 1; z-index: 1; will-change: left, top, transform; }
.bb-score { position: absolute; left: 50%; bottom: 3%; transform: translateX(-50%); display: flex; gap: 8px; font-size: clamp(22px, 4vmin, 36px); background: rgba(255,255,255,.9); border-radius: 16px; padding: 2px 12px; }
`);

export function buildCourt() {
  const net = h('div', { class: 'bb-net' });
  const hoop = speakable(h('div', { class: 'bb-hoop', style: { left: '50%' } },
    h('div', { class: 'bb-board' }), h('div', { class: 'bb-rim' }), net), () => word(sportsWords.hoop));
  const ball = h('div', { class: 'bb-ball' }, '🏀');
  const score = h('div', { class: 'bb-score' }, ...Array.from({ length: 5 }, () => h('span', {}, '⚪')));
  const court = h('div', { class: 'bb-court', 'data-tap': '' }, hoop, ball, score);
  return { court, hoop, net, ball, score };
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
