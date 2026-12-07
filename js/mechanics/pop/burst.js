// What a popped balloon leaves behind: a white flash, shreds of rubber in its
// colour flying out and falling, its string dropping, and a comic "POP!".
import { h, pickOne } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { phrase } from '../../data/phrases.js';

useStyle('pop-burst', `
.pop-fx { position: absolute; pointer-events: none; z-index: 4; }
.pop-shred { background: var(--c); border-radius: 40% 70% 30% 60%; box-shadow: inset -2px -2px 0 rgba(0,0,0,.15); }
.pop-flash { border-radius: 50%; background: radial-gradient(circle, #fff 0 30%, #fff8 55%, transparent 70%); }
.pop-string { width: 2px; background: #8d6e63; transform-origin: top center; }
.pop-word { display: grid; place-items: center; width: 190px; height: 140px; z-index: 6;
  background: #ffeb3b; color: #e53935; font-size: 30px; font-weight: 900; letter-spacing: 1px; white-space: nowrap;
  clip-path: polygon(50% 0, 61% 26%, 92% 8%, 76% 38%, 100% 50%, 76% 62%, 92% 92%, 61% 74%, 50% 100%, 39% 74%, 8% 92%, 24% 62%, 0 50%, 24% 38%, 8% 8%, 39% 26%);
  text-shadow: 2px 2px 0 #fff; }
`);

function fx(field, cls, x, y, w, ht, extra = {}) {
  const el = h('span', { class: `pop-fx ${cls}`, style: { left: `${x - w / 2}px`, top: `${y - ht / 2}px`, width: `${w}px`, height: `${ht}px`, ...extra } });
  field.append(el);
  return el;
}

/** The centre of el, in field coordinates. */
export function centreIn(field, el) {
  const f = field.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  return { x: r.left - f.left + r.width / 2, y: r.top - f.top + r.height / 2, w: r.width, h: r.height };
}

function shreds(field, x, y, color, n, size) {
  for (let i = 0; i < n; i++) {
    const w = (16 + Math.random() * 22) * size;
    const s = fx(field, 'pop-shred', x, y, w, w * (0.4 + Math.random() * 0.4), { '--c': color });
    const ang = (Math.PI * 2 * i) / n + Math.random() * 0.5;
    const v = (120 + Math.random() * 140) * size;
    const vx = Math.cos(ang) * v;
    const vy = Math.sin(ang) * v - 60;
    const spin = (Math.random() - 0.5) * 900;
    const frames = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
      transform: `translate(${vx * t}px, ${vy * t + 420 * t * t}px) rotate(${spin * t}deg)`,
      opacity: t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3,
    }));
    s.animate(frames, { duration: 900 + Math.random() * 400, easing: 'linear' }).onfinish = () => s.remove();
  }
}

/**
 * Burst the balloon element `b` (it is removed): flash, shreds, falling string
 * and the "POP!" word. size: 1 normal, 1.6 giant, 0.5 a little one.
 * Returns where it was, for the surprise that may follow.
 */
export function burst(field, b, color, size = 1, { word = true } = {}) {
  const body = b.querySelector('.bb') || b;
  const { x, y, w, h: bh } = centreIn(field, body);
  b.remove();

  const fl = fx(field, 'pop-flash', x, y, w * 1.3, w * 1.3);
  fl.animate([{ transform: 'scale(.6)', opacity: 1 }, { transform: 'scale(1.5)', opacity: 0 }], { duration: 260, easing: 'ease-out' })
    .onfinish = () => fl.remove();

  shreds(field, x, y, color, Math.round(16 * Math.max(0.6, size)), size);

  const str = fx(field, 'pop-string', x, y + bh / 2 + 16 * size, 2, 34 * size);
  const tilt = (Math.random() - 0.5) * 120;
  str.animate([
    { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
    { transform: `translateY(260px) rotate(${tilt}deg)`, opacity: 0 },
  ], { duration: 1100, easing: 'cubic-bezier(.5,0,.9,.6)' }).onfinish = () => str.remove();

  if (word) {
    const px = Math.max(95, Math.min(field.clientWidth - 95, x));
    const pw = fx(field, 'pop-word', px, Math.max(70, y - 10), 190, 140);
    pw.textContent = phrase('popWord');
    const rot = pickOne([-14, -8, 8, 14]);
    pw.animate([
      { transform: `scale(.2) rotate(${rot}deg)`, opacity: 1 },
      { transform: `scale(${1.15 * Math.min(1.4, size)}) rotate(${rot}deg)`, opacity: 1, offset: 0.25 },
      { transform: `scale(${Math.min(1.4, size)}) rotate(${rot}deg)`, opacity: 1, offset: 0.7 },
      { transform: `scale(${Math.min(1.4, size)}) translateY(-30px) rotate(${rot}deg)`, opacity: 0 },
    ], { duration: 750, easing: 'ease-out' }).onfinish = () => pw.remove();
  }
  return { x, y };
}
