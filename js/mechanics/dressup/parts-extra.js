// Things held in the right hand (hand centre at 139, 236) and worn on the back.
import { star } from './svg.js';

export function handItem(look) {
  const c = look.color;
  switch (look.kind) {
    case 'mic':
      return '<rect x="134" y="226" width="10" height="34" rx="4" fill="#424242" transform="rotate(-20 139 236)"/>'
        + `<circle cx="146" cy="220" r="11" fill="${c}"/><path d="M138 216 l16 0 M138 222 l16 0" stroke="#757575" stroke-width="2"/>`;
    case 'lightstick':
      return '<rect x="135" y="214" width="8" height="44" rx="4" fill="#eceff1" transform="rotate(-15 139 236)"/>'
        + `<g class="glow">${star(146, 206, 15, c)}<circle cx="146" cy="206" r="6" fill="#fff"/></g>`;
    case 'wand':
      return '<rect x="136" y="206" width="6" height="46" rx="3" fill="#8d6e63" transform="rotate(-15 139 236)"/>'
        + `<g class="glow">${star(146, 202, 14, c)}</g>`;
    case 'ball':
      return '<circle cx="146" cy="254" r="17" fill="#fafafa" stroke="#424242" stroke-width="2"/>'
        + '<polygon points="146,247 152,251 150,258 142,258 140,251" fill="#212121"/>';
    case 'umbrella':
      return '<rect x="137" y="128" width="4" height="112" fill="#5d4037"/>'
        + `<path d="M96 132 Q139 84 182 132 Q171 124 160 132 Q149 124 139 132 Q129 124 118 132 Q107 124 96 132Z" fill="${c}"/>`;
    case 'flower':
      return '<path d="M139 236 L146 196" stroke="#43a047" stroke-width="4"/>'
        + [0, 72, 144, 216, 288].map((a) => {
          const r = (a * Math.PI) / 180;
          return `<circle cx="${(146 + Math.cos(r) * 8).toFixed(1)}" cy="${(192 + Math.sin(r) * 8).toFixed(1)}" r="6.5" fill="${c}"/>`;
        }).join('') + '<circle cx="146" cy="192" r="5" fill="#ffd54f"/>';
    default: return '';
  }
}

export function backItem(look, d) {
  const c = look.color;
  if (look.kind === 'wings') {
    return `<g opacity=".8"><ellipse cx="46" cy="176" rx="40" ry="52" fill="${c}" transform="rotate(-25 46 176)"/>`
      + `<ellipse cx="154" cy="176" rx="40" ry="52" fill="${c}" transform="rotate(25 154 176)"/>`
      + `<ellipse cx="58" cy="238" rx="24" ry="34" fill="${d.shade(c, 0.9)}" transform="rotate(20 58 238)"/>`
      + `<ellipse cx="142" cy="238" rx="24" ry="34" fill="${d.shade(c, 0.9)}" transform="rotate(-20 142 238)"/></g>`;
  }
  return `<path d="M64 138 L136 138 L172 330 Q100 344 28 330 Z" fill="${c}"/><path d="M76 142 L124 142 L150 322 Q100 332 50 322 Z" fill="${d.shade(c, 0.8)}"/>`;
}
