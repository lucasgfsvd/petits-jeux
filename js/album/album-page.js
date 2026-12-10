// One page of the album book (album/view.js): six places; a won sticker is
// stuck on its place a little crooked like a real sticker (the newest one
// sparkles), an empty place shows a faint outline of the sticker to come.
// In the corner, the page's prize: shown once the page is full, a waiting
// gift before. Touching a sticker or the prize says its word.
import { h, flash } from '../core/ui.js';
import { word } from '../core/i18n.js';
import { useStyle } from '../core/style.js';
import { sfx } from '../core/sfx.js';
import { speak } from '../core/speech.js';
import { albumPhrase } from '../data/phrases-album.js';
import { ORDER, PAGE } from './store.js';
import { prizeOfPage, wonPrizeIds } from './prizes.js';
import { prizeLook } from './prize-look.js';

useStyle('album-page', `
.ab-page { position: relative; height: 100%; display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(2, 1fr);
  gap: clamp(10px, 2.4vmin, 22px); padding: clamp(14px, 3vmin, 28px) clamp(110px, 17vmin, 150px) clamp(14px, 3vmin, 28px) clamp(26px, 5vmin, 48px); }
.ab-place { position: relative; min-width: 88px; min-height: 88px; border-radius: 22px; border: 4px dashed #e6d9c3; display: grid; place-items: center; }
.ab-place img { width: 78%; height: 78%; object-fit: contain; pointer-events: none; }
.ab-place.empty img { filter: brightness(0); opacity: .08; }
.ab-place.got { border-color: transparent; }
.ab-place.got img { width: 86%; height: 86%; rotate: var(--tilt);
  filter: drop-shadow(3px 0 0 #fff) drop-shadow(-3px 0 0 #fff) drop-shadow(0 3px 0 #fff) drop-shadow(0 -3px 0 #fff) drop-shadow(0 5px 4px rgba(0,0,0,.25)); }
.ab-place.new::after { content: '✨'; position: absolute; right: 4%; top: 2%; font-size: clamp(28px, 5vmin, 44px); animation: ab-twinkle 1.1s ease-in-out infinite; }
.ab-place.new::before { content: ''; position: absolute; inset: 6%; border-radius: 50%; background: radial-gradient(rgba(255,213,79,.55), transparent 70%); animation: ab-glow 1.6s ease-in-out infinite; }
@keyframes ab-twinkle { 50% { transform: scale(1.4) rotate(20deg); opacity: .5; } }
@keyframes ab-glow { 50% { transform: scale(1.15); opacity: .4; } }
.ab-place.hop img { animation: bounce .5s; }
.ab-place.nope { animation: wiggle .5s; }
.ab-prize { position: absolute; right: clamp(10px, 2vmin, 20px); bottom: clamp(10px, 2vmin, 20px); width: clamp(96px, 15vmin, 130px); height: clamp(96px, 15vmin, 130px);
  border-radius: 24px; display: grid; place-items: center; background: #fff8e1; box-shadow: 0 0 0 5px #ffca28; }
.ab-prize.wait { background: transparent; box-shadow: none; border: 4px dashed #e6d9c3; font-size: clamp(48px, 8vmin, 70px); }
.ab-prize.wait span { opacity: .35; }
.ab-prize.hop { animation: bounce .5s; }
`);

const tilt = (id) => `${([...id].reduce((a, c) => a + c.charCodeAt(0), 0) % 13) - 6}deg`;

const touch = (el, fn) => el.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(); });

/** Page p of the album: got = Set of won ids, newest = the newest id. */
export function albumPage(p, got, newest) {
  const places = ORDER.slice(p * PAGE, p * PAGE + PAGE).map((s) => {
    const has = got.has(s.id);
    const el = h('div', { class: `ab-place ${has ? 'got' : 'empty'}${s.id === newest ? ' new' : ''}`, style: { '--tilt': tilt(s.id) } },
      h('img', { src: s.img, alt: '', draggable: 'false' }));
    touch(el, has
      ? () => { sfx.tap(); flash(el, 'hop', 500); speak(word(s)); }
      : () => { sfx.soft(); flash(el, 'nope', 500); speak(albumPhrase('soon')); });
    return el;
  });
  return h('div', { class: 'ab-page' }, ...places, prizeCorner(p));
}

function prizeCorner(p) {
  const prize = prizeOfPage(p);
  if (!prize) return null;
  const won = wonPrizeIds().includes(prize.id);
  const el = won
    ? h('div', { class: 'ab-prize' }, prizeLook(prize, 110))
    : h('div', { class: 'ab-prize wait' }, h('span', {}, '🎁'));
  touch(el, () => {
    sfx.tap();
    flash(el, 'hop', 500);
    speak(won ? word(prize) : albumPhrase('prizeSoon'));
  });
  return el;
}
