// The studio's buttons, all pictures: tools on the left (brush, eraser,
// paint pot, shapes, stickers, scenes), page actions on the right (undo,
// clear, photo to the gallery, gallery), below the size (one button, each
// tap the next) and the colours (a strip that scrolls sideways).
// Grids of choices open in the drawer (studio/drawer.js).
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { shapeSvg } from '../../core/render.js';
import { colors } from '../../data/basics.js';
import { brushPreview } from './brushes.js';
import { stickerFace } from './stickers.js';
import { makeDrawer } from './drawer.js';

useStyle('studio', `
.game.studio .stage { flex-direction: row; align-items: stretch; gap: 12px; padding-top: 0; }
.studio-tools { display: flex; flex-direction: column; gap: 10px; justify-content: center; }
.studio-main { flex: 1; display: flex; flex-direction: column; gap: 10px; min-width: 0; position: relative; }
.studio-paper { position: relative; flex: 1; background: #fff; border-radius: 24px; box-shadow: var(--shadow); overflow: hidden; }
.studio-paper canvas { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: none; }
.studio-paper.flash-photo::after { content: ''; position: absolute; inset: 0; background: #fff; animation: studio-flash .5s ease-out forwards; z-index: 45; pointer-events: none; }
@keyframes studio-flash { from { opacity: 1; } to { opacity: 0; } }
.studio-btn { width: 88px; height: 88px; border-radius: 20px; background: #fff; box-shadow: var(--shadow); font-size: 40px; line-height: 1; display: grid; place-items: center; overflow: hidden; }
.studio-btn.on { outline: 5px solid var(--accent); }
.studio-btn .shape { width: 46px; }
.studio-btn .st-face { font-size: 46px; }
.studio-btn canvas { width: 64px !important; height: 40px !important; }
.studio-bottom { display: flex; gap: 8px; align-items: center; overflow-x: auto; touch-action: pan-x; -webkit-overflow-scrolling: touch; padding: 4px 6px 8px; flex: none; }
.studio-ink { width: 64px; height: 64px; border-radius: 50%; box-shadow: var(--shadow); flex: none; border: 12px solid #fff; box-sizing: content-box; }
.studio-ink.white { box-shadow: inset 0 0 0 3px #bdbdbd, var(--shadow); }
.studio-ink.rainbow { background: conic-gradient(red, orange, yellow, lime, cyan, blue, magenta, red); }
.studio-ink.on { outline: 5px solid #3e2723; outline-offset: 3px; }
.studio-size { width: 88px; height: 88px; border-radius: 50%; background: #fff; box-shadow: var(--shadow); display: grid; place-items: center; flex: none; }
.studio-size span { display: block; border-radius: 50%; background: var(--ink-c, #3e2723); }
.studio-size.on { outline: 5px solid var(--accent); }
.studio-drawer { position: absolute; left: 0; right: 0; bottom: 104px; max-height: 76%; background: #fffdf5; border-radius: 24px;
  box-shadow: 0 8px 30px rgba(0,0,0,.25); padding: 12px; display: flex; flex-direction: column; gap: 10px; z-index: 50; }
.studio-drawer[hidden] { display: none; }
.studio-tabs { display: flex; gap: 8px; overflow-x: auto; touch-action: pan-x; padding: 4px 2px 8px; flex: none; -webkit-overflow-scrolling: touch; }
.studio-tab { flex: none; font-size: 38px; width: 64px; height: 56px; border-radius: 16px; background: #fff; box-shadow: var(--shadow); display: grid; place-items: center; }
.studio-tab .st-face { font-size: 44px; }
.studio-tab.on { background: var(--accent); }
.studio-grid { overflow-y: auto; min-height: 0; touch-action: pan-y; display: grid; grid-template-columns: repeat(auto-fill, minmax(78px, 1fr)); gap: 8px; }
.studio-grid button { font-size: 56px; height: 80px; border-radius: 16px; background: #fff; display: grid; place-items: center; }
.studio-grid.pics .st-face { font-size: 70px; }
.studio-grid .shape { width: 60px; margin: auto; }
.studio-grid.wide { grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); }
.studio-grid.wide button { height: 100px; overflow: hidden; padding: 0; }
.studio-grid.wide button.on { outline: 5px solid var(--accent); }
.studio-grid .scene-thumb img { width: 100%; height: 100%; object-fit: cover; }
.studio-grid .scene-thumb.lines img { object-fit: contain; padding: 6px; }
.studio-grid .scene-thumb.blank { border: 3px dashed #bdbdbd; }
@media (max-width: 700px) { .studio-btn { width: 58px; height: 58px; font-size: 32px; } .studio-ink { width: 40px; height: 40px; } }
`);

