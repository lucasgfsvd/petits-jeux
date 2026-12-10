// What a car town mission shows besides its marker: the thief running along
// the roads, the firemen's water spray.
import { h } from '../../core/ui.js';
import { THIEF_ROUTE } from '../../data/town-missions.js';

const THIEF_SPEED = 3; // % of the town per second

export const center = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };

/** Move the marker round THIEF_ROUTE while running() stays true. */
export function runThief(marker, running) {
  let i = 0;
  let [x, y] = THIEF_ROUTE[0];
  const tick = setInterval(() => {
    if (!running()) { clearInterval(tick); return; }
    const [tx, ty] = THIEF_ROUTE[(i + 1) % THIEF_ROUTE.length];
    const d = Math.hypot(tx - x, ty - y);
    const stepLen = THIEF_SPEED / 20;
    if (d <= stepLen) { i = (i + 1) % THIEF_ROUTE.length; x = tx; y = ty; } else { x += ((tx - x) / d) * stepLen; y += ((ty - y) / d) * stepLen; }
    marker.style.left = `${x}%`;
    marker.style.top = `${y}%`;
    marker.style.transform = `translate(-50%, -50%) scaleX(${tx > x ? -1 : 1})`;
  }, 50);
}

/** Water drops bursting out over the marker (into town.layer). */
export function spray(town, marker) {
  const p = center(marker);
  const r = town.el.getBoundingClientRect();
  for (let i = 0; i < 10; i++) {
    const s = h('span', { class: 't-spray', style: { left: `${p.x - r.left}px`, top: `${p.y - r.top}px` } }, '💦');
    town.layer.append(s);
    s.animate([{ transform: 'translate(-50%, -50%) scale(.3)', opacity: 1 },
      { transform: `translate(${-50 + (Math.random() * 160 - 80)}%, ${-50 + (Math.random() * 160 - 80)}%) scale(1.3)`, opacity: 0 }],
    { duration: 900, delay: i * 90 }).onfinish = () => s.remove();
  }
}
