// The gift after a star (≤ 2.5 s): a gift box bounces in, wiggles, its lid
// pops off, the next sticker rises out big among sparkles and says its word,
// then flies to the little album book in the top corner. A touch skips to the
// next step. A sticker that fills a page also shows the page's prize
// (album/prize-show.js). When the album is full, a big star comes out instead.
import { h } from '../core/ui.js';
import { word } from '../core/i18n.js';
import { sfx } from '../core/sfx.js';
import { albumPhrase } from '../data/phrases-album.js';
import { nextSticker, addSticker, wonIds } from './store.js';
import { giftBox, rays, cornerBook, burst } from './gift-box.js';
import { showPrize } from './prize-show.js';

/** Steps that a touch cuts short: wait(ms, ...animations). */
function skipper(el) {
  let skip = null;
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); skip?.(); });
  return (ms, ...anims) => new Promise((resolve) => {
    const done = () => { clearTimeout(t); skip = null; anims.forEach((a) => a.finish?.()); resolve(); };
    const t = setTimeout(done, ms);
    skip = done;
  });
}

const BOUNCE_IN = [
  { transform: 'translateY(70vh) scale(.6)' }, { transform: 'translateY(-6vh) scale(1.05)', offset: 0.6 },
  { transform: 'translateY(2vh) scale(.97)', offset: 0.8 }, { transform: 'none' }];
const WIGGLE = [{ transform: 'rotate(0)' }, { transform: 'rotate(-8deg)' }, { transform: 'rotate(8deg)' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(0)' }];

/** Give the next sticker (or a big star when the album is full) → addSticker's result or null. */
export async function openGift(ctx, screen) {
  const s = nextSticker();
  const got = s ? addSticker(s) : null;
  const box = giftBox();
  const out = h('div', { class: 'gift-out' }, s ? h('img', { src: s.img, alt: '' }) : h('span', { class: 'big' }, '⭐'));
  const glow = rays();
  const spot = h('div', { class: 'spot' }, glow, box.el, out);
  const book = cornerBook(Math.max(0, wonIds().length - (s ? 1 : 0)));
  const scene = h('div', { class: 'gift', 'aria-hidden': 'true', 'data-no-ripple': '' }, spot, book.el);
  screen.append(scene);
  const wait = skipper(scene);
  const alive = () => ctx.alive && scene.isConnected;

  // the box bounces in and wiggles
  sfx.flip();
  await wait(450, box.el.animate(BOUNCE_IN, { duration: 450, easing: 'ease-out' }));
  if (!alive()) return got;
  await wait(250, box.el.animate(WIGGLE, { duration: 250 }));
  if (!alive()) return got;

  // pop! the lid flies off, the sticker rises big
  sfx.pop();
  burst(spot);
  box.lid.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(40%, -160%) rotate(50deg)', opacity: 0 }],
    { duration: 420, easing: 'ease-out', fill: 'forwards' });
  box.el.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(30%) scale(.9)' }], { duration: 450, delay: 150, fill: 'forwards' });
  glow.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, fill: 'forwards' });
  const rise = out.animate([{ transform: 'translateY(20%) scale(.2)', opacity: 0 }, { transform: 'translateY(-22%) scale(1.15)', opacity: 1, offset: 0.7 },
    { transform: 'translateY(-15%) scale(1)', opacity: 1 }], { duration: 450, easing: 'ease-out', fill: 'forwards' });
  sfx.chime(); // a soft bell for the reward
  ctx.say(s ? word(s) : albumPhrase('albumFull'));
  await wait(450, rise);
  if (!alive()) return got;
  const pulse = out.animate([{ scale: 1 }, { scale: 1.06 }, { scale: 1 }], { duration: 600, easing: 'ease-in-out' });
  await wait(600, pulse);
  if (!alive()) return got;

  // it flies to the album book in the corner
  const a = out.getBoundingClientRect();
  const b = book.el.getBoundingClientRect();
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  glow.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, fill: 'forwards' });
  const fly = out.animate([{ transform: 'translateY(-15%) scale(1)' },
    { transform: `translate(${dx}px, calc(${dy}px - 15%)) scale(.22) rotate(20deg)`, opacity: 0.9 }],
  { duration: 500, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'forwards' });
  sfx.whoosh(0.45);
  await wait(500, fly);
  out.remove();
  if (s) book.count.textContent = String(wonIds().length);
  sfx.drop();
  book.el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3) rotate(-8deg)' }, { transform: 'scale(1)' }], { duration: 300 });
  await wait(200);

  if (got?.pageDone && alive()) await showPrize(ctx, scene, got.page, wait);
  scene.remove();
  return got;
}
