// Stickers in the studio are real elements on a layer above the drawing, so
// they stay crisp and can be moved with a finger after they are stuck on.
// Tap a sticker: it says its name. Drag it: it moves. Hold it still, or drop
// it on the 🗑️: it goes away. Placing one is an undoable action; clearing
// the page removes them all (and undo brings them back).
import { h, flash } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { sfx } from '../../core/sfx.js';
import { makeDraggable } from '../../core/grab.js';
import { hits } from '../../core/drag.js';

useStyle('studio-stickers', `
.studio-stickers { position: absolute; inset: 0; pointer-events: none; }
.st-sticker { position: absolute; transform: translate(-50%, -50%); line-height: 1; pointer-events: auto; padding: 2px; }
.st-sticker span { display: block; }
.st-sticker.hop span { animation: bounce .5s; }
.st-sticker.bye { transition: scale .25s, opacity .25s; scale: .2; opacity: 0; }
`);

const HOLD_MS = 800;

/**
 * paper: the surface (wrap, add()); say(item): speak a word; trash(): the 🗑️
 * button to drop stickers on.
 */
export function makeStickerLayer(paper, { say, trash }) {
  const layer = h('div', { class: 'studio-stickers' });
  paper.wrap.append(layer);

  const remove = (el) => {
    sfx.pop();
    el.classList.add('bye');
    setTimeout(() => el.remove(), 260);
  };

  /** Stick `item` at (x, y) CSS px of the paper, size in px. */
  function place(item, x, y, size) {
    const r = paper.wrap.getBoundingClientRect();
    const el = h('div', { class: 'st-sticker', style: { left: `${(x / r.width) * 100}%`, top: `${(y / r.height) * 100}%`, fontSize: `${size}px` } },
      h('span', {}, item.e));
    layer.append(el);
    let hold = null;
    const cancelHold = () => { clearTimeout(hold); hold = null; };
    el.addEventListener('pointerdown', () => { hold = setTimeout(() => { hold = null; el.dataset.held = '1'; remove(el); }, HOLD_MS); }, true);
    makeDraggable(el, {
      area: paper.wrap,
      enabled: () => !el.dataset.held,
      onTap: () => { cancelHold(); if (el.dataset.held) return; flash(el, 'hop', 500); say(item); },
      onPick: cancelHold,
      onDrop: (pt) => {
        if (trash && hits(pt, trash(), 16)) remove(el);
        else sfx.drop();
        return true;
      },
    });
    el.addEventListener('pointerup', cancelHold);
    paper.add({ type: 'dom-sticker', onUndo: () => el.remove() });
    return el;
  }

  /** Remove every sticker (for "clear page"); returns them so undo can restore. */
  function removeAll() {
    const all = [...layer.children];
    all.forEach((el) => el.remove());
    return all;
  }
  const restore = (els) => layer.append(...els);

  return { place, removeAll, restore };
}
