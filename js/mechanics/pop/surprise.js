// Now and then a popped balloon hides a surprise: a burst of confetti, a big
// star, or a little animal floating down on a parachute and saying its name.
import { h, pickOne } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { word } from '../../core/i18n.js';
import { speakable } from '../../core/spoken.js';
import { sparkle } from '../../core/celebrate.js';
import { sfx } from '../../core/sfx.js';
import { animals } from '../../data/words-living.js';
import { phrase } from '../../data/phrases.js';

useStyle('pop-surprise', `
.pop-bit { position: absolute; pointer-events: none; z-index: 5; font-size: 30px; }
.pop-star { position: absolute; pointer-events: none; z-index: 5; font-size: 96px; filter: drop-shadow(0 4px 6px rgba(0,0,0,.25)); }
.pop-para { position: absolute; z-index: 5; width: 120px; display: flex; flex-direction: column; align-items: center; touch-action: none; }
.pop-para .can { width: 120px; height: 58px; border-radius: 60px 60px 8px 8px;
  background: repeating-linear-gradient(90deg, var(--c) 0 20px, #fff 20px 40px); box-shadow: inset 0 -6px 0 rgba(0,0,0,.12); }
.pop-para .ropes { width: 90px; height: 34px; border-left: 2px solid #8d6e63; border-right: 2px solid #8d6e63;
  clip-path: polygon(0 0, 100% 0, 55% 100%, 45% 100%); background: linear-gradient(#8d6e63, #8d6e63) center / 2px 100% no-repeat; }
.pop-para .who { font-size: 64px; line-height: 1; margin-top: -6px; }
`);

const BITS = ['🎉', '✨', '🍬', '❤️', '⭐', '🌈', '🎊'];

function confettiAt(field, { x, y }) {
  for (let i = 0; i < 14; i++) {
    const s = h('span', { class: 'pop-bit', style: { left: `${x}px`, top: `${y}px` } }, pickOne(BITS));
    field.append(s);
    const vx = (Math.random() - 0.5) * 360;
    const vy = -120 - Math.random() * 200;
    s.animate([0, 0.33, 0.66, 1].map((t) => ({
      transform: `translate(${vx * t}px, ${vy * t + 500 * t * t}px) rotate(${t * 400}deg)`, opacity: t < 0.8 ? 1 : 0,
    })), { duration: 1500 + Math.random() * 500 }).onfinish = () => s.remove();
  }
}

function starAt(field, { x, y }) {
  const s = h('span', { class: 'pop-star', style: { left: `${x - 48}px`, top: `${y - 60}px` } }, '⭐');
  field.append(s);
  sfx.good();
  s.animate([
    { transform: 'scale(.2) rotate(0deg)', opacity: 1 },
    { transform: 'scale(1.3) rotate(200deg)', opacity: 1, offset: 0.35 },
    { transform: 'scale(1) translateY(-160px) rotate(360deg)', opacity: 0 },
  ], { duration: 1600, easing: 'ease-out' }).onfinish = () => s.remove();
  setTimeout(() => s.isConnected && sparkle(s, 8), 500);
}

function parachuteAt(field, { x, y }, color, ctx) {
  const a = pickOne(animals);
  const p = h('div', { class: 'pop-para', style: { left: `${x - 60}px`, top: `${y - 40}px`, '--c': color } },
    h('span', { class: 'can' }), h('span', { class: 'ropes' }), h('span', { class: 'who' }, a.e));
  speakable(p, () => word(a));
  field.append(p);
  const fall = Math.max(120, field.clientHeight - y - 80);
  p.animate([0, 0.25, 0.5, 0.75, 1].map((t, k) => ({
    transform: `translate(${(k % 2 ? 1 : -1) * 26 * (k ? 1 : 0)}px, ${fall * t}px) rotate(${(k % 2 ? 8 : -8) * (k ? 1 : 0)}deg)`,
    opacity: t < 0.9 ? 1 : 0,
  })), { duration: 6500, easing: 'ease-in-out' }).onfinish = () => p.remove();
  setTimeout(() => { if (p.isConnected) ctx.say(phrase('itIs', word(a))); }, 900);
}

/**
 * Maybe a surprise where a balloon burst. talk: may the surprise speak
 * (only in free play, so it never covers a learning game's words).
 */
export function maybeSurprise(field, at, color, ctx, { talk, chance = 0.3 }) {
  if (Math.random() > chance) return;
  const kinds = talk ? ['confetti', 'star', 'animal', 'animal'] : ['confetti', 'star'];
  const k = pickOne(kinds);
  if (k === 'confetti') confettiAt(field, at);
  else if (k === 'star') starAt(field, at);
  else parachuteAt(field, at, color, ctx);
}

export { confettiAt, starAt };
