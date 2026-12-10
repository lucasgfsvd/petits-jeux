// The lava itself, cartoon and friendly: a bright orange sea that rises over
// the floor, bubbles that pop, a burp now and then (and when touched), a
// rubber duck that floats across it; and before it, the alarm and the big
// 3-2-1 drawn on screen, so the countdown is seen with the sound off.
// Only CSS animations and a few short WAAPI ones: nothing runs per frame.
import { h, sleep } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { lavaSfx } from './sounds.js';

useStyle('lava-fx', `
.lava-sea { position: absolute; left: 0; right: 0; top: 54%; bottom: 0; z-index: 2; overflow: hidden; transform-origin: 50% 100%;
  transform: scaleY(0); transition: transform 1.3s cubic-bezier(.3,1.3,.5,1);
  background: radial-gradient(ellipse at 30% 40%, #ffd54f 0 8%, transparent 9%), radial-gradient(ellipse at 72% 70%, #ffca28 0 6%, transparent 7%),
    linear-gradient(#ffab40, #ff7043 60%, #f4511e); }
.lava-sea.on { transform: scaleY(1); }
.lava-sea::before { content: ''; position: absolute; left: -10%; right: -10%; top: -2px; height: 22px;
  background: radial-gradient(circle at 50% 0, #ffe082 0 45%, transparent 47%) 0 0 / 70px 22px repeat-x;
  animation: lava-wave 2.4s linear infinite; }
@keyframes lava-wave { to { translate: 70px 0; } }
.lava-bub { position: absolute; width: var(--d); aspect-ratio: 1; border-radius: 50%; pointer-events: none;
  background: radial-gradient(circle at 35% 35%, #fff8e1 0 18%, #ffcc80 20%, #ff9800 70%); box-shadow: 0 0 0 3px #ffb74d;
  animation: lava-bub var(--t) ease-in infinite; animation-delay: var(--dl); scale: 0; }
@keyframes lava-bub { 0% { scale: 0; } 70% { scale: 1; opacity: 1; } 85% { scale: 1.3; opacity: .8; } 100% { scale: 1.5; opacity: 0; } }
.lava-duck { position: absolute; z-index: 2; top: 78%; left: 0; width: 100px; height: 100px; display: grid; place-items: center;
  font-size: 66px; line-height: 1; opacity: 0; transition: opacity .6s; animation: lava-float 14s linear infinite; }
.lava-duck span { display: block; animation: lava-bob 1.1s ease-in-out infinite alternate; }
.lava-duck.on { opacity: 1; }
.lava-duck.spin span { animation: lava-spin .7s; }
@keyframes lava-float { from { translate: -110px 0; } to { translate: calc(100cqw + 110px) 0; } }
@keyframes lava-bob { from { rotate: -8deg; translate: 0 2px; } to { rotate: 8deg; translate: 0 -6px; } }
@keyframes lava-spin { to { rotate: 360deg; scale: 1.3; } }
.lava-room { container-type: size; }
.lava-burp { position: absolute; z-index: 5; pointer-events: none; border-radius: 50%; width: 90px; height: 90px; margin: -45px 0 0 -45px;
  background: radial-gradient(circle at 35% 35%, #fff 0 12%, #ffe082 14%, #ffa726 70%); box-shadow: 0 0 0 4px #ff9800; }
.lava-lick { position: absolute; left: -10%; right: -10%; bottom: -6%; height: 62%; z-index: 5; pointer-events: none; transform-origin: 50% 100%;
  scale: 1 0; border-radius: 50% 50% 40% 40% / 30% 30% 40% 40%; background: linear-gradient(#ffcc80, #ff8a50 30%, #ff7043);
  box-shadow: 0 -4px 0 #ffe082; }
.lava-count { position: absolute; z-index: 20; left: 50%; top: 40%; translate: -50% -50%; pointer-events: none;
  font-size: clamp(150px, 34vmin, 280px); font-weight: 900; line-height: 1; color: #ff7043;
  -webkit-text-stroke: 10px #fff; paint-order: stroke fill; text-shadow: 0 8px 0 rgba(0,0,0,.15); }
.lava-alarm { position: absolute; z-index: 20; left: 50%; top: 4%; translate: -50% 0; pointer-events: none; font-size: clamp(60px, 11vmin, 100px);
  line-height: 1; animation: lava-ring .25s ease-in-out infinite alternate; }
@keyframes lava-ring { from { rotate: -14deg; } to { rotate: 14deg; scale: 1.1; } }
`);

