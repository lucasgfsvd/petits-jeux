// 🧍 Mon corps / からだ — the parts of the body on a drawn child in a
// swimsuit (bodyparts/figure.js; a different child each round). Two ways to
// play (corner button, js/core/modes.js):
//   touch 👆: a part is named and circled on the small picture; touch it on
//     the big child and it moves and says its name (bodyparts/touch.js).
//   build 🧩: carry the head, body, arms and legs onto the outline
//     (bodyparts/build.js).
// small world: the everyday parts, 3 pieces to build; big world (opts.big):
// also eyebrows, cheeks, chin, neck, shoulders, elbows, fingers, navel, toes,
// and 6 pieces. opts: n (parts asked per round, per level), big.
import { useStyle } from '../core/style.js';
import { playWay } from '../core/modes.js';
import { LOOKS, WAYS } from '../data/body-parts.js';
import { playTouch } from './bodyparts/touch.js';
import { playBuild } from './bodyparts/build.js';

useStyle('bodyparts', `
.bp-wrap { display: flex; align-items: center; justify-content: center; gap: clamp(16px, 4vw, 56px); flex: 1; align-self: stretch; }
.bp-fig { position: relative; height: min(88vh, 92%, 640px); aspect-ratio: 200 / 420; touch-action: none; }
.bp-fig > .bp-svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.bp-spot { position: absolute; border-radius: 50%; pointer-events: none; }
.bp-mini { display: inline-block; width: 46px; height: 96px; } .bp-mini svg { width: 100%; height: 100%; }
.bp-ghost { opacity: .18; filter: grayscale(1); }
.bp-slot { position: absolute; border-radius: 18px; outline: 3px dashed rgba(121,85,72,.45); outline-offset: -3px; }
.bp-slot:has(.bp-piece) { outline: none; }
.bp-tray { display: flex; flex-wrap: wrap; gap: 14px; align-items: center; justify-content: center; max-width: 46vw; }
.bp-piece { min-width: 88px; min-height: 88px; display: grid; place-items: center; }
.bp-piece svg { width: 100%; height: 100%; display: block; overflow: visible; }
.bp-slot .bp-piece { min-width: 0; min-height: 0; }
.bp-svg [class^="p-"], .bp-svg .armL, .bp-svg .armR { transform-box: fill-box; transform-origin: center; }
.bp-svg .do { animation: bpPop .8s ease-out; }
.bp-svg .p-eyes.do { animation-name: bpBlink; }
.bp-svg .p-hands.do, .bp-svg .p-arms.do { animation-name: bpWave; transform-origin: 50% 0; }
.bp-svg .p-head.do, .bp-svg .p-hair.do { animation-name: bpNod; }
@keyframes bpPop { 35% { transform: scale(1.3); filter: drop-shadow(0 0 6px #ffeb3b); } }
@keyframes bpBlink { 20%, 60% { transform: scaleY(.1); } 40% { transform: scaleY(1); } }
@keyframes bpWave { 25% { transform: rotate(-16deg); } 50% { transform: rotate(14deg); } 75% { transform: rotate(-10deg); } }
@keyframes bpNod { 30% { transform: translateY(-6px) rotate(-6deg); } 65% { transform: translateY(2px) rotate(5deg); } }
.bp-fig.bp-alive { animation: bpHop .5s ease-in-out 3; }
@keyframes bpHop { 50% { transform: translateY(-28px); } }
`);

let looks = 0;

export async function round(ctx) {
  const o = ctx.opts;
  const way = playWay(ctx, WAYS);
  const look = LOOKS[looks++ % LOOKS.length];
  if (way.id === 'build') await playBuild(ctx, look, { big: !!o.big });
  else await playTouch(ctx, look, { n: ctx.lv(o.n || [4]), big: !!o.big });
}
