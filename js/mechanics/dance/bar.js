// The row of big move buttons under the dance stage. Each button is a
// picture of the move (a little stick dancer drawn here), never text.
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';

useStyle('dance-bar', `
.dn-bar { display: flex; justify-content: center; gap: clamp(8px, 1.6vw, 18px); flex-wrap: nowrap; }
.dn-move { width: clamp(78px, 10.5vw, 120px); height: clamp(78px, 13vh, 112px); border-radius: 26px; background: var(--c, #fff);
  box-shadow: 0 7px 0 rgba(0,0,0,.22); display: grid; place-items: center; padding: 6px; touch-action: none; }
.dn-move svg { width: 100%; height: 100%; }
.dn-move:active, .dn-move.press { transform: translateY(5px); box-shadow: 0 2px 0 rgba(0,0,0,.22); }
.dn-move.glow { outline: 8px solid #ffd600; outline-offset: 4px; animation: dn-move-glow .8s ease-in-out infinite; }
@keyframes dn-move-glow { 50% { transform: translateY(-8px) scale(1.06); } }
`);

const S = 'stroke="#3e2723" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"';
const head = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="#3e2723"/>`;
const fig = (body) => `<svg viewBox="0 0 64 64">${body}</svg>`;
const standLegs = `<path d="M32 40 L25 57 M32 40 L39 57" ${S}/>`;
const torso = `<path d="M32 22 L32 40" ${S}/>`;

const PICTOS = {
  bothUp: fig(`${head(32, 12)}${torso}<path d="M32 25 L20 8 M32 25 L44 8" ${S}/>${standLegs}`),
  jump: fig(`${head(32, 9)}<path d="M32 18 L32 34 M32 21 L21 9 M32 21 L43 9 M32 34 L27 47 M32 34 L37 47" ${S}/>`
    + '<path d="M18 56 h28 M23 61 h18" stroke="#8d6e63" stroke-width="4" stroke-linecap="round"/>'),
  duck: fig(`${head(32, 28)}<path d="M32 35 L32 46 M32 38 L20 44 M32 38 L44 44 M32 46 L22 50 L26 58 M32 46 L42 50 L38 58" ${S}/>`
    + '<path d="M32 4 v12 M26 11 l6 6 6-6" stroke="#1e88e5" stroke-width="4" fill="none" stroke-linecap="round"/>'),
  spin: fig(`${head(32, 14)}<path d="M32 24 L32 40 M32 27 L22 35 M32 27 L42 35" ${S}/>${standLegs}`
    + '<path d="M10 30 A22 12 0 1 0 22 18" stroke="#e53935" stroke-width="4" fill="none" stroke-linecap="round"/>'
    + '<path d="M22 18 l-8 -1 M22 18 l-3 7" stroke="#e53935" stroke-width="4" stroke-linecap="round"/>'),
  clap: fig(`${head(32, 12)}${torso}<path d="M32 26 L22 30 L30 22 M32 26 L42 30 L34 22" ${S}/>${standLegs}`
    + '<path d="M14 14 l-5 -4 M12 22 h-6 M50 14 l5 -4 M52 22 h6" stroke="#fb8c00" stroke-width="3.5" stroke-linecap="round"/>'),
  wave: fig(`${head(30, 12)}<path d="M30 22 L30 40 M30 25 L20 37 M30 25 L42 10" ${S}/><path d="M30 40 L23 57 M30 40 L37 57" ${S}/>`
    + '<path d="M50 6 q6 6 0 12 M55 3 q9 9 0 18" stroke="#43a047" stroke-width="3.5" fill="none" stroke-linecap="round"/>'),
  goLeft: fig(`${head(40, 12)}<path d="M40 22 L40 40 M40 26 L32 36 M40 26 L48 36 M40 40 L34 57 M40 40 L46 57" ${S}/>`
    + '<path d="M26 32 H6 M14 24 L6 32 L14 40" stroke="#8e24aa" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
  goRight: fig(`${head(24, 12)}<path d="M24 22 L24 40 M24 26 L16 36 M24 26 L32 36 M24 40 L18 57 M24 40 L30 57" ${S}/>`
    + '<path d="M38 32 H58 M50 24 L58 32 L50 40" stroke="#8e24aa" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
};

const COLORS = { bothUp: '#ffe082', jump: '#b3e5fc', duck: '#c5e1a5', spin: '#ffcdd2', clap: '#ffe0b2', wave: '#dcedc8',
  goLeft: '#e1bee7', goRight: '#e1bee7' };

/** ids: move ids (moves.js BUTTONS); onPress(id, button). Returns { el, buttons, glow(id|null) }. */
export function makeBar(ids, onPress) {
  const buttons = {};
  const el = h('div', { class: 'dn-bar' }, ...ids.map((id) => {
    const b = h('button', { class: 'dn-move', 'data-move': id, 'aria-label': id, style: { '--c': COLORS[id] }, html: PICTOS[id] });
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); onPress(id, b); });
    buttons[id] = b;
    return b;
  }));
  return {
    el,
    buttons,
    glow(id) { Object.entries(buttons).forEach(([k, b]) => b.classList.toggle('glow', k === id)); },
  };
}
