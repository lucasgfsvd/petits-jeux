// Arriving: sometimes it is night there (the sky goes dark, the fox pilot
// yawns), then the host pops up and says hello in its own words — a cat in a
// beret, a waving panda, a bouncing kangaroo, sliding penguins… In the big
// world three round buttons follow: a food, an animal and how people say
// hello there; touching each one tells it (the next one to touch glows).
import { h, sleep } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { sfx } from '../../core/sfx.js';
import { word } from '../../core/i18n.js';
import { sparkle } from '../../core/celebrate.js';
import { ftPhrase } from '../../data/phrases-flytrip.js';
import { pct } from './map.js';

useStyle('flytrip-arrival', `
.ft-night { position: absolute; inset: 0; z-index: 9; pointer-events: none; background: rgba(13,27,76,.62);
  display: grid; place-items: start end; padding: 4% 6%; font-size: 70px; }
.ft-yawn { position: absolute; translate: -50% -100%; z-index: 10; font-size: 64px; pointer-events: none; animation: ft-yawn 1.8s ease-in-out; }
@keyframes ft-yawn { 0% { scale: .2; opacity: 0; } 30%, 80% { scale: 1.1; opacity: 1; } 100% { scale: 1; opacity: 0; } }
.ft-host { position: absolute; translate: -50% -50%; z-index: 11; font-size: clamp(96px, 17vmin, 150px); line-height: 1; pointer-events: none; }
.ft-host .beret { position: absolute; left: 22%; top: -6%; width: 58%; height: 26%; border-radius: 50% 50% 40% 40%; background: #263238; rotate: -14deg; }
.ft-host .beret::after { content: ''; position: absolute; left: 46%; top: -18%; width: 10%; height: 30%; border-radius: 3px; background: #263238; }
.ft-host .say { position: absolute; left: 70%; top: -30%; font-size: 52px; animation: ft-call 1s ease-in-out infinite; }
.ft-host.wave > .who { display: inline-block; animation: ft-wave .5s ease-in-out 4 alternate; transform-origin: 50% 90%; }
@keyframes ft-wave { from { rotate: -12deg; } to { rotate: 12deg; } }
.ft-host.bounce > .who { display: inline-block; animation: ft-hop .45s ease-out 4 alternate; }
@keyframes ft-hop { to { translate: 0 -40%; } }
.ft-host.nod > .who { display: inline-block; animation: ft-nod .6s ease-in-out 3 alternate; transform-origin: 50% 100%; }
@keyframes ft-nod { to { scale: 1.1 .88; } }
.ft-host.slide > .who { display: inline-block; animation: ft-slide 1.6s ease-in-out; }
@keyframes ft-slide { 0% { translate: -120% 0; rotate: -60deg; } 60% { translate: 10% 0; rotate: -60deg; } 100% { translate: 0 0; rotate: 0deg; } }
.ft-host.flap > .who { display: inline-block; animation: ft-flap .25s ease-in-out 8 alternate; }
@keyframes ft-flap { to { translate: 0 -18%; scale: 1.08 .92; } }
.ft-finds { position: absolute; left: 50%; bottom: 6%; translate: -50% 0; z-index: 12; display: flex; gap: clamp(16px, 4vw, 40px); }
.ft-find { width: clamp(112px, 17vmin, 140px); height: clamp(112px, 17vmin, 140px); border-radius: 50%; border: 6px solid #fff;
  background: #fff8e1; box-shadow: var(--shadow); font-size: clamp(60px, 10vmin, 80px); line-height: 1; display: grid; place-items: center; }
.ft-find.seen { background: #c8e6c9; animation: bounce .5s; }
.ft-find.next { animation: ft-call 1.4s ease-in-out infinite; }
`);

const at = (el, p) => { Object.assign(el.style, pct(p)); return el; };

/** Night there? The sky darkens and the pilot yawns (a little while). */
export async function nightYawn(ctx, map, plane, place) {
  const night = h('div', { class: 'ft-night' }, '🌙');
  const yawn = h('span', { class: 'ft-yawn' }, '🥱');
  Object.assign(yawn.style, { left: plane.el.style.left, top: `calc(${plane.el.style.top} - 50px)` });
  map.append(night, yawn);
  night.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600 });
  await ctx.say(ftPhrase('yawn', place));
  await sleep(400);
  yawn.remove();
  await night.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: 'forwards' }).finished.catch(() => {});
  night.remove();
}

/** The host pops up next to the place and says hello. */
export async function welcome(ctx, map, place) {
  const who = h('span', { class: 'who' }, place.host.pic, place.host.hat === 'beret' ? h('span', { class: 'beret' }) : null);
  const host = at(h('div', { class: `ft-host ${place.host.move}` }, who, h('span', { class: 'say' }, place.hello ? '👋' : '❄️')), {
    x: Math.min(880, Math.max(120, place.x + (place.x > 700 ? -150 : 150))), y: Math.min(470, Math.max(150, place.y + 20)),
  });
  map.append(host);
  host.animate([{ scale: 0 }, { scale: 1.15, offset: 0.7 }, { scale: 1 }], { duration: 450, easing: 'ease-out' });
  sfx.pop();
  await ctx.say(ftPhrase('host', place));
  await sleep(500);
  return host;
}

/** Big world: three things to touch; resolves when all three were seen. */
export function discover(ctx, map, place) {
  const things = [
    { pic: place.food.pic, say: () => word(place.food) },
    { pic: place.animal.pic, say: () => word(place.animal) },
    place.hello ? { pic: '💬', say: () => ftPhrase('hello', place) } : { pic: '❄️', say: () => ftPhrase('cold') },
  ];
  const row = h('div', { class: 'ft-finds' });
  map.append(row);
  return new Promise((resolve) => {
    let left = things.length;
    const aim = () => {
      const next = [...row.children].find((b) => !b.classList.contains('seen'));
      row.querySelectorAll('.ft-find').forEach((b) => b.classList.toggle('next', b === next));
      ctx.hintTarget = next || null;
    };
    for (const t of things) {
      const b = h('button', { class: 'ft-find', 'aria-label': 'discover' }, t.pic);
      b.addEventListener('pointerdown', async (e) => {
        e.preventDefault();
        if (b.classList.contains('seen')) { sfx.tap(); ctx.say(t.say()); return; }
        b.classList.add('seen');
        sfx.pop();
        sparkle(b, 6);
        left -= 1;
        aim();
        await ctx.say(t.say());
        if (!left) { ctx.hintTarget = null; row.remove(); resolve(); }
      });
      row.append(b);
    }
    aim();
    ctx.ask(() => ftPhrase('discover'), { picture: '👀' });
  });
}
