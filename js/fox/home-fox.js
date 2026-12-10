// The fox on the home: the guide of the app (its paw is the showing hand,
// core/guide.js). It sits next to the trip, waves, and says hello when
// touched (a hop and a sentence, data/phrases-trip.js).
import { h } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { speak } from '../core/speech.js';
import { tripPhrase } from '../data/phrases-trip.js';
import { foxArt } from './art.js';

useStyle('home-fox', `
.home-fox { flex: none; width: 100px; height: 104px; padding: 0; background: none; border: 0; box-shadow: none; }
.home-fox svg { width: 100%; height: 100%; overflow: visible; }
.home-fox .fox-wave { transform-origin: 66px 64px; transform-box: view-box; animation: fox-wave 1.6s ease-in-out infinite; }
.home-fox.hi svg { animation: fox-hop .5s ease-out 2; }
@keyframes fox-wave { 0%, 50%, 100% { rotate: 0deg; } 15%, 35% { rotate: 18deg; } 25% { rotate: -14deg; } }
@keyframes fox-hop { 0%, 100% { translate: 0 0; } 40% { translate: 0 -16px; } }
@media (prefers-reduced-motion: reduce) { .home-fox .fox-wave, .home-fox.hi svg { animation: none; } }
`);

/** tap(fn): wraps a handler (sound + audio unlock, as on every home button). */
export function homeFox(tap) {
  const fox = h('button', { class: 'home-fox', 'aria-label': 'fox', html: foxArt() });
  fox.addEventListener('pointerdown', tap(() => {
    speak(tripPhrase('foxHello'));
    fox.classList.remove('hi');
    void fox.offsetWidth; // restart the hop
    fox.classList.add('hi');
  }));
  return fox;
}
