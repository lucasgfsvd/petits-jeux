// Toy: the painting studio. Brushes in 11 colours (one is a rainbow) and 3
// sizes, an eraser, 8 shapes and over 100 stickers to stamp, undo and clear.
// Picking a colour, shape or sticker says its name. Stuck-on stickers can be
// moved with a finger, and go away when held or dropped on the 🗑️.
import { h } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { label } from '../core/i18n.js';
import { shapes } from '../data/basics.js';
import { stickerSheets } from '../data/stickers.js';
import { toyPhrase } from '../data/phrases-toys.js';
import { makeSurface } from './studio/surface.js';
import { makeToolbar, INKS, SIZES } from './studio/toolbar.js';
import { makeStickerLayer } from './studio/stickers.js';

const STAMP = 3.5; // shapes and stickers are this many times the brush width

export function round(ctx) {
  const state = { tool: 'brush', ink: INKS[0], size: SIZES[1], shape: shapes[0], sticker: stickerSheets[0].items[0] };
  const paper = makeSurface();
  const say = (item) => ctx.say(label(item));
  const bar = makeToolbar(state, {
    onInk: (c) => { sfx.tap(); say(c); },
    onShape: (s) => { sfx.tap(); say(s); },
    onSticker: (it) => { sfx.tap(); say(it); },
    onTool: () => sfx.tap(),
    onSize: () => sfx.tap(),
    onUndo: () => { if (paper.undo()) sfx.flip(); },
    onClear: () => {
      if (paper.isEmpty()) return;
      const gone = stickers.removeAll();
      paper.add({ type: 'clear', onUndo: () => stickers.restore(gone) });
      sfx.pop();
    },
  });
  ctx.stage.append(bar.tools, h('div', { class: 'studio-main' }, paper.wrap, bar.drawer, bar.bottom));
  paper.fit();
  const stickers = makeStickerLayer(paper, { say, trash: () => bar.tools.lastElementChild });

  const strokes = new Map();
  const inkColor = () => state.ink.hex;
  const stampSize = () => Math.round(state.size * STAMP + 40);

  paper.canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    bar.closeDrawer();
    const p = paper.at(e);
    if (state.tool === 'shape') {
      sfx.drop();
      paper.add({ type: 'shape', shape: state.shape, x: p.x, y: p.y, size: stampSize(), color: inkColor(), hue: Math.random() * 360 });
      return;
    }
    if (state.tool === 'sticker') {
      sfx.pop();
      stickers.place(state.sticker, p.x, p.y, stampSize()); // a movable sticker (studio/stickers.js)
      if (Math.random() < 0.5) say(state.sticker);
      return;
    }
    paper.canvas.setPointerCapture?.(e.pointerId);
    const erase = state.tool === 'eraser';
    strokes.set(e.pointerId, paper.add({
      type: 'stroke',
      pts: [p],
      width: erase ? state.size * 1.8 : state.size,
      color: erase ? '#000' : inkColor(),
      erase,
      hue: Math.floor(Math.random() * 360),
    }));
  });
  paper.canvas.addEventListener('pointermove', (e) => {
    const s = strokes.get(e.pointerId);
    if (!s) return;
    const p = paper.at(e);
    const last = s.pts[s.pts.length - 1];
    if (Math.hypot(p.x - last.x, p.y - last.y) > 2) paper.extend(s, p);
  });
  const up = (e) => strokes.delete(e.pointerId);
  paper.canvas.addEventListener('pointerup', up);
  paper.canvas.addEventListener('pointercancel', up);

  ctx.ask(() => toyPhrase('studio'));
  return new Promise(() => {});
}
