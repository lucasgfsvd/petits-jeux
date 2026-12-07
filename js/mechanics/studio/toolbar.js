// The studio's tools: brush, eraser, shapes, stickers, undo, clear (left),
// colours + three sizes (bottom), and a drawer for shapes and stickers.
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { shapeSvg } from '../../core/render.js';
import { colors, shapes } from '../../data/basics.js';
import { stickerSheets } from '../../data/stickers.js';

useStyle('studio', `
.game.studio .stage { flex-direction: row; align-items: stretch; gap: 12px; padding-top: 0; }
.studio-tools { display: flex; flex-direction: column; gap: 10px; justify-content: center; }
.studio-main { flex: 1; display: flex; flex-direction: column; gap: 10px; min-width: 0; position: relative; }
.studio-paper { position: relative; flex: 1; background: #fff; border-radius: 24px; box-shadow: var(--shadow); overflow: hidden; }
.studio-paper canvas { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: none; }
.studio-btn { width: 70px; height: 70px; border-radius: 20px; background: #fff; box-shadow: var(--shadow); font-size: 40px; line-height: 1; display: grid; place-items: center; }
.studio-btn.on { outline: 5px solid var(--accent); }
.studio-btn .shape { width: 46px; }
.studio-bottom { display: flex; gap: 10px; align-items: center; justify-content: center; flex-wrap: wrap; }
.studio-ink { width: 54px; height: 54px; border-radius: 50%; box-shadow: var(--shadow); }
.studio-ink.white { border: 3px solid #bdbdbd; }
.studio-ink.rainbow { background: conic-gradient(red, orange, yellow, lime, cyan, blue, magenta, red); }
.studio-ink.on { outline: 5px solid #3e2723; outline-offset: 3px; }
.studio-size { width: 62px; height: 62px; border-radius: 50%; background: #fff; box-shadow: var(--shadow); display: grid; place-items: center; }
.studio-size span { display: block; border-radius: 50%; background: var(--ink-c, #3e2723); }
.studio-size.on { outline: 5px solid var(--accent); }
.studio-drawer { position: absolute; left: 0; right: 0; bottom: 74px; max-height: 70%; background: #fffdf5; border-radius: 24px;
  box-shadow: 0 8px 30px rgba(0,0,0,.25); padding: 12px; display: flex; flex-direction: column; gap: 10px; z-index: 5; }
.studio-drawer[hidden] { display: none; }
.studio-tabs { display: flex; gap: 8px; overflow-x: auto; touch-action: pan-x; padding: 4px 2px 8px; flex: none; -webkit-overflow-scrolling: touch; }
.studio-tab { flex: none; font-size: 38px; width: 64px; height: 56px; border-radius: 16px; background: #fff; box-shadow: var(--shadow); }
.studio-tab.on { background: var(--accent); }
.studio-grid { overflow-y: auto; min-height: 0; touch-action: pan-y; display: grid; grid-template-columns: repeat(auto-fill, minmax(78px, 1fr)); gap: 8px; }
.studio-grid button { font-size: 56px; height: 80px; border-radius: 16px; background: #fff; }
.studio-grid .shape { width: 60px; margin: auto; }
@media (max-width: 700px) { .studio-btn { width: 58px; height: 58px; font-size: 32px; } .studio-ink { width: 44px; height: 44px; } }
`);

const INKS = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'brown', 'black', 'white']
  .map((id) => colors.find((c) => c.id === id));
export const RAINBOW = { id: 'rainbow', hex: 'rainbow', fr: 'l’arc-en-ciel', ja: 'にじいろ' };
export const SIZES = [8, 22, 46]; // brush width; shapes and stickers are 3.5× bigger

// In the scrolling drawer, pick on click: a finger that scrolls never picks.
const tapBtn = (cls, kid, on) => {
  const b = h('button', { class: cls }, kid);
  b.addEventListener('click', (e) => { e.preventDefault(); on(); });
  return b;
};

const btn = (cls, kid, on) => {
  const b = h('button', { class: cls }, kid);
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); on(); });
  return b;
};

