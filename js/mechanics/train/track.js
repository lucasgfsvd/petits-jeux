// One square of track drawn in code (SVG, 100 × 100): wooden sleepers under
// two steel rails, straight or curved, for a shape from route.js ('EW', 'ES'…).
import { h } from '../../core/ui.js';
import { isCurve } from './route.js';

const SLEEPERS = 'stroke="#8d6e63" stroke-width="44" stroke-dasharray="9 8" stroke-dashoffset="-4" fill="none"';
const RAIL = 'stroke="#546e7a" stroke-width="7" fill="none" stroke-linecap="butt"';

function straight(upright) {
  const line = (o, attrs) => (upright ? `<line x1="${o}" y1="0" x2="${o}" y2="100" ${attrs}/>` : `<line x1="0" y1="${o}" x2="100" y2="${o}" ${attrs}/>`);
  return line(50, SLEEPERS) + line(33, RAIL) + line(67, RAIL);
}

function curve(shape) {
  const cx = shape.includes('E') ? 100 : 0;
  const cy = shape.includes('S') ? 100 : 0;
  const dx = cx === 0 ? 1 : -1;
  const dy = cy === 0 ? 1 : -1;
  const sweep = -dx * dy > 0 ? 1 : 0;
  const arc = (r, attrs) => `<path d="M ${cx} ${cy + dy * r} A ${r} ${r} 0 0 ${sweep} ${cx + dx * r} ${cy}" ${attrs}/>`;
  return arc(50, SLEEPERS) + arc(33, RAIL) + arc(67, RAIL);
}

/** An element holding the drawing of one track square. */
export function trackSvg(shape, cls = 'tn-svg') {
  const body = isCurve(shape) ? curve(shape) : straight(shape === 'NS');
  return h('div', { class: cls, html: `<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">${body}</svg>` });
}
