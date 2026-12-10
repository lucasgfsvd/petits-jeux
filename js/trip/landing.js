// A star that lands the plane on a landing spot (trip/store.js SPOTS): after
// the sticker, the plane comes down onto a big picture of the place (≤2 s, a
// sentence), then the bigger gift — a second sticker (album/gift.js).
import { h, sleep } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { sfx } from '../core/sfx.js';
import { openGift } from '../album/gift.js';
import { tripPhrase } from '../data/phrases-trip.js';
import { SPOTS } from './store.js';
import { planeArt } from './art.js';

useStyle('trip-landing', `
.trip-land { position: fixed; inset: 0; z-index: 7100; pointer-events: none; display: grid; place-items: center;
  background: radial-gradient(circle at 50% 62%, rgba(255,248,225,.95) 0 28%, rgba(129,212,250,.9) 29% 60%, rgba(79,195,247,.85)); }
.trip-land .place { font-size: min(44vmin, 300px); line-height: 1; translate: 0 8vmin; filter: drop-shadow(0 12px 12px rgba(0,0,0,.25)); }
.trip-land .lplane { position: absolute; left: 50%; top: 50%; width: min(30vmin, 200px); margin-left: calc(min(30vmin, 200px) / -2);
  filter: drop-shadow(0 10px 8px rgba(0,0,0,.3)); }
.trip-land .lplane svg { width: 100%; height: auto; display: block; }
`);

/** The landing moment at this stop, then the second sticker. */
export async function landing(ctx, screen, stop) {
  const spot = SPOTS[stop];
  if (!spot) return;
  const place = h('div', { class: 'place' }, spot.icon);
  const plane = h('div', { class: 'lplane', html: planeArt() });
  const box = h('div', { class: 'trip-land', 'data-spot': spot.id }, place, plane);
  screen.append(box);
  ctx.say(tripPhrase(spot.id));
  box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250 });
  place.animate([{ transform: 'scale(.4)' }, { transform: 'scale(1.08)', offset: 0.7 }, { transform: 'scale(1)' }], { duration: 500, easing: 'ease-out' });
  // from high on the left, down onto the place, a little bounce on the ground
  sfx.whoosh(1);
  await plane.animate([
    { transform: 'translate(-60vw, -50vh) rotate(18deg) scale(1.4)' },
    { transform: 'translate(-8vw, -14vh) rotate(10deg) scale(1.1)', offset: 0.7 },
    { transform: 'translate(0, 7vmin) rotate(0deg) scale(1)', offset: 0.9 },
    { transform: 'translate(0, 5vmin) rotate(-3deg) scale(1)' },
  ], { duration: 1100, easing: 'ease-out', fill: 'forwards' }).finished;
  sfx.drop();
  await sleep(450);
  if (!ctx.alive) { box.remove(); return; }
  await box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).finished;
  box.remove();
  ctx.say(tripPhrase('twoGifts'));
  await openGift(ctx, screen);
}
