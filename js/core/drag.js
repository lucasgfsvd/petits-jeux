// Drop-on-a-place helpers: hit tests, and draggable() — a thing that slides
// home unless dropped on its place. Pointer handling (tap vs. drag, tap to
// carry) is core/grab.js's, so every game moves things the same way.
import { makeDraggable } from './grab.js';

/** Is point {x, y} inside element el (with a generous margin for small fingers)? */
export function hits(point, el, pad = 24) {
  const r = el.getBoundingClientRect();
  return point.x >= r.left - pad && point.x <= r.right + pad
    && point.y >= r.top - pad && point.y <= r.bottom + pad;
}

/** The first target hit by the point, or null. */
export const hitTarget = (point, targets, pad) => targets.find((t) => hits(point, t, pad)) || null;

/**
 * Make el draggable. onDrop(point, el) returns true when the drop is accepted;
 * otherwise el slides back home. onStart(el) fires when it is picked up (or
 * lifted by a tap). places: where it can go (they pulse while it is lifted).
 * onTap: a tap does that instead of lifting it.
 */
export function draggable(el, { onDrop, onStart, onTap, places } = {}) {
  el.classList.add('draggable');
  return makeDraggable(el, {
    mode: 'float',
    enabled: () => !el.classList.contains('done') && el.isConnected,
    onTap: onTap && (() => onTap(el)),
    onPick: () => { el.classList.add('dragging'); onStart?.(el); },
    onDrop: async (pt) => {
      el.classList.remove('dragging');
      return onDrop?.(pt, el);
    },
    lift: !onTap,
    places,
  });
}
