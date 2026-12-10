// The funny things that pop out of a found place (France: a cat in a beret
// and a croissant; the UK: an umbrella in the rain; Switzerland: cheese and
// a yodel…) and the fish that jump out of the sea when it is touched.
// CSS animations only: started once, removed when done.
import { h, pickOne } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { funSound, splash } from './sounds.js';

useStyle('geo-pop', `
.geo-layer { position: absolute; inset: 0; pointer-events: none; z-index: 5; overflow: hidden; border-radius: 28px; }
.geo-fun { position: absolute; display: flex; gap: .1em; transform: translate(-50%, -60%); line-height: 1; }
.geo-fun > span { display: inline-block; position: relative; animation: geo-out .5s cubic-bezier(.3,1.6,.6,1) both; filter: drop-shadow(0 4px 3px rgba(0,0,0,.25)); }
.geo-fun.hop > span, .geo-fun.yodel > span, .geo-fun.beret > span { animation: geo-out .5s cubic-bezier(.3,1.6,.6,1) both, geo-hop .45s .5s ease-in-out 4 alternate; }
.geo-fun.yodel > span { animation-name: geo-out, geo-hop-hi; }
.geo-fun.spin > span { animation: geo-out .5s cubic-bezier(.3,1.6,.6,1) both, geo-spin .8s .5s ease-in-out 2; }
.geo-fun.dance > span { animation: geo-out .5s cubic-bezier(.3,1.6,.6,1) both, geo-dance .35s .5s ease-in-out 6 alternate; }
.geo-fun.dance > span:nth-child(2) { animation-direction: normal, alternate-reverse; }
.geo-fun.shake > span, .geo-fun.bell > span { animation: geo-out .5s cubic-bezier(.3,1.6,.6,1) both, geo-shake .12s .5s linear 12 alternate; }
.geo-fun.sail > span { animation: geo-out .5s cubic-bezier(.3,1.6,.6,1) both, geo-sail 1.6s .5s ease-in-out both; }
.geo-fun.gallop > span { animation: geo-out .5s cubic-bezier(.3,1.6,.6,1) both, geo-gallop 1.6s .5s ease-in-out both; }
.geo-fun.float > span { animation: geo-out .5s cubic-bezier(.3,1.6,.6,1) both, geo-float 1.8s .5s ease-in both; }
.geo-fun .beret::before { content: ''; position: absolute; left: 18%; top: -8%; width: 62%; height: 24%; border-radius: 50% 50% 40% 40%;
  background: #263238; box-shadow: 0 -.08em 0 -.03em #263238; rotate: -12deg; z-index: 1; }
.geo-drop { position: absolute; font-size: 30px; animation: geo-drop .9s ease-in both; }
.geo-fish { position: absolute; font-size: 56px; transform: translate(-50%, -50%); animation: geo-jump 1.1s ease-in-out both; }
.geo-splash { position: absolute; font-size: 40px; transform: translate(-50%, -30%); animation: geo-fade .9s ease-out both; }
@keyframes geo-out { from { translate: 0 40%; scale: .2; opacity: 0; } to { translate: 0 0; scale: 1; opacity: 1; } }
@keyframes geo-hop { to { translate: 0 -30%; } }
@keyframes geo-hop-hi { to { translate: 0 -70%; scale: 1.1; } }
@keyframes geo-spin { to { rotate: 360deg; } }
@keyframes geo-dance { from { rotate: -16deg; translate: -10% 0; } to { rotate: 16deg; translate: 10% -12%; } }
@keyframes geo-shake { from { rotate: -9deg; } to { rotate: 9deg; } }
@keyframes geo-sail { 0% { translate: 0 0; rotate: 0deg; } 30% { translate: 30% -5%; rotate: 8deg; } 60% { translate: -30% 0; rotate: -8deg; } 100% { translate: 0 0; rotate: 0deg; } }
@keyframes geo-gallop { 0%, 50%, 100% { translate: 0 0; } 12%, 62% { translate: 18% -25%; } 25%, 75% { translate: 36% 0; } 37%, 87% { translate: 18% -25%; } }
@keyframes geo-float { to { translate: 0 -140%; opacity: 0; } }
@keyframes geo-drop { from { translate: 0 -60px; opacity: 0; } 20% { opacity: 1; } to { translate: 0 70px; opacity: 0; } }
@keyframes geo-jump { 0% { translate: 0 30px; rotate: -40deg; opacity: 0; } 15% { opacity: 1; } 50% { translate: 40px -90px; rotate: 0deg; } 100% { translate: 80px 30px; rotate: 50deg; opacity: 0; } }
@keyframes geo-fade { from { scale: .4; opacity: 1; } to { scale: 1.4; opacity: 0; } }
`);

const seg = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter() : null;
const emojis = (s) => (seg ? [...seg.segment(s)].map((x) => x.segment) : [...s]).filter((x) => x.trim());

/** The layer the pop-outs are drawn in (over the map, never touched). */
export const popLayer = (holder) => {
  const el = h('div', { class: 'geo-layer' });
  holder.append(el);
  return el;
};

const local = (layer, pt) => {
  const r = layer.getBoundingClientRect();
  return { x: pt.x - r.left, y: pt.y - r.top };
};

/** The place's funny things jump out at screen point pt (and make their sound). */
export function popFun(layer, pt, place, size = 70) {
  const p = local(layer, pt);
  const items = emojis(place.fun || '⭐');
  const fun = h('div', { class: `geo-fun ${place.a}`, style: { left: `${p.x}px`, top: `${p.y}px`, fontSize: `${size}px` } },
    ...items.map((e, i) => h('span', { class: place.a === 'beret' && i === 0 ? 'beret' : null }, e)));
  layer.append(fun);
  if (place.a === 'rain') {
    for (let i = 0; i < 9; i++) {
      layer.append(h('span', { class: 'geo-drop', style: { left: `${p.x - size + (i % 5) * size * 0.5}px`, top: `${p.y - size * 0.4}px`,
        animationDelay: `${0.4 + (i % 3) * 0.25 + i * 0.07}s` } }, '💧'));
    }
  }
  funSound(place.a);
  setTimeout(() => {
    fun.remove();
    layer.querySelectorAll('.geo-drop').forEach((d) => d.remove());
  }, 2600);
}

/** A sea creature jumps out where the sea was touched. */
export function popSea(layer, pt) {
  const p = local(layer, pt);
  const fish = h('span', { class: 'geo-fish', style: { left: `${p.x}px`, top: `${p.y}px` } }, pickOne(['🐟', '🐠', '🐬', '🐳', '🦭', '🐙', '🦀']));
  const drops = h('span', { class: 'geo-splash', style: { left: `${p.x}px`, top: `${p.y}px` } }, '💦');
  layer.append(fish, drops);
  splash();
  setTimeout(() => { fish.remove(); drops.remove(); }, 1200);
}
