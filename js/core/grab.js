// One finger rule for every game: a quick touch without moving is a TAP,
// moving the finger more than a few pixels PICKS the thing up and carries it.
// Several fingers can carry several things at once.
//
// makeDraggable(el, opts):
//   area      element the thing moves inside (mode 'position': el is absolutely
//             positioned in it, left/top in %, and stays where dropped)
//   mode      'position' (default) or 'float' (el stays in its layout; it is
//             moved with the CSS `translate` property and slides home on a
//             refused drop) or 'none' (el never moves: callbacks only, e.g.
//             to carry a ghost)
//   scroller  for things inside a scrolling list: moving the finger inside
//             the list scrolls it; the thing is picked up once the finger
//             leaves the list's box
//   onTap(el, point)      a tap
//   onPick(el)            the finger started carrying it
//   onMove(el, point)     while carried
//   onDrop(point, el)     let go after carrying; return true to accept
//                         (float mode: false/undefined slides it home)
//   enabled()             optional: return false to ignore touches
//   lift                  TAP TO CARRY (core/lift.js): a tap lifts it, the
//                         next tap on a place drops it there (onPick, onMove,
//                         onDrop as for a carry). Default: on when there is an
//                         onDrop and no onTap.
//   places                the elements (or a function → them) that pulse
//                         while it is lifted: where it can go
import { useStyle } from './style.js';
import { lift as liftUp, putDown, isLifted } from './lift.js';

useStyle('grab', `
.grab-carried { z-index: 40 !important; filter: drop-shadow(0 10px 8px rgba(0,0,0,.25)); }
.grab-carried > * { animation: grab-wobble .35s ease-in-out infinite alternate; }
@keyframes grab-wobble { from { rotate: -6deg; } to { rotate: 6deg; } }
`);

const THRESHOLD = 12;
const TAP_MS = 650;
let z = 20;

export function makeDraggable(el, { area, mode = 'position', scroller, onTap, onPick, onMove, onDrop, enabled, lift = !!onDrop && !onTap, places } = {}) {
  let d = null;
  el.style.touchAction = 'none';
  el.dataset.grab = '';

  const place = (ev, g = d) => {
    if (mode === 'none') return;
    if (mode === 'float') {
      el.style.translate = `${ev.clientX - g.sx}px ${ev.clientY - g.sy}px`;
      return;
    }
    const r = (area || el.offsetParent || el.parentElement).getBoundingClientRect();
    const px = Math.min(Math.max(ev.clientX - r.left - g.ox, 16), r.width - 16);
    const py = Math.min(Math.max(ev.clientY - r.top - g.oy, 16), r.height - 16);
    el.style.left = `${(px / r.width) * 100}%`;
    el.style.top = `${(py / r.height) * 100}%`;
  };

  el.addEventListener('pointerdown', (ev) => {
    if (d || (enabled && !enabled())) return;
    ev.preventDefault();
    ev.stopPropagation();
    el.setPointerCapture?.(ev.pointerId);
    const b = el.getBoundingClientRect();
    // offset from the finger to the element's anchor (its centre: translate(-50%,-50%))
    d = { id: ev.pointerId, sx: ev.clientX, sy: ev.clientY, t: Date.now(), picked: false, st: scroller?.scrollTop || 0,
      ox: ev.clientX - (b.left + b.width / 2), oy: ev.clientY - (b.top + b.height / 2) };
  });

  el.addEventListener('pointermove', (ev) => {
    if (!d || ev.pointerId !== d.id) return;
    if (!d.picked) {
      if (Math.hypot(ev.clientX - d.sx, ev.clientY - d.sy) < THRESHOLD) return;
      if (scroller) {
        const r = scroller.getBoundingClientRect();
        const inside = ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom;
        if (inside) { d.scrolled = true; scroller.scrollTop = d.st - (ev.clientY - d.sy); return; }
      }
      d.picked = true;
      if (isLifted(el)) putDown(); // lifted by a tap, then carried after all
      if (mode !== 'none') { el.classList.add('grab-carried'); el.style.zIndex = ++z; }
      onPick?.(el);
    }
    place(ev);
    onMove?.(el, { x: ev.clientX, y: ev.clientY });
  });

  const end = async (ev) => {
    if (!d || ev.pointerId !== d.id) return;
    const was = d;
    d = null;
    el.classList.remove('grab-carried');
    const point = { x: ev.clientX, y: ev.clientY };
    if (!was.picked) {
      if (was.scrolled || !(Date.now() - was.t < TAP_MS || ev.type === 'pointerup')) return;
      if (isLifted(el)) { putDown(); return; } // tapped again: put it back down
      onTap?.(el, point);
      if (lift) liftUp(el, { places, drop: dropAt });
      return;
    }
    settle(await onDrop?.(point, el));
  };

  // float mode: a refused drop slides it home
  const settle = (ok) => {
    if (mode !== 'float' || ok) return;
    el.animate([{ translate: el.style.translate || '0 0' }, { translate: '0 0' }], { duration: 250, easing: 'ease-out' });
    el.style.translate = '';
  };

  // the second tap of a tap-to-carry: it lands there as if carried
  const dropAt = async (point) => {
    if (enabled && !enabled()) return;
    const b = el.getBoundingClientRect();
    place({ clientX: point.x, clientY: point.y }, { sx: b.left + b.width / 2, sy: b.top + b.height / 2, ox: 0, oy: 0 });
    onPick?.(el);
    onMove?.(el, point);
    settle(await onDrop?.(point, el));
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', (ev) => { if (d && ev.pointerId === d.id) { d.picked = true; end(ev); } });

  return {
    /** Put a float-mode element back in its place. */
    reset() { el.style.translate = ''; },
  };
}
