// The head: face, hair (behind and in front), hats and glasses.
// Head circle: centre (100, 84), radius 52, in the 200×400 character box.
import { star } from './svg.js';

export function face(skin) {
  return `<circle cx="100" cy="84" r="52" fill="${skin}"/>`
    + `<circle cx="48" cy="90" r="9" fill="${skin}"/><circle cx="152" cy="90" r="9" fill="${skin}"/>`
    + '<ellipse cx="81" cy="90" rx="7" ry="9" fill="#3e2723"/><ellipse cx="119" cy="90" rx="7" ry="9" fill="#3e2723"/>'
    + '<circle cx="83.5" cy="86.5" r="2.6" fill="#fff"/><circle cx="121.5" cy="86.5" r="2.6" fill="#fff"/>'
    + '<circle cx="70" cy="106" r="8" fill="#f48fb1" opacity=".45"/><circle cx="130" cy="106" r="8" fill="#f48fb1" opacity=".45"/>'
    + '<path d="M88 108 Q100 120 112 108" stroke="#6d2e2e" stroke-width="4" fill="none" stroke-linecap="round"/>';
}

export function hairBack(style, color) {
  switch (style) {
    case 'long': return `<path d="M44 84 Q38 176 62 206 L138 206 Q162 176 156 84 Q156 28 100 28 Q44 28 44 84Z" fill="${color}"/>`;
    case 'bun': return `<circle cx="100" cy="26" r="24" fill="${color}"/>`;
    case 'pigtails': return `<ellipse cx="38" cy="118" rx="18" ry="28" fill="${color}"/><ellipse cx="162" cy="118" rx="18" ry="28" fill="${color}"/>`;
    default: return '';
  }
}

export function hairFront(style, color) {
  if (style === 'spiky') {
    return `<path d="M46 88 L38 50 L62 56 L62 20 L84 40 L100 8 L116 40 L138 20 L138 56 L162 50 L154 88 Q150 62 128 58 Q100 70 72 58 Q50 62 46 88Z" fill="${color}"/>`;
  }
  let s = `<path d="M46 90 Q44 30 100 28 Q156 30 154 90 Q150 64 130 56 Q114 72 94 60 Q72 70 52 82 Z" fill="${color}"/>`;
  if (style === 'pigtails') s += '<circle cx="52" cy="98" r="7" fill="#ec407a"/><circle cx="148" cy="98" r="7" fill="#ec407a"/>';
  if (style === 'long') s += `<path d="M46 90 Q44 130 54 150 L60 100 Z M154 90 Q156 130 146 150 L140 100 Z" fill="${color}"/>`;
  return s;
}

export function hat(look, d) {
  const c = look.color;
  switch (look.kind) {
    case 'cap':
      return `<path d="M46 66 Q48 18 100 18 Q152 18 154 66 Z" fill="${c}"/><rect x="118" y="56" width="58" height="13" rx="6.5" fill="${d.shade(c, 0.8)}"/><circle cx="100" cy="20" r="5" fill="${d.shade(c, 0.8)}"/>`;
    case 'crown':
      return `<path d="M60 48 L60 14 L80 32 L100 6 L120 32 L140 14 L140 48 Z" fill="${c}" stroke="${d.shade(c, 0.75)}" stroke-width="2"/>`
        + '<circle cx="100" cy="36" r="5" fill="#e53935"/><circle cx="76" cy="40" r="4" fill="#1e88e5"/><circle cx="124" cy="40" r="4" fill="#43a047"/>';
    case 'bow':
      return `<path d="M128 30 L104 16 L106 46 Z M128 30 L152 16 L150 46 Z" fill="${c}"/><circle cx="128" cy="31" r="7" fill="${d.shade(c, 0.8)}"/>`;
    case 'cat':
      return `<path d="M50 40 Q100 22 150 40" stroke="${c}" stroke-width="7" fill="none"/>`
        + `<path d="M54 46 L58 6 L86 32 Z M146 46 L142 6 L114 32 Z" fill="${c}"/><path d="M60 36 L62 16 L76 30 Z M140 36 L138 16 L124 30 Z" fill="#f48fb1"/>`;
    case 'beanie':
      return `<path d="M46 70 Q46 22 100 22 Q154 22 154 70 Z" fill="${c}"/><rect x="42" y="58" width="116" height="18" rx="9" fill="${d.shade(c, 0.8)}"/><circle cx="100" cy="18" r="12" fill="#fff"/>`;
    case 'rainhat':
      return `<ellipse cx="100" cy="58" rx="76" ry="16" fill="${d.shade(c, 0.9)}"/><path d="M58 58 Q58 14 100 14 Q142 14 142 58 Z" fill="${c}"/>`;
    case 'tiara':
      return `<path d="M64 44 Q100 28 136 44 L130 30 L118 36 L100 16 L82 36 L70 30 Z" fill="${c}" stroke="#90a4ae" stroke-width="1.5"/>`
        + '<circle cx="100" cy="28" r="5" fill="#e91e63"/><circle cx="82" cy="38" r="3" fill="#4fc3f7"/><circle cx="118" cy="38" r="3" fill="#4fc3f7"/>';
    default: return '';
  }
}

const heart = (x, y, c) => `<path d="M${x} ${y + 11} C${x - 17} ${y} ${x - 12} ${y - 12} ${x} ${y - 4} C${x + 12} ${y - 12} ${x + 17} ${y} ${x} ${y + 11}Z" fill="${c}" opacity=".85"/>`;

export function glasses(look) {
  const c = look.color;
  switch (look.kind) {
    case 'round':
      return `<g fill="none" stroke="${c}" stroke-width="4"><circle cx="81" cy="90" r="14"/><circle cx="119" cy="90" r="14"/><path d="M95 88 Q100 84 105 88"/></g>`;
    case 'sun':
      return `<g fill="${c}"><rect x="62" y="78" width="34" height="24" rx="10"/><rect x="104" y="78" width="34" height="24" rx="10"/><rect x="94" y="84" width="12" height="4"/></g>`
        + '<path d="M70 84 l8 0 M112 84 l8 0" stroke="#fff" stroke-width="3" opacity=".5" stroke-linecap="round"/>';
    case 'star':
      return star(81, 90, 20, c) + star(119, 90, 20, c) + `<rect x="94" y="86" width="12" height="4" fill="${c}"/>`;
    case 'heart':
      return heart(81, 90, c) + heart(119, 90, c) + `<rect x="94" y="86" width="12" height="4" fill="${c}"/>`;
    case 'mask':
      return `<path d="M54 80 Q100 66 146 80 L146 100 Q100 110 54 100 Z M74 90 a8 7 0 1 0 16 0 a8 7 0 1 0 -16 0 M110 90 a8 7 0 1 0 16 0 a8 7 0 1 0 -16 0" fill="${c}" fill-rule="evenodd"/>`;
    default: return '';
  }
}