/**
 * state: { tool, ink, size, shape, sticker } (mutated here).
 * cb: { onInk(ink), onShape(shape), onSticker(item), onTool(tool), onUndo(), onClear() }
 */
export function makeToolbar(state, cb) {
  const toolBtns = {};
  const drawer = h('div', { class: 'studio-drawer', hidden: true });
  const shapeIcon = h('span', {}, shapeSvg(state.shape, '#ff9800'));
  const stickerIcon = h('span', {}, state.sticker.e);

  function setTool(tool) {
    state.tool = tool;
    Object.entries(toolBtns).forEach(([k, b]) => b.classList.toggle('on', k === tool));
    cb.onTool(tool);
  }

  function openDrawer(kind) {
    if (!drawer.hidden && drawer.dataset.kind === kind) { drawer.hidden = true; return; }
    drawer.dataset.kind = kind;
    drawer.hidden = false;
    if (kind === 'shape') {
      drawer.replaceChildren(h('div', { class: 'studio-grid' }, ...shapes.map((s) => btn('', shapeSvg(s, '#ff9800'), () => {
        state.shape = s;
        shapeIcon.replaceChildren(shapeSvg(s, '#ff9800'));
        drawer.hidden = true;
        setTool('shape');
        cb.onShape(s);
      }))));
    } else {
      showSheet(currentSheet);
    }
  }

  let currentSheet = stickerSheets[0];
  function showSheet(sheet) {
    currentSheet = sheet;
    const tabs = h('div', { class: 'studio-tabs' }, ...stickerSheets.map((sh) =>
      tapBtn(`studio-tab${sh === sheet ? ' on' : ''}`, sh.icon, () => showSheet(sh))));
    const grid = h('div', { class: 'studio-grid' }, ...sheet.items.map((it) => tapBtn('', it.e, () => {
      state.sticker = it;
      stickerIcon.textContent = it.e;
      drawer.hidden = true;
      setTool('sticker');
      cb.onSticker(it);
    })));
    drawer.replaceChildren(tabs, grid);
    tabs.querySelector('.on')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }

  toolBtns.brush = btn('studio-btn on', '🖌️', () => { drawer.hidden = true; setTool('brush'); });
  toolBtns.eraser = btn('studio-btn', '🧽', () => { drawer.hidden = true; setTool('eraser'); });
  toolBtns.shape = btn('studio-btn', shapeIcon, () => { setTool('shape'); openDrawer('shape'); });
  toolBtns.sticker = btn('studio-btn', stickerIcon, () => { setTool('sticker'); openDrawer('sticker'); });
  const tools = h('div', { class: 'studio-tools' }, ...Object.values(toolBtns),
    btn('studio-btn', '↩️', () => cb.onUndo()),
    btn('studio-btn', '🗑️', () => cb.onClear()));

  const sizeDots = SIZES.map((s, i) => {
    const dot = h('span', { style: { width: `${10 + i * 12}px`, height: `${10 + i * 12}px` } });
    return btn(`studio-size${s === state.size ? ' on' : ''}`, dot, () => {
      state.size = s;
      sizeBtns.forEach((b) => b.classList.toggle('on', b === sizeBtns[i]));
      cb.onSize?.(s);
    });
  });
  const sizeBtns = sizeDots;
  const inks = [...INKS, RAINBOW].map((c) => {
    const b = btn(`studio-ink ${c.id}${c === state.ink ? ' on' : ''}`, null, () => {
      state.ink = c;
      inkBtns.forEach((x) => x.classList.toggle('on', x === b));
      sizeBtns.forEach((x) => x.style.setProperty('--ink-c', c.id === 'rainbow' ? '#e91e63' : c.hex));
      if (state.tool === 'eraser' || state.tool === 'sticker') setTool('brush');
      cb.onInk(c);
    });
    if (c.id !== 'rainbow') b.style.background = c.hex;
    return b;
  });
  const inkBtns = inks;
  const bottom = h('div', { class: 'studio-bottom' }, ...inks, h('span', { style: { width: '10px' } }), ...sizeDots);

  return { tools, bottom, drawer, closeDrawer: () => { drawer.hidden = true; } };
}

export { INKS };
