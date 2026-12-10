// The album on the home: a big book button in the top bar with the number of
// stickers won; touching it opens the album (album/view.js).
import { h } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { wonIds } from './store.js';

useStyle('album-button', `
.album-btn { position: relative; min-width: 92px; min-height: 88px; font-size: 52px; line-height: 1; padding: 8px 14px; border-radius: 24px; background: var(--card); box-shadow: var(--shadow); }
.album-btn .n { position: absolute; right: -6px; bottom: -6px; font-size: 18px; font-weight: 800; background: var(--accent); border-radius: 12px; padding: 2px 7px; }
`);

/** onOpen(): show the album. */
export function albumButton(onOpen) {
  const n = wonIds().length;
  return h('button', { class: 'album-btn', 'aria-label': 'album', onclick: onOpen }, '📒', n ? h('span', { class: 'n' }, String(n)) : null);
}
