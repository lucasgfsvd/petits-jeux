// The sticker album, kept on the iPad (store key 'album'): which stickers were
// won, in the order they are given — one from each picture pack in turn
// (data/stickers-packs.js), so every page mixes packs. PAGE stickers fill a
// page; a full page gives a prize (album/prizes.js).
import { get, set } from '../core/store.js';
import { stickerPacks } from '../data/stickers-packs.js';

export const PAGE = 6;

/** Every sticker in the order the album gives them. */
export const ORDER = (() => {
  const out = [];
  const longest = Math.max(...stickerPacks.map((p) => p.items.length));
  for (let i = 0; i < longest; i++) for (const p of stickerPacks) if (p.items[i]) out.push(p.items[i]);
  return out;
})();

const state = () => get('album') || { got: [] };

/** The ids won so far, oldest first. */
export const wonIds = () => state().got;

/** The stickers won, oldest first. */
export const wonStickers = () => state().got.map((id) => ORDER.find((s) => s.id === id)).filter(Boolean);

/** The next sticker to give (or null when the album is full). */
export const nextSticker = () => ORDER.find((s) => !state().got.includes(s.id)) || null;

/** Put a sticker in the album → { sticker, page, pageDone }. */
export function addSticker(sticker) {
  const got = [...state().got, sticker.id];
  set('album', { ...state(), got });
  return { sticker, page: Math.floor((got.length - 1) / PAGE), pageDone: got.length % PAGE === 0 };
}
