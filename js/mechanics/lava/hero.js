// The little animal: it stands in a SEAT of a spot (lava/room.js), so it
// rides along with its spot; hopping re-seats it and plays the jump as an arc
// from where it was (FLIP, one WAAPI animation). Its moods: nervous little
// hops while the lava waits at its toes, the hot-feet dance when the lava
// catches it (steam, and its own funny touch: the cat's tail smokes, the dog
// blows on its paws), a cheer when it is safe.
import { h, sleep } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { word } from '../../core/i18n.js';
import { lavaSfx } from './sounds.js';

useStyle('lava-hero', `
.lava-hero { position: absolute; left: 0; top: 0; width: 112px; height: 112px; transform: translate(-50%, -86%); z-index: 7;
  display: grid; place-items: end center; touch-action: none; }
.lava-face { display: block; font-size: clamp(70px, 11vmin, 92px); line-height: 1; transform-origin: 50% 100%; }
.lava-hero.nervous .lava-face { animation: lava-nervous .32s ease-in-out infinite alternate; }
@keyframes lava-nervous { from { translate: 0 0; rotate: -5deg; } to { translate: 0 -12px; rotate: 5deg; } }
.lava-hero.hot .lava-face { animation: lava-hot .26s ease-in-out infinite alternate; }
@keyframes lava-hot { 0% { translate: -6px 0; rotate: -14deg; scale: 1 .9; } 100% { translate: 6px -34px; rotate: 14deg; scale: .95 1.08; } }
.lava-hero.cheer .lava-face { animation: lava-cheer .4s ease-in-out 3 alternate; }
@keyframes lava-cheer { to { translate: 0 -26px; scale: 1.12; } }
.lava-hero.land .lava-face { animation: lava-land .3s ease-out; }
@keyframes lava-land { 40% { scale: 1.15 .82; } }
.lava-puff { position: absolute; pointer-events: none; line-height: 1; z-index: 8; font-size: clamp(30px, 5vmin, 46px); }
`);

/** → { el, face, animal } — not placed yet (seat it with sit()). */
export function makeHero(animal) {
  const face = h('span', { class: 'lava-face' }, animal.e);
  const el = h('div', { class: 'lava-hero', 'aria-label': word(animal) }, face);
  return { el, face, animal };
}

/** Put the hero on a seat at once (no jump). */
export function sit(hero, seat) {
  hero.el.style.translate = '';
  seat.append(hero.el);
}

/** The seat's spot (its .lava-spot), or null. */
export const spotOf = (hero) => hero.el.closest('.lava-spot');

/** Jump to a seat in an arc from where the hero is now (also from a finger's drop). */
export async function hopTo(hero, seat, { high = 110, ms = 560 } = {}) {
  const a = hero.el.getBoundingClientRect();
  const from = spotOf(hero);
  sit(hero, seat);
  from?.classList.remove('held');
  spotOf(hero)?.classList.add('held');
  const b = hero.el.getBoundingClientRect();
  const dx = a.left - b.left;
  const dy = a.top - b.top;
  lavaSfx.hop();
  await hero.el.animate([{ translate: `${dx}px ${dy}px` }, { translate: `${dx / 2}px ${Math.min(dy, 0) / 2 - high}px`, offset: 0.5 },
    { translate: '0px 0px' }], { duration: ms, easing: 'ease-in-out' }).finished.catch(() => {});
  hero.el.classList.remove('land');
  void hero.el.offsetWidth;
  hero.el.classList.add('land');
}

/** Something rises from (x%, y%) of the hero and fades away. */
export function puff(hero, content, x, y, { dx = 0, dy = -90, ms = 1000 } = {}) {
  const el = h('span', { class: 'lava-puff', style: { left: `${x}%`, top: `${y}%` } }, content);
  hero.el.append(el);
  el.animate([{ translate: '-50% -50%', opacity: 1, scale: 0.6 }, { translate: `calc(-50% + ${dx}px) calc(-50% + ${dy}px)`, opacity: 0, scale: 1.4 }],
    { duration: ms, easing: 'ease-out' }).onfinish = () => el.remove();
}

/** The nervous little hops of an animal with the lava at its toes. */
export const nervous = (hero, on) => hero.el.classList.toggle('nervous', on);

/** The hot-feet dance with steam and the animal's own funny touch (~1.8 s). */
export async function hotFeet(hero) {
  const { fx, fxAt: [fxX, fxY] = [80, 20] } = hero.animal;
  hero.el.classList.remove('nervous');
  hero.el.classList.add('hot');
  lavaSfx.sizzle();
  lavaSfx.hotFeet();
  for (let i = 0; i < 6; i++) {
    puff(hero, '💨', 30 + (i % 2) * 40, 96, { dx: (i % 2 ? 30 : -30), dy: -70 });
    if (fx && i % 2 === 0) puff(hero, fx, fxX, fxY, { dx: fxX > 50 ? 40 : -40, dy: -60, ms: 900 });
    await sleep(300);
  }
  hero.el.classList.remove('hot');
}

/** A happy hop. */
export function cheer(hero) {
  hero.el.classList.remove('nervous', 'cheer');
  void hero.el.offsetWidth;
  hero.el.classList.add('cheer');
  setTimeout(() => hero.el.classList.remove('cheer'), 1300);
}
