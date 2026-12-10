// The trip on the home: a little map (sea, islands, mountains) with a dotted
// route of STOPS stops, the landing spots bigger with their picture, and the
// plane at the stop it has reached. The next stop shows the picture of the
// game to play now (trip/next.js); touching it opens that game. Back on the
// home after a star, the plane flies from the stop last shown to the new one.
import { h } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { get, set } from '../core/store.js';
import { tripState, nextStop, STOPS, SPOTS } from './store.js';
import { mapArt, planeArt } from './art.js';

useStyle('trip-strip', `
.trip { position: relative; flex: 1; min-width: 0; height: 104px; border-radius: 30px; overflow: hidden; box-shadow: var(--shadow); }
.trip .trip-map { position: absolute; inset: 0; width: 100%; height: 100%; }
.trip .tdot, .trip .tspot, .trip .tplane { position: absolute; transform: translate(-50%, -50%); }
.trip .tdot { width: 9px; height: 9px; border-radius: 50%; background: #fff; box-shadow: 0 0 0 2px #0288d1; }
.trip .tdot.past { background: #ffca28; box-shadow: 0 0 0 2px #f57f17; }
.trip .tspot { width: 46px; height: 46px; border-radius: 50%; background: #fff; border: 4px solid #0288d1; display: grid; place-items: center;
  font-size: 28px; line-height: 1; }
.trip .tspot.past { border-color: #f9a825; }
.trip .tspot.start { width: 30px; height: 30px; font-size: 18px; border-width: 3px; }
.trip .tdot.next, .trip .tspot.next { animation: trip-ring 1.2s ease-in-out infinite; }
.trip .tplane { width: 58px; height: 36px; z-index: 2; filter: drop-shadow(0 4px 3px rgba(0,0,0,.3)); }
.trip .tplane svg { width: 100%; height: 100%; }
.trip .tplane.fly { transition: left 1.4s ease-in-out, top 1.4s ease-in-out; }
.trip .tplane.back svg { transform: scaleX(-1); }
.trip .tnext { position: absolute; top: 6px; width: 92px; height: 92px; z-index: 3; border-radius: 50%; background: #fff; border: 5px solid #ffb300;
  font-size: 54px; line-height: 1; display: grid; place-items: center; box-shadow: 0 6px 10px rgba(0,0,0,.25); transform: translateX(26px);
  transition: opacity .4s; animation: trip-bounce 1.1s ease-in-out infinite; }
.trip .tnext.left { transform: translateX(calc(-100% - 50px)); }
.trip .tnext.later { opacity: 0; pointer-events: none; }
@keyframes trip-ring { 0%, 100% { box-shadow: 0 0 0 2px #0288d1, 0 0 0 4px #ffd54f; } 50% { box-shadow: 0 0 0 2px #0288d1, 0 0 0 12px rgba(255,213,79,.4); } }
@keyframes trip-bounce { 0%, 100% { translate: 0 0; } 40% { translate: 0 -5px; } 60% { translate: 0 2px; } }
@media (prefers-reduced-motion: reduce) { .trip .tnext, .trip .tdot, .trip .tspot { animation: none !important; } }
`);

// Where stop i sits on the strip, in % (the landing spots dip to their islands).
const X = (i) => 4 + (92 * i) / STOPS;
const Y = (i) => 50 + 14 * Math.cos((2 * Math.PI * i) / 10);
const at = (el, i) => Object.assign(el.style, { left: `${X(i)}%`, top: `${Y(i)}%` });

/** next: the game the next stop shows (or null); tap(fn): wraps a handler; go(g): opens a game. */
export function tripStrip({ next, tap, go }) {
  const { stop } = tripState();
  const shown = get('tripShown') ?? stop;
  set('tripShown', stop);
  const after = nextStop(stop);
  const marks = [];
  for (let i = 0; i <= STOPS; i++) {
    const spot = i === 0 ? { icon: '🚩' } : SPOTS[i];
    const el = h('span', { class: `${spot ? 'tspot' : 'tdot'}${i === 0 ? ' start' : ''}` }, spot?.icon);
    at(el, i);
    marks.push(el);
  }
  const paint = (s) => marks.forEach((el, i) => {
    el.classList.toggle('past', i > 0 && i <= s);
    el.classList.toggle('next', i === after && s === stop);
  });
  paint(shown);
  const plane = h('div', { class: 'tplane', html: planeArt() });
  at(plane, shown);
  const bubble = next && h('button', {
    class: `tnext${X(after) > 78 ? ' left' : ''}${shown !== stop ? ' later' : ''}`,
    'data-id': next.id,
    'aria-label': next.id,
    style: { left: `${X(after)}%` },
    onclick: tap(() => go(next)),
  }, next.icon);
  const strip = h('div', { class: 'trip', 'data-stop': stop }, h('div', { html: mapArt() }).firstChild,
    ...marks, plane, bubble);
  if (shown !== stop) {
    // fly once the home is on screen
    setTimeout(() => {
      plane.classList.add('fly');
      plane.classList.toggle('back', stop < shown);
      at(plane, stop);
      setTimeout(() => {
        plane.classList.remove('back');
        paint(stop);
        bubble?.classList.remove('later');
      }, 1450);
    }, 500);
  }
  return strip;
}
