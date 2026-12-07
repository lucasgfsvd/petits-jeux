// Finger dragging in the dressing room:
// - a drawer item dragged onto the character puts it on (tap still works);
// - a worn item dragged off the character takes it off (a little ghost of it
//   follows the finger). Which item is under the finger is decided by where
//   it is on the 220×380 figure (hat at the top, shoes at the bottom…).
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { makeDraggable } from '../../core/grab.js';
import { hits } from '../../core/drag.js';
import { byId } from '../../data/dressup.js';

useStyle('dressup-drag', `
.dz-ghost { position: fixed; z-index: 70; font-size: 64px; line-height: 1; pointer-events: none; transform: translate(-50%, -50%) rotate(-8deg);
  filter: drop-shadow(0 8px 6px rgba(0,0,0,.25)); }
`);

/** Make a drawer button draggable onto the figure (drop on it = same as a tap). */
export function dragOnto(btn, { figure, scroller, onTap }) {
  makeDraggable(btn, {
    mode: 'float',
    scroller,
    onTap: () => onTap(),
    onDrop: (point) => {
      if (!hits(point, figure, 10)) return false;
      onTap();
      return true;
    },
  });
}

// The slot under a point of the figure, in the SVG's own units (viewBox -10 -10 220 380).
function slotAt(x, y, wear) {
  const has = (s) => wear[s] && byId.has(wear[s]);
  if (y < 62 && has('hat')) return 'hat';
  if (y >= 62 && y < 110 && x > 60 && x < 140 && has('glasses')) return 'glasses';
  if (x > 132 && y > 150 && y < 260 && has('hand')) return 'hand';
  if (y >= 310 && has('shoes')) return 'shoes';
  if (y >= 120 && y < 310 && has('dress')) return 'dress';
  if (y >= 120 && y < 228 && has('top')) return 'top';
  if (y >= 210 && y < 310 && has('bottom')) return 'bottom';
  if (has('back')) return 'back';
  return null;
}

/**
 * The figure: tap = onTap; drag a worn item off it = takeOff(slot).
 * look() returns the current look.
 */
export function dragOff(figure, { look, onTap, takeOff }) {
  let slot = null;
  let ghost = null;
  makeDraggable(figure, {
    mode: 'none',
    onTap: () => onTap(),
    onPick: () => {
      const r = figure.querySelector('svg')?.getBoundingClientRect();
      const p = figure._down;
      if (!r || !p) return;
      const x = -10 + ((p.x - r.left) / r.width) * 220;
      const y = -10 + ((p.y - r.top) / r.height) * 380;
      slot = slotAt(x, y, look().wear);
      if (!slot) return;
      ghost = h('span', { class: 'dz-ghost', style: { left: `${p.x}px`, top: `${p.y}px` } }, byId.get(look().wear[slot]).icon);
      document.body.append(ghost);
    },
    onMove: (el, pt) => { if (ghost) { ghost.style.left = `${pt.x}px`; ghost.style.top = `${pt.y}px`; } },
    onDrop: (pt) => {
      ghost?.remove();
      ghost = null;
      const s = slot;
      slot = null;
      if (s && !hits(pt, figure, -20)) takeOff(s);
      return true;
    },
  });
  // remember where the finger landed (makeDraggable only reports the pick)
  figure.addEventListener('pointerdown', (e) => { figure._down = { x: e.clientX, y: e.clientY }; }, true);
}
