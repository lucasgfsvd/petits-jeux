// Confetti, sparkles and the big "you won a star" moment.
import { h, sleep, pickOne } from './ui.js';
import { sfx } from './sfx.js';

const BITS = ['⭐', '✨', '🎉', '🌟', '💫', '🎈', '❤️', '🍬'];

/** A few sparkles bursting out of an element. */
export function sparkle(el, count = 8) {
  if (!el?.getBoundingClientRect) return;
  const r = el.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  for (let i = 0; i < count; i++) {
    const s = h('span', { class: 'fx-bit' }, pickOne(['⭐', '✨', '🌟']));
    s.style.left = `${cx}px`;
    s.style.top = `${cy}px`;
    document.body.append(s);
    const ang = (Math.PI * 2 * i) / count;
    const dist = 60 + Math.random() * 60;
    s.animate([
      { transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(ang) * dist}px), calc(-50% + ${Math.sin(ang) * dist}px)) scale(1.1)`, opacity: 0 },
    ], { duration: 700, easing: 'ease-out' }).onfinish = () => s.remove();
  }
}

/** Confetti raining over the whole screen. */
export function confetti(count = 36) {
  const w = window.innerWidth;
  for (let i = 0; i < count; i++) {
    const s = h('span', { class: 'fx-bit fx-big' }, pickOne(BITS));
    s.style.left = `${Math.random() * w}px`;
    s.style.top = '-40px';
    document.body.append(s);
    const fall = window.innerHeight + 80;
    s.animate([
      { transform: 'translateY(0) rotate(0deg)' },
      { transform: `translateY(${fall}px) rotate(${Math.random() * 720 - 360}deg)` },
    ], { duration: 1600 + Math.random() * 1200, delay: Math.random() * 500, easing: 'ease-in' })
      .onfinish = () => s.remove();
  }
}

/** Five rounds done: giant star + fanfare. */
export async function bigWin(root) {
  sfx.fanfare();
  confetti(48);
  const star = h('div', { class: 'big-star' }, '⭐');
  root.append(star);
  await sleep(2200);
  star.remove();
}
