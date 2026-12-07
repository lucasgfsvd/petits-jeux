// The body's clothes: tops, bottoms, dresses, sleeves, legs and shoes.
// Coordinates are in the 200×400 character box (see figure.js). Legs and arms
// are drawn per side so they can move in the ballet.

const LEG = { l: 74, r: 102 }; // left x of each leg (24 wide)
const ARM = { l: 48, r: 126 }; // left x of each sleeve (26 wide)

export function topBody(look, d) {
  const h = look.crop ? 56 : look.long ? 118 : 88;
  let s = `<rect x="62" y="136" width="76" height="${h}" rx="20" fill="${d.fill(look)}" class="${look.deco === 'sequin' ? 'glitter' : ''}"/>`;
  if (look.jacket) {
    s += `<path d="M100 140 L100 ${136 + h}" stroke="${d.shade(look.color, 0.7)}" stroke-width="3"/>`;
    s += `<path d="M84 136 L100 170 L116 136" fill="${d.shade(look.color, 0.8)}"/>`;
  }
  return s + d.deco(look, 100, 176);
}

export function sleeve(look, d, side) {
  if (!look.sleeves || look.sleeves === 'none') return '';
  const h = look.sleeves === 'long' ? 90 : 40;
  return `<rect x="${ARM[side]}" y="136" width="26" height="${h}" rx="12" fill="${d.fill(look)}" class="${look.deco === 'sequin' ? 'glitter' : ''}"/>`;
}

export function bottomHips(look, d) {
  const f = d.fill(look);
  switch (look.kind) {
    case 'skirt':
    case 'pleated': {
      let s = `<path d="M64 204 L136 204 L154 282 Q100 294 46 282 Z" fill="${f}"/>`;
      if (look.kind === 'pleated') s += [70, 86, 100, 114, 130].map((x) => `<path d="M${x + (x - 100) * 0.1} 206 L${x + (x - 100) * 0.55} 286" stroke="${d.shade(look.color, 1.6)}" stroke-width="2" opacity=".6"/>`).join('');
      return s;
    }
    case 'tutu':
      return `<rect x="64" y="204" width="72" height="28" rx="10" fill="${d.shade(look.color, 0.9)}"/>`
        + [0, 1, 2].map((i) => `<ellipse cx="100" cy="${236 + i * 6}" rx="${66 - i * 4}" ry="${18 - i * 2}" fill="${look.color}" opacity=".85" stroke="#fff" stroke-width="1.5"/>`).join('');
    default:
      return `<rect x="64" y="204" width="72" height="38" rx="12" fill="${f}"/>` + d.deco(look, 100, 222);
  }
}

export function bottomLeg(look, d, side) {
  if (look.kind !== 'trousers' && look.kind !== 'shorts') return '';
  const h = look.kind === 'shorts' ? 42 : 112;
  return `<rect x="${LEG[side] - 2}" y="228" width="28" height="${h}" rx="11" fill="${d.fill(look)}"/>`;
}

export function dressBody(look, d) {
  const hem = look.long ? 336 : 292;
  const f = d.fill(look);
  const glit = look.deco === 'sequin' ? 'glitter' : '';
  let s = `<path d="M62 196 L138 196 L${look.long ? 168 : 156} ${hem} Q100 ${hem + 12} ${look.long ? 32 : 44} ${hem} Z" fill="${look.color2 || f}" class="${glit}"/>`;
  if (look.color2) s += `<path d="M66 196 L134 196 L${look.long ? 158 : 150} ${hem - 4} Q100 ${hem + 4} ${look.long ? 42 : 50} ${hem - 4} Z" fill="${f}" opacity=".9"/>`;
  s += `<rect x="62" y="136" width="76" height="76" rx="20" fill="${f}" class="${glit}"/>`;
  return s + d.deco(look, 100, 200);
}

export function shoe(look, d, side) {
  const x = LEG[side];
  const f = d.fill(look);
  const glit = look.deco === 'sequin' ? 'glitter' : '';
  switch (look.kind) {
    case 'boot':
      return `<rect x="${x - 3}" y="296" width="30" height="58" rx="9" fill="${f}" class="${glit}"/><rect x="${x - 6}" y="342" width="38" height="16" rx="8" fill="${f}"/>`;
    case 'slipper':
      return `<ellipse cx="${x + 12}" cy="350" rx="19" ry="10" fill="${f}" class="${glit}"/>`
        + `<path d="M${x + 2} 344 L${x + 22} 318 M${x + 22} 344 L${x + 2} 318" stroke="${f}" stroke-width="3"/>`;
    default:
      return `<path d="M${x - 6} 352 Q${x - 6} 334 ${x + 12} 334 Q${x + 34} 336 ${x + 34} 352 Z" fill="${f}"/>`
        + `<rect x="${x - 7}" y="350" width="42" height="7" rx="3.5" fill="#eceff1"/>`
        + `<path d="M${x + 4} 340 l14 0" stroke="${d.shade(look.color, 0.7)}" stroke-width="2"/>`;
  }
}

/** Bare legs, arms and the plain vest and shorts under everything. */
export function legSkin(skin, side) {
  const x = LEG[side];
  return `<rect x="${x}" y="226" width="24" height="122" rx="12" fill="${skin}"/>`
    + `<ellipse cx="${x + 12}" cy="350" rx="15" ry="8" fill="${skin}"/>`;
}

export function armSkin(skin, side) {
  const x = ARM[side] + 2;
  return `<rect x="${x}" y="138" width="22" height="94" rx="11" fill="${skin}"/><circle cx="${x + 11}" cy="236" r="12" fill="${skin}"/>`;
}

export function underwear(skin) {
  return `<rect x="91" y="124" width="18" height="20" fill="${skin}"/>`
    + `<rect x="64" y="136" width="72" height="104" rx="20" fill="${skin}"/>`
    + `<rect x="66" y="140" width="68" height="70" rx="18" fill="#fff"/>`
    + `<rect x="66" y="206" width="68" height="36" rx="12" fill="#e3f2fd"/>`;
}
