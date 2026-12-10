// Funny things on the way (big world), put along the route: a fluffy cloud
// (fly into it: pouf), a storm cloud (it shakes the plane: better fly round
// it), birds that say hello and a refuelling balloon (the plane is so happy
// it loops). Each one happens once, when the plane flies into it; touching
// one makes it hop and make its noise.
import { h, shuffle } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { sfx } from '../../core/sfx.js';
import { sparkle } from '../../core/celebrate.js';
import { ftPhrase } from '../../data/phrases-flytrip.js';
import { pct } from './map.js';

useStyle('flytrip-things', `
.ft-thing { position: absolute; translate: -50% -50%; width: 100px; height: 100px; display: grid; place-items: center; z-index: 5;
  font-size: 66px; line-height: 1; }
.ft-thing.hop { animation: bounce .5s; }
.ft-thing.cloud.done { transition: opacity .8s, scale .8s; opacity: .25; scale: 1.6; }
.ft-thing.storm { animation: ft-rumble 1.2s ease-in-out infinite; }
@keyframes ft-rumble { 50% { translate: -50% -46%; } }
.ft-thing.storm.done { animation: none; opacity: .5; }
.ft-thing.birds.done { transition: left 1.6s ease-in, top 1.6s ease-in, opacity 1.6s; top: -10% !important; opacity: 0; }
.ft-thing.balloon.done { transition: top 2s ease-in, opacity 2s; top: -15% !important; opacity: 0; }
.ft-zap { position: absolute; translate: -50% -50%; font-size: 70px; z-index: 7; pointer-events: none; animation: ft-zap .5s steps(2) 2; }
@keyframes ft-zap { 50% { opacity: 0; } }
`);

const KINDS = {
  cloud: { pic: '☁️', noise: () => sfx.whoosh(0.5) },
  storm: { pic: '⛈️', noise: () => { sfx.drop(); setTimeout(sfx.drop, 140); } },
  birds: { pic: '🐦', noise: () => { sfx.note(1567.98, 0.09); setTimeout(() => sfx.note(1975.5, 0.12), 120); } },
  balloon: { pic: '🎈', noise: () => sfx.pop() },
};

/** Put n things along the route (between t 0.25 and 0.8) → { meet(point, plane) }. */
export function putThings(ctx, map, route, n) {
  const kinds = shuffle(['storm', 'cloud', 'birds', 'balloon']).slice(0, n);
  const things = kinds.map((kind, i) => {
    const t = 0.25 + (0.55 * (i + 0.5)) / n;
    const p = route.at(t);
    const el = h('button', { class: `ft-thing ${kind}`, 'aria-label': kind }, KINDS[kind].pic);
    Object.assign(el.style, pct(p));
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); KINDS[kind].noise(); el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop'); });
    map.append(el);
    return { kind, el, p, done: false };
  });

  const happen = (th, plane) => {
    th.done = true;
    th.el.classList.add('done');
    th.el.style.pointerEvents = 'none';
    KINDS[th.kind].noise();
    ctx.say(ftPhrase(th.kind));
    if (th.kind === 'storm') {
      const zap = h('span', { class: 'ft-zap' }, '⚡');
      Object.assign(zap.style, pct(th.p));
      map.append(zap);
      setTimeout(() => zap.remove(), 1100);
      plane.el.animate([{ translate: '-50% -50%' }, { translate: '-50% -80%' }, { translate: '-50% -30%' }, { translate: '-50% -60%' }, { translate: '-50% -50%' }],
        { duration: 700, easing: 'ease-in-out' });
    }
    if (th.kind === 'balloon') { sparkle(plane.el, 10); sfx.chime(); setTimeout(() => plane.loop(), 300); }
  };

  return {
    /** The plane's centre is at m (map units); px measures screen distance. */
    meet(m, plane, px) {
      for (const th of things) if (!th.done && px(th.p, m) < 70) happen(th, plane);
    },
  };
}
