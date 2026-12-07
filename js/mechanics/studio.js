// Toy: the painting studio. Three brushes (plain, glitter, neon) in 11 inks
// (one is a rainbow) and 3 sizes, an eraser, a paint pot, 8 shapes, picture
// sticker packs and emoji sheets, scenes and colouring pages, undo, a clear
// that asks first, and a gallery of saved drawings. Every button and choice
// says its name. Stuck-on stickers move with a finger, grow, shrink and turn.
import { h } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { label } from '../core/i18n.js';
import { shapes } from '../data/basics.js';
import { stickerPacks } from '../data/stickers-packs.js';
import { BLANK } from '../data/studio-scenes.js';
import { toyPhrase } from '../data/phrases-toys.js';
import { toolWords, sizeWords, studioPhrase } from '../data/phrases-studio.js';
import { makeSurface } from './studio/surface.js';
import { makeToolbar, INKS, SIZES } from './studio/toolbar.js';
import { makeStickerLayer } from './studio/stickers.js';
import { makeBackdrop } from './studio/backdrop.js';
import { makeClearAsk } from './studio/clear.js';
import { floodFill } from './studio/fill.js';
import { snapshot } from './studio/snapshot.js';
import { saveDrawing } from './studio/gallery-store.js';

const STAMP = 3.5; // shapes and stickers are this many times the brush width

export function round(ctx) {
  const state = { tool: 'brush', brush: 'plain', ink: INKS[0], size: SIZES[1], shape: shapes[0], sticker: stickerPacks[0].items[0] };
  const paper = makeSurface();
  const say = (item) => ctx.say(label(item));
  const sayText = (text) => ctx.say(text);
  const pageEmpty = () => paper.isEmpty() && backdrop.isBlank();

  function setBackdrop(item) {
    const before = backdrop.set(item);
    paper.add({ type: 'scene', onUndo: () => backdrop.restore(before) });
  }

  const bar = makeToolbar(state, {
    say,
    onTool: (t) => { sfx.tap(); say(toolWords[t]); },
    onInk: (c) => { sfx.tap(); say(c); },
    onSize: (i) => { sfx.tap(); say(sizeWords[i]); },
    onBrush: (k) => { sfx.tap(); say(k); },
    onShape: (s) => { sfx.tap(); say(s); },
    onSticker: (it) => { sfx.tap(); say(it); },
    onScene: (s) => { sfx.flip(); setBackdrop(s); say(s); },
    onPhoto: (url) => {
      sfx.flip();
      const gone = stickers.removeAll();
      paper.add({ type: 'clear', onUndo: () => stickers.restore(gone) });
      setBackdrop({ kind: 'photo', src: url });
      sayText(studioPhrase('loaded'));
    },
    onEmptyGallery: () => { sfx.tap(); sayText(studioPhrase('galleryEmpty')); },
    onUndo: () => { clearAsk.hide(); if (paper.undo()) { sfx.flip(); say(toolWords.undo); } },
    onClear: () => {
      stickers.deselect();
      if (pageEmpty()) { sfx.tap(); sayText(studioPhrase('alreadyBlank')); return; }
      clearAsk.ask();
    },
    onSave: async () => {
      stickers.deselect();
      if (pageEmpty() && !stickers.count()) { sfx.tap(); sayText(studioPhrase('emptySave')); return; }
      paper.wrap.classList.add('flash-photo');
      setTimeout(() => paper.wrap.classList.remove('flash-photo'), 500);
      sfx.good();
      try {
        const blob = await snapshot(paper, backdrop, stickers);
        if (blob) await saveDrawing(blob);
        sayText(studioPhrase('saved'));
      } catch { sayText(studioPhrase('saved')); }
    },
  });
  ctx.stage.append(bar.tools, h('div', { class: 'studio-main' }, paper.wrap, bar.drawer, bar.bottom), bar.pageBtns);
  paper.fit();
  const backdrop = makeBackdrop(paper);
  const stickers = makeStickerLayer(paper, { say, sayText, trash: () => bar.trash });
  const clearAsk = makeClearAsk(paper.wrap, {
    clear: () => {
      const gone = stickers.removeAll();
      const before = backdrop.set(BLANK);
      paper.add({ type: 'clear', onUndo: () => { stickers.restore(gone); backdrop.restore(before); } });
    },
    sayText,
  });

  const strokes = new Map();
  const stampSize = () => Math.round(state.size * STAMP + 40);

  paper.canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    bar.closeDrawer();
    stickers.deselect();
    const p = paper.at(e);
    if (state.tool === 'shape') {
      sfx.drop();
      paper.add({ type: 'shape', shape: state.shape, x: p.x, y: p.y, size: stampSize(), color: state.ink.hex, hue: Math.random() * 360 });
      return;
    }
    if (state.tool === 'sticker') {
      sfx.pop();
      stickers.place(state.sticker, p.x, p.y, stampSize()); // a movable sticker (studio/stickers.js)
      if (Math.random() < 0.5) say(state.sticker);
      return;
    }
    if (state.tool === 'bucket') {
      backdrop.ready().then(() => {
        const a = floodFill(paper, backdrop, p.x, p.y, state.ink, Math.floor(Math.random() * 360));
        if (a) { paper.add(a); sfx.drop(); }
      });
      return;
    }
    paper.canvas.setPointerCapture?.(e.pointerId);
    const erase = state.tool === 'eraser';
    strokes.set(e.pointerId, paper.add({
      type: 'stroke',
      pts: [p],
      width: erase ? state.size * 1.8 : state.size,
      color: erase ? '#000' : state.ink.hex,
      brush: state.brush,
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
