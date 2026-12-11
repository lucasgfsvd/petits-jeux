// A catch in "Super Araignée": the hero shoots a web line at the thief, the
// thief is wrapped in a web cocoon (a funny "boing", it wiggles and squeaks,
// only its face peeks out), what it took floats back to its owner on the
// street (who hops for joy), and the cocoon flies into the police van.
import { h, sleep } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { sparkle } from '../../core/celebrate.js';
import { shSfx } from './sounds.js';

useStyle('sh-capture', `
.sh-shot { position: absolute; left: 0; top: 0; width: 1000px; height: 5px; margin-top: -2px; transform-origin: 0 50%; z-index: 19;
  pointer-events: none; background: repeating-linear-gradient(90deg, #fff 0 14px, #e1bee7 14px 18px); border-radius: 3px; }
.sh-cocoon { position: absolute; left: 6%; right: 6%; top: 46%; bottom: -6%; border-radius: 46% 46% 50% 50%; z-index: 3; pointer-events: none;
  background: repeating-linear-gradient(35deg, transparent 0 9px, rgba(120,120,140,.5) 9px 11px),
    repeating-linear-gradient(-35deg, transparent 0 9px, rgba(120,120,140,.5) 9px 11px), radial-gradient(#ffffff, #eceff1);
  box-shadow: 0 4px 0 rgba(0,0,0,.12); animation: sh-wrap .35s ease-out both; }
@keyframes sh-wrap { from { scale: .2 0; opacity: 0; } }
.sh-vil.wrapped { z-index: 21; }
.sh-vil.wrapped .sh-vil-body { animation: sh-wiggle .18s ease-in-out infinite alternate; }
@keyframes sh-wiggle { from { rotate: -12deg; } to { rotate: 12deg; } }
.sh-vil.wrapped .sh-vil-loot { visibility: hidden; }
.sh-fly { position: absolute; left: 0; top: 0; z-index: 25; pointer-events: none; line-height: 1; font-size: clamp(40px, 7vmin, 60px); }
.sh-heart { position: absolute; left: 50%; top: -40%; translate: -50% 0; font-size: .6em; animation: sh-heart .6s ease-in-out infinite alternate; }
@keyframes sh-heart { to { scale: 1.3; } }
`);

/** The centre of el in city px. */
function inCity(city, el) {
  const c = city.getBoundingClientRect();
  const b = el.getBoundingClientRect();
  return { x: b.left + b.width / 2 - c.left, y: b.top + b.height / 2 - c.top };
}

/** A web line shot from a to b (city px), gone after a moment. */
async function shoot(city, a, b) {
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const ang = Math.atan2(b.y - a.y, b.x - a.x);
  const line = h('div', { class: 'sh-shot' });
  city.append(line);
  const at = `translate(${a.x}px, ${a.y}px) rotate(${ang}rad)`;
  await line.animate([{ transform: `${at} scaleX(0)` }, { transform: `${at} scaleX(${len / 1000})` }],
    { duration: 180, easing: 'ease-out', fill: 'forwards' }).finished.catch(() => {});
  setTimeout(() => line.remove(), 260);
}

/** Something flies in an arc from a to b (city px). */
function fly(el, a, b, ms, { lift = 120, scale = 1 } = {}) {
  const mid = { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - lift };
  return el.animate([
    { transform: `translate(${a.x}px, ${a.y}px) translate(-50%, -50%)` },
    { transform: `translate(${mid.x}px, ${mid.y}px) translate(-50%, -50%) scale(${(1 + scale) / 2 + 0.2})`, offset: 0.5 },
    { transform: `translate(${b.x}px, ${b.y}px) translate(-50%, -50%) scale(${scale})` },
  ], { duration: ms, easing: 'ease-in-out', fill: 'forwards' }).finished.catch(() => {});
}

/**
 * Wrap thief v (the hero at hero.x, hero.y), give back what it took to `folk`,
 * put it in the van. say() is called once it is wrapped (what the voice says
 * then); thanks() once its owner has it back.
 */
export async function capture(ctx, { city, hero, v, folk, van, say, thanks }) {
  v.caught = true;
  v.el.classList.remove('wanted', 'dodge');
  hero.shoot();
  await shoot(city, { x: hero.x, y: hero.y }, { x: v.x, y: v.y });
  if (!ctx.alive) return;
  v.el.querySelector('.sh-vil-body').append(h('div', { class: 'sh-cocoon' }));
  v.el.classList.add('wrapped');
  shSfx.wrap();
  [0, 1, 2].forEach((i) => setTimeout(() => ctx.alive && shSfx.squeak(i), 450 + i * 200));
  const said = say();
  await sleep(900);
  if (!ctx.alive) return;

  // what it took floats home
  const loot = h('div', { class: 'sh-fly' }, v.kind.loot.e);
  city.append(loot);
  const owner = inCity(city, folk);
  const homeFlight = fly(loot, { x: v.x, y: v.y }, { x: owner.x, y: owner.y - folk.offsetHeight * 0.4 }, 900, { lift: 90 }).then(async () => {
    loot.remove();
    if (!ctx.alive) return;
    shSfx.home();
    folk.querySelector('.sh-sad')?.remove();
    folk.append(h('span', { class: 'sh-heart' }, '❤️'), h('span', { style: { fontSize: '.6em' } }, v.kind.loot.e));
    folk.classList.add('happy');
    sparkle(folk, 8);
    await said;
    if (ctx.alive) await thanks();
  });

  // the cocoon goes into the van
  const car = inCity(city, van.el);
  v.el.style.translate = ''; // the flight below places it
  const into = fly(v.el, { x: v.x, y: v.y }, { x: car.x, y: car.y }, 1000, { lift: 150, scale: 0.35 }).then(() => {
    v.el.remove();
    if (ctx.alive) { van.add(); shSfx.squeak(3); }
  });
  await Promise.all([homeFlight, into]);
}
