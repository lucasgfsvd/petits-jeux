// The gift after a star: a box pops open over the game, the next sticker
// comes out big, says its name, and flies off to the album.
import { h, sleep } from '../core/ui.js';
import { word } from '../core/i18n.js';
import { useStyle } from '../core/style.js';
import { sfx } from '../core/sfx.js';
import { nextSticker, addSticker } from './store.js';

useStyle('album-gift', `
.gift { position: fixed; inset: 0; z-index: 7000; display: grid; place-items: center; pointer-events: none; }
.gift img { width: min(42vmin, 260px); height: auto; filter: drop-shadow(0 10px 14px rgba(0,0,0,.3)); }
`);

/** Give the next sticker (nothing when the album is full). */
export async function openGift(ctx, screen) {
  const s = nextSticker();
  if (!s) return null;
  const got = addSticker(s);
  const img = h('img', { src: s.img, alt: '' });
  const box = h('div', { class: 'gift' }, img);
  screen.append(box);
  sfx.good();
  img.animate([{ transform: 'scale(.2) rotate(-20deg)', opacity: 0 }, { transform: 'scale(1.1) rotate(5deg)', opacity: 1, offset: 0.6 },
    { transform: 'scale(1)', opacity: 1 }], { duration: 600, easing: 'ease-out' });
  ctx.say(word(s));
  await sleep(1300);
  await img.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'translate(40vw, -45vh) scale(.2)', opacity: 0.4 }],
    { duration: 600, easing: 'ease-in', fill: 'forwards' }).finished;
  box.remove();
  return got;
}
