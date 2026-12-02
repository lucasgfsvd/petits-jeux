// Finger dragging with pointer events (works with touch on iPad).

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
 * otherwise el slides back home. onStart(el) fires when the finger lands.
 */
export function draggable(el, { onDrop, onStart } = {}) {
  let start = null;
  el.classList.add('draggable');

  el.addEventListener('pointerdown', (e) => {
    if (el.classList.contains('done')) return;
    e.preventDefault();
    el.setPointerCapture?.(e.pointerId);
    start = { x: e.clientX, y: e.clientY, id: e.pointerId };
    el.classList.add('dragging');
    onStart?.(el);
  });

  el.addEventListener('pointermove', (e) => {
    if (!start || e.pointerId !== start.id) return;
    el.style.transform = `translate(${e.clientX - start.x}px, ${e.clientY - start.y}px) scale(1.12)`;
  });

  const end = async (e) => {
    if (!start || e.pointerId !== start.id) return;
    start = null;
    el.classList.remove('dragging');
    const ok = await onDrop?.({ x: e.clientX, y: e.clientY }, el);
    if (!ok) {
      el.animate([{ transform: el.style.transform }, { transform: 'translate(0,0)' }],
        { duration: 250, easing: 'ease-out' });
      el.style.transform = '';
    }
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
}

/** Move el visually so its centre lands on target's centre (after an accepted drop). */
export function snapInto(el, target) {
  const a = el.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const cur = new DOMMatrix(getComputedStyle(el).transform);
  const dx = cur.m41 + (b.left + b.width / 2) - (a.left + a.width / 2);
  const dy = cur.m42 + (b.top + b.height / 2) - (a.top + a.height / 2);
  el.style.transition = 'transform .2s ease-out';
  el.style.transform = `translate(${dx}px, ${dy}px)`;
}