export const INKS = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'brown', 'black', 'white']
  .map((id) => colors.find((c) => c.id === id));
export const RAINBOW = { id: 'rainbow', hex: 'rainbow', fr: 'l’arc-en-ciel', ja: 'にじいろ' };
export const SIZES = [8, 22, 46]; // brush width; shapes and stickers are 3.5× bigger

const btn = (cls, kid, on) => {
  const b = h('button', { class: cls }, kid);
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); on(); });
  return b;
};

/**
 * state: { tool, brush, ink, size, shape, sticker } (mutated here).
 * cb: { onTool(tool), onInk(ink), onSize(i), onBrush(kind), onShape(shape), onSticker(item),
 *   onScene(item), onPhoto(url), onEmptyGallery(), say(item), onUndo(), onClear(), onSave() }
 */
export function makeToolbar(state, cb) {
  const toolBtns = {};
  const brushIcon = h('span', {}, brushPreview(state.brush, state.ink.hex, 64, 40));
  const shapeIcon = h('span', {}, shapeSvg(state.shape, '#ff9800'));
  const stickerIcon = h('span', {}, stickerFace(state.sticker));
  const showBrush = () => brushIcon.replaceChildren(brushPreview(state.brush, state.ink.hex, 64, 40));

  function setTool(tool) {
    state.tool = tool;
    Object.entries(toolBtns).forEach(([k, b]) => b.classList.toggle('on', k === tool));
  }

  const drawer = makeDrawer(state, {
    ...cb,
    onBrush: (k) => { state.brush = k.id; showBrush(); setTool('brush'); cb.onBrush(k); },
    onShape: (s) => { state.shape = s; shapeIcon.replaceChildren(shapeSvg(s, '#ff9800')); setTool('shape'); cb.onShape(s); },
    onSticker: (it) => { state.sticker = it; stickerIcon.replaceChildren(stickerFace(it)); setTool('sticker'); cb.onSticker(it); },
  });

  // a tool button: selects the tool (if it is one), says its name, opens its drawer
  const tool = (name, icon, { drawer: kind, select = true } = {}) => btn('studio-btn', icon, async () => {
    if (select) setTool(name);
    const opened = kind ? await drawer.open(kind) : (drawer.close(), false);
    if (!kind || opened) cb.onTool(name);
  });
  toolBtns.brush = tool('brush', brushIcon, { drawer: 'brush' });
  toolBtns.eraser = tool('eraser', '🧽');
  toolBtns.bucket = tool('bucket', '🪣');
  toolBtns.shape = tool('shape', shapeIcon, { drawer: 'shape' });
  toolBtns.sticker = tool('sticker', stickerIcon, { drawer: 'sticker' });
  const scene = tool('scene', '🏞️', { drawer: 'scene', select: false });
  toolBtns.brush.classList.add('on');
  const tools = h('div', { class: 'studio-tools' }, ...Object.values(toolBtns), scene);

  const trash = btn('studio-btn', '🗑️', () => { drawer.close(); cb.onClear(); });
  const pageBtns = h('div', { class: 'studio-tools' },
    btn('studio-btn', '↩️', () => cb.onUndo()),
    trash,
    btn('studio-btn', '📸', () => { drawer.close(); cb.onSave(); }),
    tool('gallery', '🖼️', { drawer: 'gallery', select: false }));

  // one big size button: each tap takes the next size (its dot shows which)
  const dot = h('span');
  const showSize = () => { const i = SIZES.indexOf(state.size); Object.assign(dot.style, { width: `${12 + i * 14}px`, height: `${12 + i * 14}px` }); };
  showSize();
  const sizeBtn = btn('studio-size on', dot, () => {
    const i = (SIZES.indexOf(state.size) + 1) % SIZES.length;
    state.size = SIZES[i];
    showSize();
    cb.onSize(i);
  });
  const sizeBtns = [sizeBtn];
  const inkBtns = [RAINBOW, ...INKS].map((c) => {
    const b = btn(`studio-ink ${c.id}${c === state.ink ? ' on' : ''}`, null, () => {
      state.ink = c;
      inkBtns.forEach((x) => x.classList.toggle('on', x === b));
      sizeBtns.forEach((x) => x.style.setProperty('--ink-c', c.id === 'rainbow' ? '#e91e63' : c.hex));
      showBrush();
      if (state.tool === 'eraser' || state.tool === 'sticker') setTool('brush');
      cb.onInk(c);
    });
    if (c.id !== 'rainbow') b.style.background = c.hex;
    return b;
  });
  const bottom = h('div', { class: 'studio-bottom' }, sizeBtn, ...inkBtns);

  return { tools, pageBtns, bottom, drawer: drawer.el, trash, closeDrawer: drawer.close };
}
