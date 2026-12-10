// A page is full! In the gift scene (album/gift.js): the full page comes up
// with its six stickers, then the page's prize rises big (a kart, a hat for
// the fox, an outfit) among sparkles and is said. It is kept at once
// (album/prizes.js), so the game that uses it offers it.
import { h } from '../core/ui.js';
import { word } from '../core/i18n.js';
import { sfx } from '../core/sfx.js';
import { useStyle } from '../core/style.js';
import { albumPhrase } from '../data/phrases-album.js';
import { ORDER, PAGE } from './store.js';
import { givePrize } from './prizes.js';
import { prizeLook } from './prize-look.js';
import { rays, burst } from './gift-box.js';

useStyle('album-prize-show', `
.gift-page { position: absolute; left: 50%; top: 50%; width: min(62vmin, 420px); translate: -50% -50%; display: grid; grid-template-columns: repeat(3, 1fr);
  gap: 8px; padding: 18px; border-radius: 22px; background: #fffdf6; box-shadow: 0 0 0 8px #ffca28, 0 14px 0 rgba(0,0,0,.15); }
.gift-page img { width: 100%; aspect-ratio: 1; object-fit: contain; }
.gift-page .ok { position: absolute; right: -26px; top: -26px; font-size: 64px; }
.gift-prize { position: absolute; left: 50%; top: 52%; translate: -50% -50%; display: grid; place-items: center; }
.gift-prize .gift-rays { left: 50%; top: 50%; translate: -50% -50%; opacity: 1; }
`);

/** Show the prize of full page `page`; wait(ms, ...anims) is the gift's skippable wait. */
export async function showPrize(ctx, scene, page, wait) {
  const prize = givePrize(page);
  if (!prize) return null;
  const card = h('div', { class: 'gift-page' },
    ...ORDER.slice(page * PAGE, page * PAGE + PAGE).map((s) => h('img', { src: s.img, alt: '' })), h('span', { class: 'ok' }, '🎉'));
  scene.append(card);
  sfx.fanfare();
  ctx.say(`${albumPhrase('pageFull')} ${albumPhrase('prizeIs', word(prize))}`);
  await wait(800, card.animate([{ scale: 0.3, opacity: 0 }, { scale: 1.06, opacity: 1, offset: 0.6 }, { scale: 1, opacity: 1 }],
    { duration: 380, easing: 'ease-out', fill: 'forwards' }));
  if (!ctx.alive) return prize;

  const px = Math.min(Math.round(Math.min(innerWidth, innerHeight) * 0.5), 340);
  const pic = prizeLook(prize, px);
  const glow = rays();
  const show = h('div', { class: 'gift-prize' }, glow, pic);
  card.animate([{ scale: 1, opacity: 1 }, { scale: 0.4, opacity: 0, translate: '-50% -120%' }], { duration: 350, fill: 'forwards' });
  scene.append(show);
  sfx.good();
  burst(show, 16, 220);
  const rise = pic.animate([{ transform: 'scale(.2) rotate(-12deg)', opacity: 0 }, { transform: 'scale(1.12) rotate(4deg)', opacity: 1, offset: 0.65 },
    { transform: 'none', opacity: 1 }], { duration: 450, easing: 'ease-out', fill: 'forwards' });
  await wait(1300, rise);
  card.remove();
  await wait(250, show.animate([{ opacity: 1 }, { opacity: 0, scale: 0.8 }], { duration: 250, fill: 'forwards' }));
  return prize;
}
