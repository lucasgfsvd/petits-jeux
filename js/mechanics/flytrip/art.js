// Drawings of the flying trip, plain SVG: the plane (nose to the right, the
// fox pilot under the cockpit dome, passengers waving from the windows) and
// the place pictures that are drawings rather than an emoji — an iron
// lattice tower, a red tower in front of a snowy volcano, a statue holding up
// a torch, pyramids under the sun (generic shapes, no logos).
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { foxArt } from '../../fox/art.js';

useStyle('flytrip-art', `
.ft-pic { width: 100%; height: 100%; border-radius: 50%; display: grid; place-items: center; overflow: hidden; line-height: 1; }
.ft-pic svg { width: 86%; height: 86%; display: block; }
.ft-pic .emo { font-size: var(--emo, 70px); }
.ft-pax { animation: ft-pax 1.4s ease-in-out infinite; transform-box: fill-box; transform-origin: 50% 100%; }
.ft-pax:nth-of-type(2n) { animation-delay: .5s; }
@keyframes ft-pax { 0%, 60%, 100% { transform: translateY(0); } 20% { transform: translateY(-3px) rotate(-8deg); } 40% { transform: translateY(-2px) rotate(8deg); } }
.ft-hand { animation: ft-hand .7s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: 50% 100%; }
@keyframes ft-hand { from { transform: rotate(-25deg); } to { transform: rotate(25deg); } }
.ft-plane-art .fox-wave { transform-box: fill-box; transform-origin: 0% 100%; animation: ft-hand .9s ease-in-out infinite alternate; }
`);

// The fox's head and waving paw, cut out of the fox drawing (fox/art.js).
const pilot = () => foxArt().replace('<svg viewBox="0 0 100 104"', '<svg x="146" y="8" width="46" height="44" viewBox="24 2 70 62"');

const PAX = ['🐰', '🐻', '🐸', '🐷'];
const windowAt = (x, i) => `<circle cx="${x}" cy="60" r="10.5" fill="#e1f5fe" stroke="#90a4ae" stroke-width="2"/>
  <text class="ft-pax" x="${x}" y="66" font-size="15" text-anchor="middle">${PAX[i]}</text>
  ${i % 2 ? '' : `<text class="ft-hand" x="${x + 11}" y="52" font-size="10" text-anchor="middle">✋</text>`}`;

/** The plane, 200 × 120, nose to the right. */
export const planeArt = () => `<svg class="ft-plane-art" viewBox="0 0 200 120" aria-hidden="true">
  <path d="M18 60 L6 16 L30 16 L56 52 Z" fill="#e53935" stroke="#b71c1c" stroke-width="2" stroke-linejoin="round"/>
  <path d="M60 78 L28 104 L42 104 L86 80 Z" fill="#c62828"/>
  <path d="M16 62 Q16 46 42 46 L158 46 Q194 48 197 66 Q193 84 158 86 L42 86 Q16 84 16 62 Z" fill="#fff" stroke="#90a4ae" stroke-width="2.5"/>
  <path d="M22 76 Q100 84 192 72" stroke="#e53935" stroke-width="5" fill="none" stroke-linecap="round"/>
  ${pilot()}
  <path d="M146 50 Q148 12 172 14 Q194 22 194 58 Z" fill="#b3e5fc" opacity=".55" stroke="#90a4ae" stroke-width="2"/>
  ${[52, 78, 104, 130].map(windowAt).join('')}
  <path d="M84 70 L112 114 L128 114 L114 70 Z" fill="#e53935" stroke="#b71c1c" stroke-width="2" stroke-linejoin="round"/>
  <ellipse cx="196" cy="66" rx="3" ry="9" fill="#ffca28"/>
</svg>`;

// An iron lattice tower on a summer sky.
const TOWER = `<svg viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="74" cy="22" r="10" fill="#ffd54f"/>
  <path d="M18 96 Q34 70 43 42 L47 14 L50 3 L53 14 L57 42 Q66 70 82 96 L70 96 Q60 78 50 76 Q40 78 30 96 Z" fill="#8d6e63" stroke="#5d4037" stroke-width="2" stroke-linejoin="round"/>
  <path d="M40 46 L60 46 M44 30 L56 30 M28 70 Q50 64 72 70" stroke="#5d4037" stroke-width="3" fill="none"/>
  <path d="M36 66 L46 48 M64 66 L54 48 M33 76 L50 66 L67 76" stroke="#a1887f" stroke-width="1.6" fill="none"/>
  <rect x="10" y="94" width="80" height="5" rx="2" fill="#9ccc65"/>
</svg>`;

// A red and white tower in front of a snow-capped volcano.
const FUJI = `<svg viewBox="0 0 100 100" aria-hidden="true">
  <path d="M2 92 L34 36 Q40 30 46 36 L80 92 Z" fill="#5c6bc0"/>
  <path d="M27 48 L34 36 Q40 30 46 36 L53 48 L47 45 L41 50 L35 45 Z" fill="#fff"/>
  <circle cx="22" cy="22" r="9" fill="#ef5350"/>
  <path d="M62 96 L69 50 L72 16 L74 4 L76 16 L79 50 L86 96 Z" fill="#e53935" stroke="#b71c1c" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M66 74 L82 74 M68 56 L80 56 M70 40 L78 40" stroke="#fff" stroke-width="4"/>
  <rect x="58" y="94" width="32" height="5" rx="2" fill="#78909c"/>
</svg>`;

// A robed statue on a pedestal, holding a torch up high.
const STATUE = `<svg viewBox="0 0 100 100" aria-hidden="true">
  <path d="M62 10 Q66 2 70 10 Q66 14 62 10 Z" fill="#ffb300"/>
  <rect x="63" y="12" width="6" height="10" rx="2" fill="#4db6ac"/>
  <path d="M62 22 L66 22 L58 44 L52 42 Z" fill="#4db6ac"/>
  <path d="M40 30 L44 22 L46 29 L50 20 L52 29 L56 22 L58 31 Z" fill="#4db6ac"/>
  <circle cx="49" cy="36" r="7" fill="#4db6ac"/>
  <path d="M38 76 L42 44 Q49 40 56 44 L60 76 Z" fill="#26a69a"/>
  <rect x="32" y="50" width="8" height="12" rx="2" fill="#80cbc4"/>
  <path d="M30 76 L68 76 L72 96 L26 96 Z" fill="#a1887f"/>
</svg>`;

// Three pyramids in the sand under a hot sun.
const PYRAMIDS = `<svg viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="78" cy="22" r="11" fill="#ffb300"/>
  <path d="M2 86 L34 34 L66 86 Z" fill="#ffca28"/><path d="M34 34 L66 86 L44 86 Z" fill="#f9a825"/>
  <path d="M46 86 L70 48 L94 86 Z" fill="#ffd54f"/><path d="M70 48 L94 86 L78 86 Z" fill="#fbc02d"/>
  <path d="M30 90 L42 72 L54 90 Z" fill="#ffe082"/>
  <rect x="0" y="86" width="100" height="14" fill="#ffe0b2"/>
</svg>`;

const ART = { tower: TOWER, fuji: FUJI, statue: STATUE, pyramids: PYRAMIDS };

/** A place's picture: a round, coloured badge with its drawing or emoji. */
export function placePic(place, emoSize) {
  const inner = place.pic.art ? ART[place.pic.art] : `<span class="emo">${place.pic.emoji}</span>`;
  const el = h('span', { class: 'ft-pic', html: inner, style: { background: place.bg } });
  if (emoSize) el.style.setProperty('--emo', emoSize);
  return el;
}
