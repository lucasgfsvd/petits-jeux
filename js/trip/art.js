// The trip's drawings, plain SVG (cheap, no files): the little map behind the
// route (sea, islands, mountains, clouds) and the plane, nose to the right.

// A green island with a sandy shore at x (map units: 1000 × 100), maybe a mountain.
function isle(x, y, w, peak) {
  const m = peak ? `<polygon points="${x - w * 0.3},${y - 2} ${x},${y - 26} ${x + w * 0.3},${y - 2}" fill="#a1887f"/>
    <polygon points="${x - w * 0.1},${y - 19} ${x},${y - 26} ${x + w * 0.1},${y - 19}" fill="#fff"/>` : '';
  return `<ellipse cx="${x}" cy="${y}" rx="${w * 0.55}" ry="11" fill="#ffe082"/>
    <ellipse cx="${x}" cy="${y - 2}" rx="${w * 0.45}" ry="8" fill="#9ccc65"/>${m}`;
}

const wave = (x, y) => `<path d="M${x} ${y} q8 -5 16 0 t16 0" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>`;
const cloud = (x, y) => `<g fill="#fff" opacity=".85"><ellipse cx="${x}" cy="${y}" rx="22" ry="7"/><ellipse cx="${x + 10}" cy="${y - 5}" rx="12" ry="7"/></g>`;

const MAP = `<svg class="trip-map" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
  <defs><linearGradient id="trip-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b3e5fc"/><stop offset="1" stop-color="#4fc3f7"/></linearGradient></defs>
  <rect width="1000" height="100" fill="url(#trip-sea)"/>
  ${[[30, 92, 90, 1], [150, 96, 80, 0], [275, 88, 110, 0], [395, 97, 70, 1], [500, 90, 120, 1], [620, 95, 80, 0], [725, 88, 120, 1],
    [850, 96, 70, 1], [955, 92, 110, 0]].map(([x, y, w, p]) => isle(x, y, w, p)).join('')}
  ${[[90, 40], [210, 70], [340, 30], [450, 62], [580, 35], [670, 70], [800, 45], [900, 72]].map(([x, y]) => wave(x, y)).join('')}
  ${[[120, 16], [430, 14], [690, 18], [880, 12]].map(([x, y]) => cloud(x, y)).join('')}
</svg>`;

/** The map behind the route. */
export const mapArt = () => MAP;

/** The plane (white, red stripe, nose to the right). */
export const planeArt = () => `<svg viewBox="0 0 64 40" aria-hidden="true">
  <path d="M22 20 L34 2 L40 2 L36 20 Z" fill="#e53935"/>
  <path d="M6 18 L2 6 L9 6 L16 17 Z" fill="#e53935"/>
  <ellipse cx="32" cy="21" rx="28" ry="8" fill="#fff" stroke="#90a4ae" stroke-width="1.5"/>
  <path d="M8 23 Q32 27 58 22" stroke="#e53935" stroke-width="3" fill="none"/>
  <circle cx="54" cy="19" r="2.6" fill="#4fc3f7"/>
  ${[24, 31, 38, 45].map((x) => `<circle cx="${x}" cy="18" r="2" fill="#4fc3f7"/>`).join('')}
  <path d="M26 23 L40 38 L45 38 L38 23 Z" fill="#c62828"/>
</svg>`;
