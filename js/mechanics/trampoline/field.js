// The trampoline park: a sky and a ground in one of four looks (garden,
// beach, snow, night), the trampolines (CSS-drawn: coloured frame, dark mat,
// legs down to the ground) and the star counter. Positions are fractions of
// the field, turned into pixels by the caller every frame (some sway).
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';

useStyle('trampoline-field', `
.tp-field { position: relative; flex: 1; align-self: stretch; border-radius: 28px; overflow: hidden; box-shadow: var(--shadow); touch-action: none; }
.tp-ground { position: absolute; left: 0; right: 0; bottom: 0; height: 16%; }
.tp-deco { position: absolute; font-size: clamp(34px, 6vmin, 60px); pointer-events: none; opacity: .9; }
.tp-tramp { position: absolute; width: var(--w); height: var(--hgt); pointer-events: none; }
.tp-mat { position: absolute; left: 0; right: 0; top: 0; height: 28px; border-radius: 50%; background: #263238;
  border: 9px solid var(--c); box-sizing: border-box; transform-origin: 50% 0; }
.tp-mat.boing { animation: tpBoing .35s ease-out; }
@keyframes tpBoing { 30% { transform: scaleY(1.6) translateY(6px); } 70% { transform: scaleY(.85); } }
.tp-leg { position: absolute; top: 18px; bottom: 0; width: 9px; border-radius: 4px; background: var(--c); filter: brightness(.8); }
.tp-leg.l { left: 14%; } .tp-leg.r { right: 14%; }
.tp-hud { position: absolute; top: 12px; left: 12px; display: flex; gap: 4px; align-items: center; min-height: 52px;
  font-size: 34px; font-weight: 800; background: rgba(255,255,255,.85); border-radius: 18px; padding: 4px 14px; pointer-events: none; }
.tp-hud .got { animation: bounce .5s; }
.tp-hud .todo { opacity: .25; filter: grayscale(1); }
`);

const THEMES = [
  { sky: 'linear-gradient(#81d4fa, #e1f5fe)', ground: '#8bc34a', deco: ['🌳', '🌷', '🌼', '☁️'] },
  { sky: 'linear-gradient(#4fc3f7, #fff9c4)', ground: '#ffe082', deco: ['🌴', '🐚', '⛱️', '☀️'] },
  { sky: 'linear-gradient(#b3e5fc, #ffffff)', ground: '#eceff1', deco: ['⛄', '🌲', '❄️', '☁️'] },
  { sky: 'linear-gradient(#1a237e, #5c6bc0)', ground: '#33691e', deco: ['🌙', '✨', '🌲', '⭐'] },
];
const COLOURS = ['#e53935', '#1e88e5', '#43a047', '#fdd835', '#8e24aa', '#fb8c00'];
let turn = 0;

/** A new park in stage, with n trampolines; returns { el, tramps, hud }. */
export function makeField(stage, n) {
  const theme = THEMES[turn++ % THEMES.length];
  const el = h('div', { class: 'tp-field', style: { background: theme.sky } },
    h('div', { class: 'tp-ground', style: { background: theme.ground } }));
  theme.deco.forEach((d, i) => {
    const sky = i === 3;
    el.append(h('div', { class: 'tp-deco', style: { left: `${8 + i * 26}%`, [sky ? 'top' : 'bottom']: sky ? '6%' : '9%' } }, d));
  });
  // spread across the width, every other one raised
  const tramps = Array.from({ length: n }, (_, i) => {
    const t = {
      i,
      fx: (i + 0.5) / n,
      fy: 0.7 + (i % 2 ? -0.1 : 0.08) + (Math.random() - 0.5) * 0.04,
      colour: COLOURS[i % COLOURS.length],
      sway: 0,
    };
    t.mat = h('div', { class: 'tp-mat' });
    t.el = h('div', { class: 'tp-tramp', style: { '--c': t.colour } }, h('div', { class: 'tp-leg l' }), h('div', { class: 'tp-leg r' }), t.mat);
    el.append(t.el);
    return t;
  });
  const hud = h('div', { class: 'tp-hud' });
  el.append(hud);
  stage.append(el);
  return { el, tramps, hud };
}

/** Where a trampoline's mat is now, in field pixels (centre of its top). */
export function matAt(t, size, now) {
  const x = (t.fx + (t.sway ? Math.sin(now / 1400 + t.i) * t.sway : 0)) * size.w;
  return { x, y: t.fy * size.h };
}

/** Draw every trampoline where it is now: mat at its spot, legs to the ground. */
export function drawTramps(tramps, size, now) {
  const w = Math.max(120, Math.min(200, size.w / (tramps.length + 1.4)));
  const ground = size.h * 0.88;
  for (const t of tramps) {
    const p = matAt(t, size, now);
    t.el.style.setProperty('--w', `${w}px`);
    t.el.style.setProperty('--hgt', `${Math.max(30, ground - p.y)}px`);
    t.el.style.transform = `translate(${p.x - w / 2}px, ${p.y - 14}px)`;
  }
  return w;
}
