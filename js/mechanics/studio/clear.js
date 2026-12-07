// Clearing the page asks first, so a stray tap never wipes a drawing:
// the 🗑️ makes the page shake and a big green ✔️ appear; only that ✔️
// clears (and ↩️ brings everything back right after). Touching anywhere
// else, or waiting, keeps the drawing.
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { sfx } from '../../core/sfx.js';
import { studioPhrase } from '../../data/phrases-studio.js';

useStyle('studio-clear', `
.studio-paper.shake { animation: studio-shake .45s ease-in-out 2; }
@keyframes studio-shake { 0%, 100% { translate: 0; } 20% { translate: -14px; } 40% { translate: 12px; } 60% { translate: -8px; } 80% { translate: 6px; } }
.studio-ask { position: absolute; inset: 0; z-index: 40; display: grid; place-items: center; background: rgba(255,255,255,.55); }
.studio-ask[hidden] { display: none; }
.studio-yes { width: 170px; height: 170px; border-radius: 50%; background: #43a047; color: #fff; font-size: 110px; line-height: 1;
  box-shadow: 0 10px 30px rgba(0,0,0,.3); animation: studio-pulse 1s ease-in-out infinite alternate; }
@keyframes studio-pulse { from { scale: 1; } to { scale: 1.1; } }
.studio-paper.wipe canvas, .studio-paper.wipe .studio-stickers { animation: studio-wipe .35s ease-in; }
@keyframes studio-wipe { from { opacity: 1; scale: 1; } to { opacity: 0; scale: .85; } }
`);

const WAIT_MS = 6000;
const ARM_MS = 350; // the ✔️ ignores touches this soon after it appears

/** wrap: the paper; clear(): wipe it; sayText(text): speak. */
export function makeClearAsk(wrap, { clear, sayText }) {
  let timer = null;
  let shownAt = 0;
  const yes = h('button', { class: 'studio-yes' }, '✔');
  const veil = h('div', { class: 'studio-ask', hidden: true }, yes);
  wrap.append(veil);

  const hide = () => { clearTimeout(timer); veil.hidden = true; };

  yes.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (Date.now() - shownAt < ARM_MS) return;
    hide();
    wrap.classList.add('wipe');
    sfx.pop();
    setTimeout(() => { wrap.classList.remove('wipe'); clear(); sayText(studioPhrase('cleared')); }, 330);
  });
  veil.addEventListener('pointerdown', (e) => {
    if (e.target !== veil) return;
    e.preventDefault();
    hide();
    sfx.tap();
    sayText(studioPhrase('keep'));
  });

  /** The 🗑️ was touched. */
  function ask() {
    if (!veil.hidden) return;
    wrap.classList.remove('shake');
    void wrap.offsetWidth;
    wrap.classList.add('shake');
    setTimeout(() => wrap.classList.remove('shake'), 950);
    sfx.flip();
    shownAt = Date.now();
    veil.hidden = false;
    sayText(studioPhrase('clearAsk'));
    timer = setTimeout(hide, WAIT_MS);
  }

  return { ask, hide, open: () => !veil.hidden };
}