const BUBBLES = [[12, 30, 34], [27, 62, 26], [44, 40, 40], [58, 74, 30], [71, 34, 36], [86, 60, 28], [36, 84, 24], [94, 86, 30]];

/**
 * The lava sea in the room → { el, duck, flood(), drain(), burp(x, y), stop() }.
 * onDuck(): the duck was touched; onBurp(): the lava was touched.
 */
export function makeLava(room, { onDuck, onBurp } = {}) {
  const sea = h('div', { class: 'lava-sea', 'data-tap': '' },
    BUBBLES.map(([x, y, d], i) => h('span', { class: 'lava-bub',
      style: { left: `${x}%`, top: `${y}%`, '--d': `${d}px`, '--t': `${1.6 + (i % 3) * 0.5}s`, '--dl': `${(i * 0.37) % 1.8}s` } })));
  const duck = h('div', { class: 'lava-duck', 'data-tap': '' }, h('span', {}, '🦆'));
  room.el.append(sea, duck);
  let timer = null;

  const burp = (x, y) => {
    const b = h('div', { class: 'lava-burp', style: { left: `${x}px`, top: `${y}px` } });
    room.el.append(b);
    b.animate([{ scale: 0.2, opacity: 1 }, { scale: 1, opacity: 1, offset: 0.6 }, { scale: 1.5, opacity: 0 }],
      { duration: 700, easing: 'ease-out' }).onfinish = () => b.remove();
    lavaSfx.burp();
  };
  // a burp somewhere on the lava every few seconds, while it is there
  const burps = () => {
    timer = setTimeout(() => {
      if (!sea.isConnected || !sea.classList.contains('on')) return;
      const r = room.el.getBoundingClientRect();
      burp(r.width * (0.15 + Math.random() * 0.7), r.height * (0.66 + Math.random() * 0.26));
      burps();
    }, 2600 + Math.random() * 2200);
  };

  sea.addEventListener('pointerdown', (e) => {
    if (!sea.classList.contains('on')) return;
    const r = room.el.getBoundingClientRect();
    burp(e.clientX - r.left, e.clientY - r.top);
    onBurp?.();
  });
  duck.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    duck.classList.remove('spin');
    void duck.offsetWidth;
    duck.classList.add('spin');
    lavaSfx.quack();
    onDuck?.();
  });

  return {
    el: sea,
    duck,
    flood() {
      sea.classList.add('on');
      duck.classList.add('on');
      lavaSfx.flood();
      clearTimeout(timer);
      burps();
    },
    drain() {
      clearTimeout(timer);
      sea.classList.remove('on');
      duck.classList.remove('on');
    },
    burp,
    stop: () => clearTimeout(timer),
  };
}

/** A lava puddle in front of a spot's foot: it rises as the spot sinks (lava/path.js). */
export function lick(spot) {
  return spot.querySelector(':scope > .lava-lick') || spot.appendChild(h('div', { class: 'lava-lick' }));
}

/** The alarm and a big 3-2-1, drawn (works with the sound off); ~3 s. */
export async function countdown(room, alive) {
  const bell = h('div', { class: 'lava-alarm' }, '🚨');
  room.el.append(bell);
  room.el.classList.add('alarm');
  lavaSfx.alarm();
  await sleep(700);
  for (const n of [3, 2, 1]) {
    if (!alive()) break;
    const el = h('div', { class: 'lava-count' }, String(n));
    room.el.append(el);
    lavaSfx.tick(n === 1);
    el.animate([{ scale: 0.3, opacity: 0 }, { scale: 1.15, opacity: 1, offset: 0.25 }, { scale: 1, opacity: 1, offset: 0.7 }, { scale: 0.8, opacity: 0 }],
      { duration: 760, easing: 'ease-out' }).onfinish = () => el.remove();
    await sleep(760);
  }
  bell.remove();
  room.el.classList.remove('alarm');
}
