// Pictures of the dinosaurs: emoji for the T-rex and diplodocus, simple
// cartoon SVGs for those with no emoji (triceratops, stegosaurus, pterodactyl).
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';

useStyle('dino-pic', `
.dino-pic.svg { width: 100%; display: block; } .dino-pic.svg svg { width: 100%; height: auto; display: block; }
.dino-pic.emo { font-size: min(30vw, 34vh); line-height: 1; }
`);

const S = 'stroke="#33261d" stroke-width="4" stroke-linejoin="round"';

const SVGS = {
  trike: (c) => `<svg viewBox="0 0 220 150">
<polygon points="20,82 52,70 52,96" fill="${c}" ${S}/>
<rect x="62" y="96" width="18" height="40" rx="6" fill="${c}" ${S}/><rect x="118" y="96" width="18" height="40" rx="6" fill="${c}" ${S}/>
<ellipse cx="100" cy="84" rx="58" ry="32" fill="${c}" ${S}/>
<circle cx="158" cy="64" r="32" fill="#ffcc80" ${S}/>
<ellipse cx="176" cy="84" rx="26" ry="18" fill="${c}" ${S}/>
<polygon points="168,62 174,30 182,60" fill="#fff8e1" ${S}/><polygon points="186,66 196,40 196,70" fill="#fff8e1" ${S}/>
<polygon points="196,86 214,80 198,96" fill="#fff8e1" ${S}/><circle cx="178" cy="78" r="4" fill="#33261d"/></svg>`,
  stego: (c) => `<svg viewBox="0 0 220 150">
<polygon points="68,46 80,20 94,46" fill="#ff8a65" ${S}/><polygon points="92,40 106,12 120,40" fill="#ff8a65" ${S}/>
<polygon points="118,44 130,20 142,48" fill="#ff8a65" ${S}/><polygon points="44,62 52,40 64,58" fill="#ff8a65" ${S}/>
<polygon points="10,96 50,80 54,104" fill="${c}" ${S}/><polygon points="8,96 2,84 16,90" fill="#fff8e1" ${S}/>
<rect x="66" y="100" width="18" height="36" rx="6" fill="${c}" ${S}/><rect x="126" y="100" width="18" height="36" rx="6" fill="${c}" ${S}/>
<ellipse cx="104" cy="84" rx="62" ry="36" fill="${c}" ${S}/>
<ellipse cx="182" cy="104" rx="22" ry="14" fill="${c}" ${S}/><circle cx="188" cy="100" r="3.5" fill="#33261d"/></svg>`,
  ptero: (c) => `<svg viewBox="0 0 220 150">
<polygon points="110,70 10,40 60,96" fill="${c}" ${S}/><polygon points="110,70 210,40 160,96" fill="${c}" ${S}/>
<ellipse cx="110" cy="80" rx="18" ry="26" fill="${c}" ${S}/>
<ellipse cx="112" cy="46" rx="16" ry="14" fill="${c}" ${S}/>
<polygon points="104,38 84,20 112,34" fill="#ff8a65" ${S}/><polygon points="122,46 160,52 122,54" fill="#ffcc80" ${S}/>
<circle cx="116" cy="42" r="3.5" fill="#33261d"/></svg>`,
};

const COLOURS = ['#81c784', '#4fc3f7', '#ffb74d', '#ba68c8', '#e57373', '#aed581'];

/** The dinosaur's picture as an element (a fresh colour each time). */
export function dinoPicture(dino) {
  if (dino.svg) {
    const c = COLOURS[Math.floor(Math.random() * COLOURS.length)];
    return h('span', { class: 'dino-pic svg', html: SVGS[dino.svg](c) });
  }
  return h('span', { class: 'dino-pic emo' }, dino.e);
}
