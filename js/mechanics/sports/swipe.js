// A flick zone for the ball games, built on makeDraggable (one finger rule for
// every game): a quick touch is a tap, a finger moved and lifted is a flick.
// onFlick({ dx, dy, x, y }) gets the flick's last ~150 ms (px) and where it started.
import { h } from '../../core/ui.js';
import { makeDraggable } from '../../core/grab.js';

/**
 * Add a transparent zone to `parent` covering the box {left, top, width, height} (in %).
 * Returns the zone element.
 */
export function flickZone(parent, box, { onFlick, onTap, enabled } = {}) {
  const zone = h('div', { style: { position: 'absolute', left: `${box.left}%`, top: `${box.top}%`, width: `${box.width}%`, height: `${box.height}%`, zIndex: 6 } });
  parent.append(zone);
  let trail = [];
  makeDraggable(zone, {
    mode: 'none',
    enabled,
    onPick: () => { trail = []; },
    onMove: (_, p) => { trail.push({ ...p, t: performance.now() }); },
    onTap: (_, p) => onTap?.(p),
    onDrop: (p) => {
      trail.push({ ...p, t: performance.now() });
      const last = trail[trail.length - 1];
      const start = trail[0];
      let from = trail.find((q) => q.t > last.t - 150) || start;
      if (from === last) from = start;
      trail = [];
      onFlick?.({ dx: last.x - from.x, dy: last.y - from.y, x: start.x, y: start.y });
      return true;
    },
  });
  return zone;
}

/** Is the point inside the element's box? */
export const hits = (el, p) => {
  const r = el.getBoundingClientRect();
  return p.x >= r.left && p.x <= r.right && p.y >= r.top && p.y <= r.bottom;
};
