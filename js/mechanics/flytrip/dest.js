// A destination on the map: a big picture bubble above the place (the
// button), its little tail pointing down at a pulsing ring on the spot, and
// in the big world the place's name written under the picture. Also the
// dotted route the plane follows.
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { label } from '../../core/i18n.js';
import { placePic } from './art.js';
import { pct } from './map.js';

useStyle('flytrip-dest', `
.ft-dest { position: absolute; translate: -50% -100%; width: clamp(124px, 19vmin, 160px); min-height: clamp(124px, 19vmin, 160px);
  padding: 8px 8px 6px; border-radius: 28px; border: 6px solid #fff; background: #fff; box-shadow: 0 8px 0 rgba(0,0,0,.15);
  display: flex; flex-direction: column; align-items: center; gap: 2px; z-index: 7; }
.ft-dest::after { content: ''; position: absolute; left: 50%; bottom: -22px; translate: -50% 0; border: 14px solid transparent; border-top: 12px solid #fff; }
.ft-dest .ft-pic { width: clamp(96px, 15vmin, 128px); height: clamp(96px, 15vmin, 128px); }
.ft-dest .lbl { font-size: 22px; font-weight: 800; color: #37474f; line-height: 1.1; white-space: nowrap; }
.ft-dest.pulse { animation: ft-call 1.6s ease-in-out infinite; }
@keyframes ft-call { 50% { scale: 1.07; } }
.ft-dest.chosen { border-color: #ffd54f; box-shadow: 0 0 0 6px #ffb300, 0 8px 0 rgba(0,0,0,.15); animation: none; }
.ft-dest.gone { transition: opacity .4s, scale .4s; opacity: 0; scale: .5; pointer-events: none; }
.ft-ring { position: absolute; translate: -50% -50%; width: 54px; height: 54px; border-radius: 50%; border: 6px solid #fff;
  box-shadow: 0 0 0 4px #ff7043; pointer-events: none; z-index: 4; animation: ft-ring 1.4s ease-out infinite; }
@keyframes ft-ring { from { scale: .6; opacity: 1; } to { scale: 1.4; opacity: .2; } }
.ft-route { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 3; }
.ft-route path { fill: none; stroke: #fff; stroke-width: 7; stroke-linecap: round; stroke-dasharray: 0.1 18; vector-effect: non-scaling-stroke;
  filter: drop-shadow(0 0 2px rgba(0,0,0,.35)); }
`);

/** A bubble above the place (clamped inside the map) → { el, ring, place }. */
export function makeDest(map, place, { withLabel = false, onTap } = {}) {
  const el = h('button', { class: 'ft-dest pulse', 'aria-label': place.id, 'data-place': place.id },
    placePic(place, 'clamp(64px, 10vmin, 86px)'), withLabel ? h('span', { class: 'lbl' }, label(place.label)) : null);
  // the bubble's tail at the place; kept inside the map near its edges
  el.style.left = `${Math.min(90, Math.max(10, place.x / 10))}%`;
  el.style.top = `max(calc(clamp(124px, 19vmin, 160px) + 16px), ${place.y / 6 - 3}%)`;
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); onTap?.(el); });
  const ring = h('span', { class: 'ft-ring' });
  Object.assign(ring.style, pct(place));
  map.append(ring, el);
  return { el, ring, place };
}

/** The dotted line along a route (map units). */
export function drawRoute(map, route) {
  const svg = h('div', { class: 'ft-route', html: `<svg viewBox="0 0 1000 600" preserveAspectRatio="none" width="100%" height="100%"><path d="${route.path}"/></svg>` });
  map.append(svg);
  svg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
  return svg;
}
