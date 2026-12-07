// Stickers in the studio are real elements on a layer above the drawing, so
// they stay crisp and can be moved with a finger after they are stuck on.
// Tap a sticker: it says its name and shows big ➖ ➕ 🔄 buttons to resize or
// turn it (studio/sticker-edit.js). Drag it: it moves. Hold it still, or
// drop it on the 🗑️: it goes away. Placing one is an undoable action;
// clearing the page removes them all (and undo brings them back).
// A sticker is an emoji ({ e }) or a picture of a pack ({ img }).
import { h, flash } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { sfx } from '../../core/sfx.js';
import { makeDraggable } from '../../core/grab.js';
import { hits } from '../../core/drag.js';
import { makeStickerEdit } from './sticker-edit.js';

useStyle('studio-stickers', `
.studio-stickers { position: absolute; inset: 0; pointer-events: none; }
.st-sticker { position: absolute; transform: translate(-50%, -50%); line-height: 1; pointer-events: auto; padding: 2px; }
.st-sticker span { display: block; }
.st-sticker img, .st-face img { display: block; width: 1em; height: 1em; object-fit: contain; pointer-events: none; }
.st-sticker.sel { outline: 4px dashed var(--accent); outline-offset: 4px; border-radius: 12px; }
.st-sticker.hop span { animation: bounce .5s; }
.st-sticker.bye { transition: scale .25s, opacity .25s; scale: .2; opacity: 0; }
`);

const HOLD_MS = 800;

/** What a sticker looks like: its emoji, or its picture (1em square). */
export function stickerFace(item) {
  if (!item.img) return h('span', { class: 'st-face' }, item.e);
  return h('span', { class: 'st-face' }, h('img', { src: item.img, alt: '', draggable: 'false' }));
}

const turn = (el) => { el.style.transform = `translate(-50%, -50%) rotate(${el._rot}deg)`; };

/**
 * paper: the surface (wrap, add()); say(item): speak a word;
 * sayText(text): speak a sentence; trash(): the 🗑️ button to drop stickers on.
 */
export function makeStickerLayer(paper, { say, sayText, trash }) {
  const layer = h('div', { class: 'studio-stickers' });
  paper.wrap.append(layer);
  const edit = makeStickerEdit(layer, {
    sayText,
    resize: (el, k) => { el._size = Math.min(420, Math.max(36, el._size * k)); el.style.fontSize = `${el._size}px`; },
    rotate: (el) => { el._rot = (el._rot + 45) % 360; turn(el); },
  });

  const remove = (el) => {
    sfx.pop();
    edit.close();
    el.classList.add('bye');
    setTimeout(() => el.remove(), 260);
  };

  /** Stick `item` at (x, y) CSS px of the paper, size in px. */
  function place(item, x, y, size) {
    const r = paper.wrap.getBoundingClientRect();
    const el = h('div', { class: 'st-sticker', style: { left: `${(x / r.width) * 100}%`, top: `${(y / r.height) * 100}%`, fontSize: `${size}px` } },
      stickerFace(item));
    Object.assign(el, { _item: item, _size: size, _rot: 0 });
    layer.append(el);
    let hold = null;
    const cancelHold = () => { clearTimeout(hold); hold = null; };
    el.addEventListener('pointerdown', () => { hold = setTimeout(() => { hold = null; el.dataset.held = '1'; remove(el); }, HOLD_MS); }, true);
    makeDraggable(el, {
      area: paper.wrap,
      enabled: () => !el.dataset.held,
      onTap: () => {
        cancelHold();
        if (el.dataset.held) return;
        flash(el, 'hop', 500);
        say(item);
        edit.open(el);
      },
      onPick: () => { cancelHold(); edit.close(); },
      onDrop: (pt) => {
        if (trash && hits(pt, trash(), 16)) remove(el);
        else sfx.drop();
        return true;
      },
    });
    el.addEventListener('pointerup', cancelHold);
    paper.add({ type: 'dom-sticker', onUndo: () => { if (edit.target() === el) edit.close(); el.remove(); } });
    return el;
  }

  /** Remove every sticker (for "clear page"); returns them so undo can restore. */
  function removeAll() {
    edit.close();
    const all = [...layer.querySelectorAll('.st-sticker')];
    all.forEach((el) => el.remove());
    return all;
  }
  const restore = (els) => layer.append(...els);

  /** Every sticker with its place (CSS px of the paper), size and turn, for the gallery photo. */
  function list() {
    const r = paper.wrap.getBoundingClientRect();
    return [...layer.querySelectorAll('.st-sticker:not(.bye)')].map((el) => ({
      item: el._item,
      img: el.querySelector('img'),
      x: (parseFloat(el.style.left) / 100) * r.width,
      y: (parseFloat(el.style.top) / 100) * r.height,
      size: el._size,
      rot: el._rot,
    }));
  }

  return { place, removeAll, restore, list, deselect: () => edit.close(), count: () => layer.querySelectorAll('.st-sticker').length };
}
