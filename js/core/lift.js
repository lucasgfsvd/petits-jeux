// Tap to carry, for fingers that do not drag yet: a tap on something that
// must be dragged LIFTS it (it rises and wobbles, the places it can go
// pulse); a second tap on a place drops it there, exactly as if it had been
// carried. A tap on it again puts it back down. Used by core/grab.js only.
import { useStyle } from './style.js';

useStyle('lift', `
.grab-lifted { z-index: 40 !important; filter: drop-shadow(0 14px 10px rgba(0,0,0,.3)); scale: 1.12; translate: 0 -10px;
  animation: grab-wobble .35s ease-in-out infinite alternate; }
.grab-place { outline: 7px solid #ffca28; outline-offset: 4px; animation: grab-pulse .7s ease-in-out infinite alternate !important; }
@keyframes grab-pulse { from { outline-color: #ffca28; scale: 1; } to { outline-color: #ff9800; scale: 1.05; } }
`);

let held = null; // { el, places, drop(point) }

const placesOf = (p) => (typeof p === 'function' ? p() : p || []).filter(Boolean);

/** Put the lifted thing down where it was (nothing dropped). */
export function putDown() {
  if (!held) return;
  held.el.classList.remove('grab-lifted');
  for (const p of held.places) p.classList.remove('grab-place');
  held = null;
}

/** Is el the thing lifted now? */
export const isLifted = (el) => held?.el === el;

/** Lift el; drop(point) is called with the point of the next tap elsewhere. */
export function lift(el, { places, drop }) {
  putDown();
  held = { el, places: placesOf(places), drop };
  el.classList.add('grab-lifted');
  for (const p of held.places) p.classList.add('grab-place');
}

// The second tap: anywhere but another carriable thing (that one lifts
// itself) or the top bar drops the lifted thing there.
document.addEventListener('pointerdown', (ev) => {
  if (!held) return;
  const t = ev.target;
  if (held.el.contains(t)) return; // grab.js: a tap on it puts it down
  if (!held.el.isConnected || t.closest?.('.bar, [data-grab]')) { putDown(); return; }
  ev.preventDefault();
  ev.stopPropagation();
  const { drop } = held;
  putDown();
  drop({ x: ev.clientX, y: ev.clientY });
}, true);
