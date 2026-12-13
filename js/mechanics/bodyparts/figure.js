// The child of "Mon corps", drawn here in plain SVG (200 × 420 units, the
// spots of js/data/body-parts.js): a smiling child in a swimsuit, barefoot,
// in one of the LOOKS. Each piece is a group (head, torso, armL/R, legL/R) so
// the build way can draw a piece alone; each part carries class p-<part id>
// so a touched part can move (bodyparts.js CSS).
const INK = '#5d4037';

function head(L) {
  const back = L.style === 'long' ? `<path class="p-hair" d="M54 70 Q50 140 70 150 L130 150 Q150 140 146 70 Z" fill="${L.hair}"/>` : '';
  const puffs = L.style === 'puffs' ? `<circle class="p-hair" cx="56" cy="40" r="18" fill="${L.hair}"/><circle class="p-hair" cx="144" cy="40" r="18" fill="${L.hair}"/>` : '';
  return `<g data-piece="head">${back}${puffs}
  <circle class="p-ears" cx="56" cy="80" r="10" fill="${L.skin}" stroke="${INK}" stroke-width="1.5"/>
  <circle class="p-ears" cx="144" cy="80" r="10" fill="${L.skin}" stroke="${INK}" stroke-width="1.5"/>
  <circle class="p-head" cx="100" cy="75" r="42" fill="${L.skin}" stroke="${INK}" stroke-width="2"/>
  <path class="p-hair" d="M58 70 Q56 28 100 26 Q144 28 142 70 Q130 46 100 46 Q76 44 58 70 Z" fill="${L.hair}"/>
  <path class="p-eyebrows" d="M76 60 Q84 54 92 60 M108 60 Q116 54 124 60" stroke="${L.hair}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <g class="p-eyes"><circle cx="84" cy="72" r="6.5" fill="#fff" stroke="${INK}" stroke-width="1"/><circle cx="84" cy="73" r="3.6" fill="#3e2723"/>
  <circle cx="116" cy="72" r="6.5" fill="#fff" stroke="${INK}" stroke-width="1"/><circle cx="116" cy="73" r="3.6" fill="#3e2723"/></g>
  <circle class="p-cheeks" cx="74" cy="95" r="7" fill="#f48fb1" opacity=".55"/><circle class="p-cheeks" cx="126" cy="95" r="7" fill="#f48fb1" opacity=".55"/>
  <path class="p-nose" d="M100 80 Q95 90 100 92 Q104 92 103 89" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path class="p-mouth" d="M88 100 Q100 112 112 100 Q100 106 88 100 Z" fill="#c62828" stroke="${INK}" stroke-width="1.5"/>
  <path class="p-chin" d="M94 116 Q100 119 106 116" stroke="${INK}" stroke-width="1.2" fill="none" opacity=".5"/>
</g>`;
}

function torso(L) {
  return `<g data-piece="torso">
  <rect class="p-neck" x="90" y="110" width="20" height="42" fill="${L.skin}" stroke="${INK}" stroke-width="1.5"/>
  <path class="p-shoulders p-belly" d="M64 166 Q64 148 84 148 L116 148 Q136 148 136 166 L136 252 L64 252 Z" fill="${L.skin}" stroke="${INK}" stroke-width="2"/>
  <circle class="p-navel" cx="100" cy="224" r="3" fill="${INK}" opacity=".7"/>
  <path d="M62 244 L138 244 L140 288 L104 288 L100 270 L96 288 L60 288 Z" fill="${L.suit}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
</g>`;
}

const flipX = (s) => `<g transform="translate(200 0) scale(-1 1)">${s}</g>`;

/** The child's right arm as drawn on the screen's right; the left is its mirror. */
function arm(L, side) {
  const a = `<g class="p-arms">
  <path d="M132 160 Q150 186 154 216 Q158 242 162 262" stroke="${INK}" stroke-width="22" fill="none" stroke-linecap="round"/>
  <path d="M132 160 Q150 186 154 216 Q158 242 162 262" stroke="${L.skin}" stroke-width="18" fill="none" stroke-linecap="round"/>
  <circle class="p-elbows" cx="154" cy="216" r="2.2" fill="${INK}" opacity=".45"/></g>
  <g class="p-hands"><circle cx="164" cy="274" r="13" fill="${L.skin}" stroke="${INK}" stroke-width="2"/>
  <path class="p-fingers" d="M156 284 L154 296 M162 286 L161 299 M167 286 L168 299 M172 283 L175 294" stroke="${L.skin}" stroke-width="5" stroke-linecap="round"/>
  <path d="M156 284 L154 296 M162 286 L161 299 M167 286 L168 299 M172 283 L175 294" stroke="${INK}" stroke-width="1" stroke-linecap="round" opacity=".5"/></g>`;
  return `<g data-piece="arm${side}" class="arm${side}">${side === 'R' ? a : flipX(a)}</g>`;
}

function leg(L, side) {
  const g = `<rect x="104" y="280" width="24" height="90" rx="10" fill="${L.skin}" stroke="${INK}" stroke-width="2"/>
  <path class="p-knees" d="M108 322 Q116 328 124 322" stroke="${INK}" stroke-width="1.5" fill="none" opacity=".6"/>
  <ellipse class="p-feet" cx="120" cy="378" rx="20" ry="10" fill="${L.skin}" stroke="${INK}" stroke-width="2"/>
  <g class="p-toes">${[106, 112, 118, 124, 130].map((x) => `<circle cx="${x}" cy="386" r="3.4" fill="${L.skin}" stroke="${INK}" stroke-width="1"/>`).join('')}</g>`;
  return `<g data-piece="leg${side}" class="leg${side}">${side === 'R' ? g : flipX(g)}</g>`;
}

/**
 * The SVG markup. only: the piece groups to draw (all by default);
 * box: the viewBox [x, y, w, h]; rings: spots to circle (the picture of what is asked).
 */
export function figureSvg(L, { only = null, box = [0, 0, 200, 420], rings = [], cls = '' } = {}) {
  const groups = { legL: leg(L, 'L'), legR: leg(L, 'R'), torso: torso(L), armL: arm(L, 'L'), armR: arm(L, 'R'), head: head(L) };
  const body = Object.entries(groups).filter(([k]) => !only || only.includes(k)).map(([, s]) => s).join('');
  const ring = rings.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${Math.max(r + 6, 16)}" fill="none" stroke="#ff1744" stroke-width="6"/>`).join('');
  return `<svg class="bp-svg ${cls}" viewBox="${box.join(' ')}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${body}${ring}</svg>`;
}
