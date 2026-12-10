// The pet itself: a round cushion with the animal on it, a thought bubble
// showing what it needs, and its reactions (eat, happy hop, hearts, sleep zzz).
import { h, sleep, flash } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { word } from '../../core/i18n.js';
import { speakable } from '../../core/spoken.js';
import { sparkle } from '../../core/celebrate.js';

useStyle('pet-body', `
.pet-at { position: absolute; width: 0; height: 0; display: grid; place-content: center; }
.pet-body { position: relative; width: clamp(220px, 42vmin, 340px); aspect-ratio: 1;
  border-radius: 50%; display: grid; place-items: center; }
.pet-cushion { position: absolute; left: 2%; right: 2%; bottom: 4%; height: 24%; border-radius: 50%; background: #ffcc80;
  box-shadow: inset 0 -10px 0 #ffb74d, var(--shadow); pointer-events: none; }
.pet-face { position: relative; font-size: clamp(150px, 30vmin, 250px); line-height: 1; transition: rotate .6s, translate .6s; }
.pet-body.eat .pet-face { animation: pet-munch .28s 5; }
.pet-body.hop .pet-face { animation: pet-hop .45s 3; }
.pet-body.asleep .pet-face { rotate: -18deg; translate: 0 8%; animation: pet-breathe 2.4s ease-in-out infinite; }
@keyframes pet-munch { 50% { scale: 1.1 .92; } }
@keyframes pet-hop { 50% { translate: 0 -16%; } }
@keyframes pet-breathe { 50% { scale: 1.04; } }
.pet-think { position: absolute; right: -16%; top: -12%; width: 38%; aspect-ratio: 1; border-radius: 50%; background: #fff;
  box-shadow: var(--shadow); display: grid; place-items: center; font-size: clamp(48px, 10vmin, 80px); line-height: 1;
  animation: pet-think 1.6s ease-in-out infinite alternate; pointer-events: none; }
.pet-think::after { content: ''; position: absolute; left: 2%; bottom: -4%; width: 18%; aspect-ratio: 1; border-radius: 50%; background: #fff; }
.pet-think.gone { display: none; }
@keyframes pet-think { to { translate: 0 -8px; } }
.pet-fx { position: absolute; pointer-events: none; line-height: 1; z-index: 30; }
`);

/** Put el with its centre at (x%, y%) of the room (no transform: hint and wiggle animations stay free). */
export function place(room, el, x, y) {
  room.append(h('div', { class: 'pet-at', style: { left: `${x}%`, top: `${y}%` } }, el));
  return el;
}

/** One effect (a heart, a crumb, a z) that rises from (x%, y%) of the pet and fades. */
export function puff(pet, content, x, y, { dx = 0, dy = -90, ms = 1000, size = 7 } = {}) {
  const el = h('span', { class: 'pet-fx', style: { left: `${x}%`, top: `${y}%`, fontSize: `${size}vmin` } }, content);
  pet.append(el);
  el.animate([{ translate: '-50% -50%', opacity: 1 }, { translate: `calc(-50% + ${dx}px) calc(-50% + ${dy}px)`, opacity: 0 }],
    { duration: ms, easing: 'ease-out' }).onfinish = () => el.remove();
}

/** → { el, face, think(picture), eat(), happy(), sleep() } */
export function makePet(kind) {
  const face = h('span', { class: 'pet-face' }, kind.e);
  const bubble = h('div', { class: 'pet-think gone' });
  const el = speakable(h('div', { class: 'pet-body' }, h('div', { class: 'pet-cushion' }), face, bubble), () => word(kind));
  return {
    el,
    face,
    /** Show what it needs in the thought bubble (null hides it). */
    think(pic) {
      bubble.replaceChildren(pic ?? '');
      bubble.classList.toggle('gone', pic == null);
    },
    async eat() {
      flash(el, 'eat', 1400);
      for (let i = 0; i < 3; i++) { puff(el, '✨', 40 + i * 10, 62, { dy: 40, size: 4 }); await sleep(300); }
    },
    async happy() {
      flash(el, 'hop', 1400);
      sparkle(el, 10);
      for (let i = 0; i < 4; i++) { puff(el, '❤️', 20 + i * 20, 30, { dx: (i - 1.5) * 20, dy: -120 }); await sleep(250); }
    },
    sleep() {
      el.classList.add('asleep');
      const zzz = setInterval(() => (el.isConnected ? puff(el, '💤', 70, 20, { dx: 50, dy: -80, ms: 1600, size: 6 }) : clearInterval(zzz)), 700);
    },
  };
}
