// The album: a book open on one page at a time (album/album-page.js), big
// ◀ ▶ buttons to turn the pages, dots for the pages under it, ⬅️ back home.
// It opens on the page of the newest sticker, which sparkles.
import { h, flash } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { sfx } from '../core/sfx.js';
import { speak } from '../core/speech.js';
import { sparkle } from '../core/celebrate.js';
import { albumPhrase } from '../data/phrases-album.js';
import { ORDER, PAGE, wonIds } from './store.js';
import { albumPage } from './album-page.js';

useStyle('album-view', `
.album { height: 100%; display: grid; grid-template-rows: auto 1fr auto; gap: 10px; padding: calc(var(--safe-top) + 12px) 16px 16px;
  background: radial-gradient(circle at 50% 30%, #fff8e1, #ffe0b2); }
.album-head { display: flex; align-items: center; gap: 16px; }
.album-back { font-size: 46px; width: 92px; height: 92px; border-radius: 26px; background: #fff; box-shadow: var(--shadow); }
.album-title { font-size: 54px; display: flex; align-items: center; gap: 10px; }
.album-title .n { font-size: 30px; font-weight: 800; background: var(--accent); border-radius: 16px; padding: 2px 12px; }
.album-main { display: flex; align-items: center; gap: 12px; min-height: 0; }
.album-turn { flex: none; width: 104px; height: 104px; border-radius: 50%; font-size: 52px; background: #fff; box-shadow: var(--shadow); color: #8d6e63; }
.album-turn.end { opacity: .35; }
.album-book { flex: 1; height: 100%; max-height: 640px; min-width: 0; border-radius: 30px; padding: 14px 14px 14px 30px; perspective: 1600px;
  background: linear-gradient(90deg, #6d4c41, #8d6e63 6%, #a1887f 50%, #8d6e63); box-shadow: 0 12px 0 rgba(0,0,0,.15), inset 0 0 0 4px rgba(255,255,255,.15); }
.album-sheet { position: relative; height: 100%; border-radius: 10px 22px 22px 10px; transform-origin: left center;
  background: linear-gradient(90deg, rgba(0,0,0,.14), transparent 5%), repeating-linear-gradient(#fffdf5 0 38px, #f6eedd 38px 40px); }
.album-sheet::before { content: ''; position: absolute; left: -22px; top: 8%; bottom: 8%; width: 18px;
  background: radial-gradient(circle, #cfd8dc 0 6px, #90a4ae 7px, transparent 8px) 0 0 / 18px 40px repeat-y; }
.album-dots { display: flex; justify-content: center; gap: 8px; flex-wrap: wrap; }
.album-dots i { width: 14px; height: 14px; border-radius: 50%; background: #d7ccc8; }
.album-dots i.on { background: #ff8f00; transform: scale(1.3); }
`);

/** The album in root; back() returns home. */
export function renderAlbum(root, back) {
  const ids = wonIds();
  const got = new Set(ids);
  const newest = ids.at(-1);
  // the pages with stickers, and one more to look forward to
  const pages = Math.min(Math.ceil(ORDER.length / PAGE), Math.floor(ids.length / PAGE) + 1);
  let p = newest ? Math.floor((ids.length - 1) / PAGE) : 0;

  const sheet = h('div', { class: 'album-sheet' });
  const book = h('div', { class: 'album-book' }, sheet);
  const dots = h('div', { class: 'album-dots', 'aria-hidden': 'true' });
  const prev = h('button', { class: 'album-turn prev', 'aria-label': 'previous' }, '◀');
  const next = h('button', { class: 'album-turn next', 'aria-label': 'next' }, '▶');

  function show(dir = 0) {
    sheet.replaceChildren(albumPage(p, got, newest));
    prev.classList.toggle('end', p === 0);
    next.classList.toggle('end', p === pages - 1);
    dots.replaceChildren(...Array.from({ length: pages }, (_, i) => h('i', { class: i === p ? 'on' : '' })));
    if (dir) sheet.animate([{ transform: `rotateY(${dir > 0 ? -70 : 70}deg)`, opacity: 0.3 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'ease-out' });
  }
  const turn = (btn, dir) => btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const to = p + dir;
    if (to < 0 || to >= pages) { sfx.soft(); flash(btn, 'wiggle', 500); return; }
    sfx.flip();
    p = to;
    show(dir);
  });
  turn(prev, -1);
  turn(next, 1);

  const backBtn = h('button', { class: 'album-back', 'aria-label': 'back' }, '⬅️');
  backBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); sfx.tap(); back(); });
  const title = h('div', { class: 'album-title', 'aria-hidden': 'true' }, '📒', ids.length ? h('span', { class: 'n' }, String(ids.length)) : null);
  title.addEventListener('pointerdown', () => { sfx.tap(); speak(albumPhrase('album')); });

  const album = h('div', { class: 'album' },
    h('div', { class: 'album-head' }, backBtn, title),
    h('div', { class: 'album-main' }, prev, book, next), dots);
  // no dead touch: a touch that nothing answered gets a soft sound and a page hop
  album.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, .ab-place, .ab-prize, .album-title')) return;
    sfx.soft();
    flash(sheet, 'wiggle', 500);
  });
  root.replaceChildren(album);
  show();
  speak(albumPhrase('album'));
  const fresh = sheet.querySelector('.ab-place.new');
  if (fresh) setTimeout(() => sparkle(fresh, 10), 300);
}
