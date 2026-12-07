// Big picture buttons next to a tapped sticker: ➖ smaller, ➕ bigger,
// 🔄 turn. Each one says what it did. Touching the paper, picking the
// sticker up or tapping another sticker closes them.
import { h, flash } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { sfx } from '../../core/sfx.js';
import { studioPhrase } from '../../data/phrases-studio.js';

useStyle('studio-sticker-edit', `
.st-edit { position: absolute; display: flex; flex-direction: column; gap: 8px; pointer-events: auto; z-index: 30; }
.st-edit[hidden] { display: none; }
.st-edit button { width: 64px; height: 64px; border-radius: 50%; background: #fff; box-shadow: var(--shadow); font-size: 34px; line-height: 1; }
`);

const GAP = 14;

/** layer: the sticker layer; resize(el, factor), rotate(el): change a sticker; sayText(text). */
export function makeStickerEdit(layer, { resize, rotate, sayText }) {
  let target = null;
  const act = (icon, fn, key) => {
    const b = h('button', {}, icon);
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!target) return;
      fn(target);
      sfx.flip();
      flash(b, 'hop', 400);
      sayText(studioPhrase(key));
      setTimeout(position, 0);
    });
    return b;
  };
  const box = h('div', { class: 'st-edit', hidden: true },
    act('➕', (el) => resize(el, 1.3), 'bigger'),
    act('➖', (el) => resize(el, 1 / 1.3), 'smaller'),
    act('🔄', (el) => rotate(el), 'turn'));
  layer.append(box);

  function position() {
    if (!target) return;
    const lr = layer.getBoundingClientRect();
    const sr = target.getBoundingClientRect();
    const bw = 64;
    const bh = 3 * 64 + 2 * 8;
    let left = sr.right - lr.left + GAP;
    if (left + bw > lr.width - 4) left = sr.left - lr.left - GAP - bw;
    left = Math.min(Math.max(4, left), lr.width - bw - 4);
    const top = Math.min(Math.max(4, sr.top - lr.top + sr.height / 2 - bh / 2), lr.height - bh - 4);
    box.style.left = `${left}px`;
    box.style.top = `${top}px`;
  }

  function close() {
    target?.classList.remove('sel');
    target = null;
    box.hidden = true;
  }

  function open(el) {
    close();
    target = el;
    el.classList.add('sel');
    box.hidden = false;
    position();
  }

  return { open, close, target: () => target };
}
