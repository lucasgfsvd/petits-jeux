// What a prize looks like (in the gift and on a full album page): a kart
// drawn in CSS with its driver, the fox of the jump game wearing its new hat,
// or the dress-up character in the new outfit.
import { h } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { fox } from '../mechanics/jump/draw-actors.js';
import { figureSvg, defaultLook } from '../mechanics/dressup/figure.js';
import { applyOutfit } from '../mechanics/dressup/drawer.js';

useStyle('album-prize-look', `
.pz { position: relative; display: grid; place-items: center; width: var(--pz); height: var(--pz); }
.pz-kart { position: absolute; left: 6%; right: 6%; bottom: 20%; height: 32%; border-radius: 30% 40% 18% 18%;
  box-shadow: inset 0 -10px 0 rgba(0,0,0,.18), 0 6px 0 rgba(0,0,0,.12); }
.pz-kart::before { content: ''; position: absolute; left: 62%; right: -4%; top: 30%; height: 26%; border-radius: 8px; background: rgba(255,255,255,.55); }
.pz-wheel { position: absolute; bottom: 8%; width: 24%; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(#9e9e9e 0 28%, #212121 30%); }
.pz-driver { position: absolute; left: 22%; bottom: 40%; font-size: calc(var(--pz) * 0.36); line-height: 1; }
.pz canvas { width: 100%; height: 100%; }
.pz-fig { height: 100%; display: grid; place-items: center; }
.pz-fig svg { height: 100%; width: auto; }
`);

function kartLook(p) {
  return [
    h('span', { class: 'pz-driver' }, p.e),
    h('span', { class: 'pz-kart', style: { background: p.hex } }),
    h('span', { class: 'pz-wheel', style: { left: '10%' } }),
    h('span', { class: 'pz-wheel', style: { right: '10%' } }),
  ];
}

function foxLook(p, px) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const c = h('canvas', { width: Math.round(px * dpr), height: Math.round(px * dpr) });
  const g = c.getContext('2d');
  g.scale(dpr, dpr);
  const T = px * 0.66;
  fox(g, px * 0.55, px * 0.97, T, { on: true, state: 'play', walk: 0, face: 1, hat: p.hat }, 0);
  return c;
}

/** A picture of the prize, px square. */
export function prizeLook(p, px) {
  const el = h('div', { class: 'pz', style: { '--pz': `${px}px` } });
  if (p.kind === 'kart') el.append(...kartLook(p));
  else if (p.kind === 'hat') el.append(foxLook(p, px));
  else el.append(h('span', { class: 'pz-fig', html: figureSvg(applyOutfit(defaultLook(), p.outfit)) }));
  return el;
}
