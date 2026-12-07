// The dress-up character as one SVG (200×400), drawn back to front:
// back item, hair behind, legs, body + clothes, arms (sleeves, held item), head.
// Arms and legs are groups (.arm-l/.arm-r/.leg-l/.leg-r) so dances can move them;
// they pivot at the shoulder / hip (transform-origin in the SVG's own units).
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { byId } from '../../data/dressup.js';
import { makeDefs } from './svg.js';
import { topBody, sleeve, bottomHips, bottomLeg, dressBody, shoe, legSkin, armSkin, underwear } from './parts-body.js';
import { face, hairBack, hairFront, hat, glasses } from './parts-head.js';
import { handItem, backItem } from './parts-extra.js';

useStyle('dressup-figure', `
.figure { display: block; height: 100%; width: auto; overflow: visible; }
.figure .limb { transform-box: view-box; transition: transform .35s ease-in-out; }
.figure .arm-l { transform-origin: 61px 146px; } .figure .arm-r { transform-origin: 139px 146px; }
.figure .leg-l { transform-origin: 86px 232px; } .figure .leg-r { transform-origin: 114px 232px; }
.figure .glitter { animation: dz-glitter 1.2s ease-in-out infinite alternate; }
.figure .glow { filter: drop-shadow(0 0 6px #fff) drop-shadow(0 0 10px currentColor); animation: dz-glow .8s ease-in-out infinite alternate; }
@keyframes dz-glitter { from { filter: brightness(1); } to { filter: brightness(1.35) saturate(1.2); } }
@keyframes dz-glow { from { opacity: .75; } to { opacity: 1; } }
`);

/** The default look: a tee-shirt, shorts and sneakers. */
export const defaultLook = () => ({
  skin: '#f1c27d',
  hair: { color: '#6d4c41', style: 'short' },
  wear: { top: 'tee-red', bottom: 'shorts', shoes: 'sneakers-white' },
});

export function figureSvg(look) {
  const d = makeDefs();
  const w = Object.fromEntries(Object.entries(look.wear).filter(([, id]) => byId.has(id)).map(([slot, id]) => [slot, byId.get(id).look]));
  const upper = w.dress || w.top;
  const skin = look.skin;

  const leg = (side) => `<g class="limb leg-${side}">${legSkin(skin, side)}${w.bottom ? bottomLeg(w.bottom, d, side) : ''}${w.shoes ? shoe(w.shoes, d, side) : ''}</g>`;
  const arm = (side) => `<g class="limb arm-${side}">${armSkin(skin, side)}${upper ? sleeve(upper, d, side) : ''}${side === 'r' && w.hand ? handItem(w.hand) : ''}</g>`;

  const body = [
    w.back ? backItem(w.back, d) : '',
    hairBack(look.hair.style, look.hair.color),
    leg('l'), leg('r'),
    underwear(skin),
    w.dress ? dressBody(w.dress, d) : '',
    !w.dress && w.bottom ? bottomHips(w.bottom, d) : '',
    !w.dress && w.top ? topBody(w.top, d) : '',
    arm('l'), arm('r'),
    `<g class="head">${face(skin)}${hairFront(look.hair.style, look.hair.color)}${w.glasses ? glasses(w.glasses) : ''}${w.hat ? hat(w.hat, d) : ''}</g>`,
  ].join('');
  return `<svg class="figure" viewBox="-10 -10 220 380" xmlns="http://www.w3.org/2000/svg">${d.html()}${body}</svg>`;
}

/** A DOM element showing the character; .update(look) redraws it. */
export function makeFigure(look) {
  const el = h('div', { class: 'figure-wrap' });
  el.update = (l) => { el.innerHTML = figureSvg(l); };
  el.update(look);
  return el;
}
