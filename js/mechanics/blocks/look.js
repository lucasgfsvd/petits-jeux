// How the blocks look: big painted wooden blocks (a square, a long brick, a
// roof), the floor, the star mark the tower must reach, and the little tower
// shown in the picture bubble.
import { h, pickOne } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';

useStyle('blocks', `
.bk-room { position: absolute; inset: 0; display: flex; gap: 12px; padding: 8px 16px calc(var(--safe-bottom) + 10px); }
.bk-tray { flex: none; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 22px;
  padding: 12px; border-radius: 28px; background: #ffe0b2; box-shadow: inset 0 -6px 0 rgba(0,0,0,.08); }
.bk-yard { position: relative; flex: 1; border-radius: 28px; background: linear-gradient(#e3f2fd, #fffde7); overflow: hidden; }
.bk-floor { position: absolute; left: 0; right: 0; bottom: 0; background: #a1887f; box-shadow: inset 0 8px 0 #8d6e63; }
.bk-mark { position: absolute; border-top: 6px dashed #ffb300; pointer-events: none; }
.bk-star { position: absolute; right: -6px; top: 0; translate: 0 -54%; font-size: 64px; line-height: 1; pointer-events: none;
  animation: bk-twinkle 1.2s ease-in-out infinite alternate; }
@keyframes bk-twinkle { from { scale: .9; } to { scale: 1.1; } }
.bk-piece, .bk-block { box-sizing: border-box; display: grid; place-items: stretch; }
.bk-block { position: absolute; left: 0; top: 0; pointer-events: none; }
.bk-face { border-radius: 14px; background: var(--c); box-shadow: inset 0 -10px 0 rgba(0,0,0,.18), inset 0 8px 0 rgba(255,255,255,.35);
  border: 4px solid rgba(0,0,0,.18); }
.bk-roof .bk-face { border-radius: 0; border: none; clip-path: polygon(50% 4%, 100% 100%, 0 100%);
  box-shadow: inset 0 -12px 0 rgba(0,0,0,.2); }
.bk-piece.dragging, .bk-piece.grab-lifted { z-index: 50; }
.bk-new { animation: bk-pop .35s ease-out; }
@keyframes bk-pop { from { scale: .3; opacity: 0; } to { scale: 1; opacity: 1; } }
.bk-pic { display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: 22px; line-height: 1; }
.bk-pic i { display: block; width: 16px; height: 9px; border-radius: 2px; }
`);

export const COLORS = ['#e53935', '#1e88e5', '#fdd835', '#43a047', '#fb8c00', '#8e24aa'];

/** The three kinds of blocks: width in columns, and whether nothing can sit on it. */
export const SHAPES = {
  square: { w: 1, roof: false },
  brick: { w: 2, roof: false },
  roof: { w: 2, roof: true },
};

/** A block element of shape s, u px per column. cls: 'bk-piece' (in the tray) or 'bk-block' (built). */
export function blockEl(s, u, cls, color = pickOne(COLORS)) {
  const el = h('div', { class: `${cls} bk-${s}`, 'data-shape': s, style: { width: `${SHAPES[s].w * u}px`, height: `${u}px`, '--c': color } },
    h('div', { class: 'bk-face' }));
  el.dataset.color = color;
  return el;
}

/** Give a tray piece a new colour (a fresh block to take). */
export function repaint(el) {
  const color = pickOne(COLORS.filter((c) => c !== el.dataset.color));
  el.dataset.color = color;
  el.style.setProperty('--c', color);
  el.classList.remove('bk-new');
  void el.offsetWidth;
  el.classList.add('bk-new');
}

/** The picture asked for: a tower of n blocks up to the star. */
export const towerPicture = (n) => h('span', { class: 'bk-pic' }, '⭐',
  ...Array.from({ length: n }, (_, i) => h('i', { style: { background: COLORS[i % COLORS.length] } })));
