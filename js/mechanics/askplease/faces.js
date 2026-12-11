// The parent's faces. SILLY: the seven silly faces pulled after a request
// (crossed eyes, tongue out, puffed cheeks, wiggling eyebrows, a giant
// surprised mouth, a wobbly nose, a pretend sneeze), each with its own soft
// sound; one is never pulled twice in a row. Then the calmer ones: listening,
// puzzled (the silly first answer), hmm (the magic word is missing), happy.
import { h, sleep, pickOne } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { apSfx } from './sounds.js';

useStyle('askplease-faces', `
.ap-face.ap-wobble .ap-head { animation: ap-wobble .3s ease-in-out 5 alternate; }
.ap-face.ap-shake .ap-head { animation: ap-shake .16s ease-in-out 8 alternate; }
.ap-face.ap-brows .ap-brow { animation: ap-brow .17s ease-in-out 8 alternate; }
.ap-face.ap-stretch .ap-head { animation: ap-stretch .5s ease-out both; }
.ap-face.ap-nose .ap-nose { animation: ap-nose .16s ease-in-out 10 alternate; }
.ap-face.ap-back .ap-head { animation: ap-back 1.2s ease-in both; }
.ap-face.ap-sneeze .ap-head { animation: ap-sneeze .45s ease-out both; }
.ap-face.ap-tilt .ap-head { animation: ap-tilt 1.4s ease-in-out both; }
.ap-face.ap-puffed .ap-head { animation: ap-puffed 1s ease-in both; }
.ap-parent.ap-hop { animation: ap-hop .4s ease-out 2; }
@keyframes ap-wobble { from { transform: rotate(-7deg); } to { transform: rotate(7deg); } }
@keyframes ap-shake { from { transform: translateX(-5px) rotate(-3deg); } to { transform: translateX(5px) rotate(3deg); } }
@keyframes ap-brow { from { transform: translateY(0); } to { transform: translateY(-14px); } }
@keyframes ap-stretch { 60% { transform: scale(1.04, 1.12); } 100% { transform: scale(1.02, 1.08); } }
@keyframes ap-nose { from { transform: rotate(-18deg) scale(1.5); } to { transform: rotate(18deg) scale(1.7); } }
@keyframes ap-back { to { transform: rotate(-9deg) translateY(-8px); } }
@keyframes ap-sneeze { 0% { transform: rotate(-9deg) translateY(-8px); } 40% { transform: rotate(5deg) translateY(10px) scale(.96); } 100% { transform: none; } }
@keyframes ap-tilt { 30%, 80% { transform: rotate(9deg); } }
@keyframes ap-puffed { to { transform: scale(1.06, 1); } }
@keyframes ap-hop { 50% { translate: -50% -22px; } }
.ap-fx { position: absolute; z-index: 6; pointer-events: none; line-height: 1; font-size: clamp(30px, 6vmin, 52px); animation: ap-fx 1.3s ease-out forwards; }
@keyframes ap-fx { from { transform: translate(-50%, -50%) scale(.5); opacity: 1; } to { transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(1.2); opacity: 0; } }
`);

/** Little things (hearts, sparkles, stars) bursting from the parent's face. */
export function burst(parent, pic, n = 6, { y = 40, spread = 90 } = {}) {
  for (let i = 0; i < n; i++) {
    const a = Math.PI * (1.1 + (0.8 * i) / Math.max(1, n - 1));
    const fx = h('span', { class: 'ap-fx', style: { left: '50%', top: `${y}%`, '--dx': `${Math.cos(a) * spread}px`, '--dy': `${Math.sin(a) * spread}px`, animationDelay: `${i * 0.06}s` } }, pickOne([].concat(pic)));
    parent.el.append(fx);
    setTimeout(() => fx.remove(), 1500 + i * 60);
  }
}

export const SILLY = [
  { id: 'cross', async run(p) {
    p.set({ eyes: 'cross', brows: 'up', mouth: 'wavy' });
    p.anim('ap-wobble', 1500);
    apSfx.boing();
    await sleep(1700);
  } },
  { id: 'tongue', async run(p) {
    p.set({ eyes: 'squint', mouth: 'tongue' });
    p.anim('ap-shake', 1300);
    apSfx.raspberry();
    await sleep(1600);
  } },
  { id: 'puff', async run(p) {
    p.set({ eyes: 'wide', mouth: 'puff', cheeks: 'puff' });
    p.anim('ap-puffed', 1100);
    apSfx.inflate();
    await sleep(1100);
    p.set({ eyes: 'happy', mouth: 'o' });
    apSfx.pff();
    burst(p, '💨', 3, { y: 58, spread: 70 });
    await sleep(700);
  } },
  { id: 'brows', async run(p) {
    p.set({ eyes: 'side', mouth: 'grin' });
    p.anim('ap-brows', 1400);
    apSfx.wiggle();
    await sleep(1600);
  } },
  { id: 'wow', async run(p) {
    p.set({ eyes: 'wide', brows: 'up', mouth: 'bigo' });
    p.anim('ap-stretch', 1500);
    apSfx.ooh();
    await sleep(1600);
  } },
  { id: 'nose', async run(p) {
    p.set({ eyes: 'cross', brows: 'up', mouth: 'o' });
    p.anim('ap-nose', 1700);
    apSfx.honk();
    await sleep(1700);
  } },
  { id: 'sneeze', async run(p, say) {
    p.set({ eyes: 'up', brows: 'up', mouth: 'o' });
    p.anim('ap-back', 1400);
    apSfx.ah();
    await sleep(1200);
    p.set({ eyes: 'shut', brows: 'up', mouth: 'bigo' });
    p.anim('ap-sneeze', 600);
    apSfx.achoo();
    burst(p, ['✨', '💫'], 6, { y: 58 });
    await say();
    await sleep(500);
  } },
];

/** A silly face, never the one pulled last time. say(): the sneeze word. */
export async function sillyFace(p, last, say) {
  const face = pickOne(SILLY.filter((f) => f.id !== last));
  await face.run(p, say);
  return face.id;
}

/** Listening to the child: looking down at the bubbles, head a little tilted. */
export const listen = (p) => { p.set({ eyes: 'down', brows: 'up', mouth: 'smile' }); p.anim('ap-tilt', 1400); };

/** The silly first answer: eyes aside, one brow up, a small o. */
export const puzzled = (p) => { p.set({ eyes: 'side', brows: 'hmm', mouth: 'o' }); p.anim('ap-tilt', 1400); };

/** Hmm… and the magic word? Gentle: a raised brow, a sideways mouth, a tilt. */
export function hmm(p) {
  p.set({ eyes: 'up', brows: 'hmm', mouth: 'hmm' });
  p.anim('ap-tilt', 1400);
  apSfx.hmm();
}

/** Happy: eyes closed in a smile, pink cheeks, a hop and hearts. */
export function happy(p) {
  p.set({ eyes: 'happy', mouth: 'grin', cheeks: 'blush' });
  p.el.classList.remove('ap-hop');
  void p.el.offsetWidth;
  p.el.classList.add('ap-hop');
  burst(p, ['❤️', '💕', '💖'], 7, { y: 8, spread: 140 });
}
