// The picture on a drawer button: the garment itself, drawn by the same parts
// as the character (so the red tee-shirt in the drawer IS the red tee-shirt
// the character will wear), framed to its own size once it is on screen.
import { makeDefs } from './svg.js';
import { topBody, sleeve, bottomHips, bottomLeg, dressBody, shoe } from './parts-body.js';
import { hat, glasses } from './parts-head.js';
import { handItem, backItem } from './parts-extra.js';

const both = (f) => f('l') + f('r');

function garment(it, d) {
  const g = it.look;
  switch (it.slot) {
    case 'top': return both((s) => sleeve(g, d, s)) + topBody(g, d);
    case 'bottom': return both((s) => bottomLeg(g, d, s)) + bottomHips(g, d);
    case 'dress': return both((s) => sleeve(g, d, s)) + dressBody(g, d);
    case 'shoes': return both((s) => shoe(g, d, s));
    case 'hat': return hat(g, d);
    case 'glasses': return glasses(g);
    case 'hand': return handItem(g);
    case 'back': return backItem(g, d);
    default: return '';
  }
}

/** SVG markup of one item, without a frame yet (see fitThumbs). */
export function itemThumb(it) {
  const d = makeDefs();
  const body = garment(it, d);
  return `<svg class="dz-thumb figure" xmlns="http://www.w3.org/2000/svg">${d.html()}<g>${body}</g></svg>`;
}

/** Frame every thumbnail in `box` around its drawing (call once they are on screen). */
export function fitThumbs(box, tries = 30) {
  if (!box.isConnected) { if (tries > 0) requestAnimationFrame(() => fitThumbs(box, tries - 1)); return; }
  for (const svg of box.querySelectorAll('svg.dz-thumb')) {
    const g = svg.lastElementChild;
    let b;
    try { b = g.getBBox(); } catch { continue; }
    if (!b.width || !b.height) continue;
    const side = Math.max(b.width, b.height) + 8; // square, a little margin
    svg.setAttribute('viewBox', `${b.x + b.width / 2 - side / 2} ${b.y + b.height / 2 - side / 2} ${side} ${side}`);
  }
}
