// The album itself: pages of stickers won, empty places for the ones to come.
// Touching a sticker says its name. ⬅️ goes back home.
import { h } from '../core/ui.js';
import { word } from '../core/i18n.js';
import { speakable } from '../core/spoken.js';
import { useStyle } from '../core/style.js';
import { ORDER, PAGE, wonIds } from './store.js';

useStyle('album-view', `
.album { height: 100%; overflow-y: auto; -webkit-overflow-scrolling: touch; padding: calc(var(--safe-top) + 12px) 16px 40px; }
.album-page { display: grid; grid-template-columns: repeat(${PAGE}, 1fr); gap: 12px; background: #fff; border-radius: 26px; box-shadow: var(--shadow); padding: 16px; margin: 14px 0; }
.album-slot { aspect-ratio: 1; border-radius: 18px; border: 4px dashed #e0d6c8; display: grid; place-items: center; }
.album-slot img { width: 86%; height: auto; }
.album-slot.got { border: 0; background: #fff8e1; }
.album-back { font-size: 46px; width: 92px; height: 92px; border-radius: 26px; background: #fff; box-shadow: var(--shadow); }
`);

export function renderAlbum(root, back) {
  const got = new Set(wonIds());
  const pages = Math.max(1, Math.ceil((got.size + 1) / PAGE));
  const slot = (s) => (got.has(s.id)
    ? speakable(h('div', { class: 'album-slot got' }, h('img', { src: s.img, alt: '' })), word(s))
    : h('div', { class: 'album-slot' }));
  root.replaceChildren(h('div', { class: 'album' },
    h('button', { class: 'album-back', 'aria-label': 'back', onclick: back }, '⬅️'),
    ...Array.from({ length: pages }, (_, p) => h('div', { class: 'album-page' }, ...ORDER.slice(p * PAGE, p * PAGE + PAGE).map(slot)))));
}
