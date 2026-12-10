// Things a child drags anywhere in a scene (cars, animals). Several fingers
// can drag at once; a quick touch without moving is a tap. A side-view emoji
// that faces left is mirrored while it is dragged to the right.
import { h, flash } from './ui.js';
import { useStyle } from './style.js';

useStyle('roam', `
.roam { position: absolute; transform: translate(-50%, -50%); touch-action: none; padding: 6px; min-width: 88px; min-height: 88px; display: grid; place-items: center; }
.roam span { display: block; font-size: clamp(50px, 9.5vmin, 88px); line-height: 1; transition: transform .15s; }
.roam.flip span { transform: scaleX(-1); }
.roam.moving span { animation: roam-rumble .18s infinite; }
.roam.flip.moving span { animation-name: roam-rumble-flip; }
@keyframes roam-rumble { 50% { transform: translateY(-3px) rotate(-2deg); } }
@keyframes roam-rumble-flip { 0%, 100% { transform: scaleX(-1); } 50% { transform: scaleX(-1) translateY(-3px) rotate(2deg); } }
.roam.tapped { animation: roam-tap .5s; }
@keyframes roam-tap { 30% { transform: translate(-50%, -50%) scale(1.3); } }
`);

let z = 10;

/**
 * Put emoji `e` at (x%, y%) of `area`, draggable anywhere inside it.
 * flips: mirror when dragged right. onTap(el): called on a tap.
 * onMove(el) / onDrop(el): called while it is dragged / when it is let go.
 */
export function addRoamer(area, { e, x, y, flips = false, onTap, onMove, onDrop, cls = '' }) {
  const el = h('div', { class: `roam ${cls}`, 'data-tap': '', style: { left: `${x}%`, top: `${y}%` } }, h('span', {}, e));
  area.append(el);
  let drag = null;

  el.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    el.setPointerCapture?.(ev.pointerId);
    el.style.zIndex = ++z;
    drag = { id: ev.pointerId, sx: ev.clientX, sy: ev.clientY, t: Date.now(), moved: 0, lastX: ev.clientX };
  });
  el.addEventListener('pointermove', (ev) => {
    if (!drag || ev.pointerId !== drag.id) return;
    const r = area.getBoundingClientRect();
    const px = Math.min(Math.max(ev.clientX - r.left, 20), r.width - 20);
    const py = Math.min(Math.max(ev.clientY - r.top, 20), r.height - 20);
    el.style.left = `${(px / r.width) * 100}%`;
    el.style.top = `${(py / r.height) * 100}%`;
    drag.moved = Math.max(drag.moved, Math.hypot(ev.clientX - drag.sx, ev.clientY - drag.sy));
    const dx = ev.clientX - drag.lastX;
    if (Math.abs(dx) > 3) {
      if (flips) el.classList.toggle('flip', dx > 0);
      drag.lastX = ev.clientX;
    }
    if (drag.moved > 12) el.classList.add('moving');
    onMove?.(el);
  });
  const end = (ev) => {
    if (!drag || ev.pointerId !== drag.id) return;
    const tap = drag.moved < 12 && Date.now() - drag.t < 600;
    drag = null;
    el.classList.remove('moving');
    if (tap) {
      flash(el, 'tapped', 500);
      onTap?.(el);
    } else {
      onDrop?.(el);
    }
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  return el;
}
