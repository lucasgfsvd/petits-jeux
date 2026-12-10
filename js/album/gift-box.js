// The pieces of the gift scene (album/gift.js), drawn in code: the gift box
// (a body with its ribbon, a lid with a bow), the turning rays behind what
// comes out, a burst of sparkles, and the little album book in the top
// corner where stickers fly to.
import { h } from '../core/ui.js';
import { useStyle } from '../core/style.js';

useStyle('album-gift-box', `
.gift { position: fixed; inset: 0; z-index: 7000; overflow: hidden; touch-action: none;
  background: radial-gradient(circle at 50% 55%, rgba(255,248,225,.97), rgba(255,236,179,.93) 60%, rgba(255,213,79,.88)); }
.gift .spot { position: absolute; left: 50%; top: 56%; width: 0; height: 0; }
.gbox { --gs: min(40vmin, 260px); position: absolute; left: calc(var(--gs) / -2); top: calc(var(--gs) * -0.45); width: var(--gs); height: calc(var(--gs) * 0.95); }
.gbox-body { position: absolute; left: 6%; right: 6%; bottom: 0; height: 68%; border-radius: 10% 10% 14% 14%;
  background: linear-gradient(90deg, transparent 42%, #ffd54f 42% 58%, transparent 58%), linear-gradient(#ef5350, #c62828);
  box-shadow: inset 0 -14px 0 rgba(0,0,0,.12), 0 12px 0 rgba(0,0,0,.12); }
.gbox-body::after { content: ''; position: absolute; left: 12%; top: 10%; width: 14%; height: 40%; border-radius: 40px; background: rgba(255,255,255,.28); }
.gbox-lid { position: absolute; left: 0; right: 0; top: 18%; height: 20%; border-radius: 14px;
  background: linear-gradient(90deg, transparent 40%, #ffca28 40% 60%, transparent 60%), linear-gradient(#e53935, #b71c1c);
  box-shadow: 0 8px 0 rgba(0,0,0,.14); transform-origin: 80% 100%; }
.gbox-bow { position: absolute; left: 50%; bottom: 88%; width: 0; height: 0; }
.gbox-bow::before, .gbox-bow::after { content: ''; position: absolute; bottom: -4px; width: calc(var(--gs) * 0.26); height: calc(var(--gs) * 0.17);
  border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%; background: #ffd54f; border: 5px solid #f9a825; }
.gbox-bow::before { right: -2px; transform: rotate(-22deg); transform-origin: right bottom; }
.gbox-bow::after { left: -2px; transform: rotate(22deg); transform-origin: left bottom; }
.gift-rays { position: absolute; left: -45vmax; top: -45vmax; width: 90vmax; height: 90vmax; border-radius: 50%; opacity: 0;
  background: repeating-conic-gradient(rgba(255,255,255,.75) 0 10deg, rgba(255,255,255,0) 10deg 22.5deg);
  -webkit-mask: radial-gradient(circle, #000 0 18%, transparent 62%); mask: radial-gradient(circle, #000 0 18%, transparent 62%);
  animation: gift-turn 9s linear infinite; }
@keyframes gift-turn { to { transform: rotate(1turn); } }
.gift-out { position: absolute; left: calc(var(--os) / -2); top: calc(var(--os) / -2); width: var(--os); height: var(--os);
  --os: min(46vmin, 300px); display: grid; place-items: center; opacity: 0; }
.gift-out img { width: 100%; height: 100%; object-fit: contain; filter: drop-shadow(0 10px 14px rgba(0,0,0,.3)); pointer-events: none; }
.gift-out .big { font-size: calc(var(--os) * 0.9); line-height: 1; }
.gift-spark { position: absolute; left: 0; top: 0; font-size: 40px; pointer-events: none; transform: translate(-50%, -50%); }
.gift-book { position: absolute; top: calc(var(--safe-top) + 14px); right: 18px; width: 96px; height: 96px; border-radius: 26px;
  display: grid; place-items: center; font-size: 60px; background: #fff; box-shadow: var(--shadow); }
.gift-book .n { position: absolute; right: -6px; bottom: -6px; font-size: 22px; font-weight: 800; background: var(--accent); border-radius: 12px; padding: 2px 8px; }
`);

/** The gift box: { el, lid }. */
export function giftBox() {
  const lid = h('div', { class: 'gbox-lid' }, h('div', { class: 'gbox-bow' }));
  return { el: h('div', { class: 'gbox' }, h('div', { class: 'gbox-body' }), lid), lid };
}

/** The turning rays (centre of the spot). */
export const rays = () => h('div', { class: 'gift-rays' });

/** The album book in the top corner, showing n stickers. */
export function cornerBook(n) {
  const count = h('span', { class: 'n' }, String(n));
  const el = h('div', { class: 'gift-book' }, '📒', count);
  return { el, count };
}

/** A burst of sparkles out of the spot (inside `spot`). */
export function burst(spot, count = 14, dist = 160) {
  for (let i = 0; i < count; i++) {
    const s = h('span', { class: 'gift-spark' }, ['✨', '⭐', '🌟', '💫'][i % 4]);
    spot.append(s);
    const a = (Math.PI * 2 * i) / count + Math.random() * 0.3;
    const d = dist * (0.7 + Math.random() * 0.6);
    s.animate([
      { transform: 'translate(-50%, -50%) scale(.3)', opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(1.2)`, opacity: 0 },
    ], { duration: 650 + Math.random() * 250, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }).onfinish = () => s.remove();
  }
}
