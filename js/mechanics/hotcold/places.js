// The hiding places of "Chaud ou froid": a scene (garden, bedroom, beach)
// and the things something can hide under — bushes, boxes, cushions, sand.
// Places never take a touch themselves: the field finds the one under the
// finger (placeAt), so a drag can start or end anywhere.
import { h, shuffle } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';

useStyle('hc-places', `
.hc-place { position: absolute; width: var(--hc-s); height: var(--hc-s); translate: -50% -50%; pointer-events: none; }
.hc-in { position: absolute; inset: 0; display: grid; place-items: center; font-size: calc(var(--hc-s) * .6); line-height: 1;
  opacity: 0; scale: .3; transition: opacity .3s, scale .4s cubic-bezier(.3,1.6,.6,1); }
.hc-place.open .hc-in { opacity: 1; scale: 1; }
.hc-place.found, .hc-place.gag { z-index: 6; }
.hc-place.found .hc-in, .hc-place.gag .hc-in { animation: hc-hop .5s ease-out 3; z-index: 3; }
.hc-place.hint { animation: hc-hint .8s ease-in-out 3; } /* the coach's glow, without the square shadow */
@keyframes hc-hint { 50% { scale: 1.12; } }
.hc-cv { position: absolute; inset: 0; z-index: 1; display: grid; place-items: end center; font-size: calc(var(--hc-s) * .86);
  line-height: 1; filter: drop-shadow(0 5px 3px rgba(0,0,0,.25)); transition: translate .45s ease-out, rotate .45s, opacity .45s; }
.hc-place.open .hc-cv { translate: 48% -58%; rotate: 28deg; opacity: .5; }
.hc-place.hint .hc-cv { filter: drop-shadow(0 0 14px #ffd54f) drop-shadow(0 0 6px #ffb300); }
.hc-place::after { content: ''; position: absolute; left: 8%; right: 8%; bottom: -6px; height: 18px; border-radius: 50%;
  background: rgba(0,0,0,.14); z-index: 0; }
.hc-blob { inset: 22% 0 0; border-radius: 50% 50% 24% 24% / 64% 64% 26% 26%; filter: none; box-shadow: inset 0 -12px 0 rgba(0,0,0,.14); }
.hc-bush { background: radial-gradient(circle at 26% 30%, rgba(200,230,201,.6), transparent 18%), radial-gradient(circle at 66% 26%, rgba(200,230,201,.5), transparent 15%),
  radial-gradient(circle at 30% 30%, #81c784, #43a047 60%, #2e7d32); }
.hc-mound { inset: 40% -4% 0; border-radius: 50% 50% 16% 16% / 90% 90% 18% 18%;
  background: radial-gradient(circle at 30% 40%, rgba(255,255,255,.35), transparent 22%), radial-gradient(ellipse at 50% 35%, #ffe0a3, #e2b265 75%); }
.hc-pillow { inset: 34% 2% 4%; border-radius: 40% / 50%; background: radial-gradient(circle at 35% 30%, #fce4ec, #f48fb1 55%, #ec407a); }
.hc-pillow.alt { background: radial-gradient(circle at 35% 30%, #e3f2fd, #90caf9 55%, #42a5f5); }
`);

// Each cover: an emoji, or a shape drawn here ('bush', 'mound', 'pillow', 'pillow alt').
export const SCENES = {
  garden: ['bush', 'bush', 'bush', '🪴', '📦', '🧺', '🌻', '🪨'],
  room: ['pillow', 'pillow alt', 'pillow', '📦', '🧺', '🎁', '🪣', '🛋️'],
  beach: ['mound', 'mound', 'mound', 'mound', '🪣', '⛱️', '🏰', '🪨'],
};

function cover(kind) {
  return /^[a-z]/.test(kind) ? h('span', { class: `hc-cv hc-blob hc-${kind}` }) : h('span', { class: 'hc-cv' }, kind);
}

// Where the places stand (% of the field): a row for the small world, two
// staggered rows for the big one; the strip at the top stays free for the searcher.
function spots(n, small) {
  if (small) return Array.from({ length: n }, (_, i) => ({ x: 100 * (i + 0.5) / n, y: 60 + (i % 2 ? 10 : -4) }));
  const grid = [];
  for (const [y, xs] of [[44, [12, 37, 62, 87]], [79, [22, 47, 72, 94]]]) for (const x of xs) grid.push({ x: x - 4, y });
  return shuffle(grid).slice(0, n).map((p) => ({ x: p.x + (Math.random() - 0.5) * 6, y: p.y + (Math.random() - 0.5) * 6 }));
}

/** Put n places of a scene in the field → [{ el, inside, pos, open }]. */
export function layPlaces(field, scene, n, small) {
  const kinds = shuffle(SCENES[scene]);
  field.style.setProperty('--hc-s', small ? '170px' : '124px');
  return spots(n, small).map((pos, i) => {
    const inside = h('span', { class: 'hc-in' });
    const el = h('div', { class: 'hc-place', style: { left: `${pos.x}%`, top: `${pos.y}%` } }, inside, cover(kinds[i % kinds.length]));
    field.append(el);
    return { el, inside, pos, open: false };
  });
}

/** The place under a point (screen px), or null. */
export function placeAt(places, pt) {
  return places.find(({ el }) => {
    const r = el.getBoundingClientRect();
    return pt.x > r.left - 8 && pt.x < r.right + 8 && pt.y > r.top - 8 && pt.y < r.bottom + 8;
  }) || null;
}

/** Lift the cover: what was hidden shows (an emoji, or nothing). */
export function openPlace(p, what = '') {
  p.open = true;
  p.inside.textContent = what;
  p.el.classList.add('open');
}
