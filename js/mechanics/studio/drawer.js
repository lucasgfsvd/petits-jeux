// The studio's pull-up drawer, one picture grid per kind: brushes, shapes,
// stickers (picture packs + emoji sheets, chosen by a picture tab), scenes and
// colouring pages, and the gallery of saved drawings. Picking calls back.
import { h } from '../../core/ui.js';
import { shapeSvg } from '../../core/render.js';
import { shapes } from '../../data/basics.js';
import { stickerSheets } from '../../data/stickers.js';
import { stickerPacks } from '../../data/stickers-packs.js';
import { scenes, coloringPages } from '../../data/studio-scenes.js';
import { brushKinds } from '../../data/phrases-studio.js';
import { brushPreview } from './brushes.js';
import { stickerFace } from './stickers.js';
import { listDrawings } from './gallery-store.js';
import { wonStickers } from '../../album/store.js';
import { albumWord } from '../../data/phrases-album.js';

// The stickers won in the album first (newest first, a 📒 tab), then the
// picture packs (their tab says the pack's name), then the emoji sheets.
const PACKS = [
  ...stickerPacks.map((p) => ({ icon: () => stickerFace(p.icon), items: p.items, word: p })),
  ...stickerSheets.map((s) => ({ icon: () => s.icon, items: s.items })),
];
const MINE = { icon: () => '📒', mine: true, word: albumWord('myStickers') };
const sheetsNow = () => {
  MINE.items = wonStickers().reverse();
  return MINE.items.length ? [MINE, ...PACKS] : PACKS;
};

// In a scrolling drawer, pick on click: a finger that scrolls never picks.
const tapBtn = (cls, kids, on) => {
  const b = h('button', { class: cls }, ...[].concat(kids));
  b.addEventListener('click', (e) => { e.preventDefault(); on(); });
  return b;
};
const grid = (cls, kids) => h('div', { class: `studio-grid ${cls}` }, ...kids);

/**
 * state: the studio state (ink, brush…). cb: { onBrush(kind), onShape(s),
 * onSticker(item), onScene(item), onPhoto(url), say(item), onEmptyGallery() }
 */
export function makeDrawer(state, cb) {
  const el = h('div', { class: 'studio-drawer', hidden: true, 'data-no-ripple': '' }); // its buttons answer on click (it scrolls)
  let sheet = sheetsNow()[0];
  let urls = [];

  const close = () => { el.hidden = true; };
  const pick = (fn) => (x) => { close(); fn(x); };

  function stickers(s) {
    sheet = s;
    const tabs = h('div', { class: 'studio-tabs' }, ...sheetsNow().map((sh) =>
      tapBtn(`studio-tab${sh === s ? ' on' : ''}`, sh.icon(), () => { stickers(sh); if (sh.word) cb.say(sh.word); })));
    el.replaceChildren(tabs, grid(s.items[0].img ? 'pics' : '', s.items.map((it) =>
      tapBtn('', stickerFace(it), () => pick(cb.onSticker)(it)))));
    tabs.querySelector('.on')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }

  const render = {
    brush: () => el.replaceChildren(grid('wide', brushKinds.map((k) =>
      tapBtn(state.brush === k.id ? 'on' : '', brushPreview(k.id, state.ink.hex), () => pick(cb.onBrush)(k))))),
    shape: () => el.replaceChildren(grid('', shapes.map((s) =>
      tapBtn('', shapeSvg(s, '#ff9800'), () => pick(cb.onShape)(s))))),
    sticker: () => stickers(sheet),
    scene: () => el.replaceChildren(grid('wide', [...scenes, ...coloringPages].map((s) =>
      tapBtn(`scene-thumb ${s.kind}`, s.src ? h('img', { src: s.src, alt: '', draggable: 'false' }) : [], () => pick(cb.onScene)(s))))),
    async gallery() {
      const all = await listDrawings().catch(() => []);
      if (!all.length) { close(); cb.onEmptyGallery(); return false; }
      urls.forEach((u) => URL.revokeObjectURL(u));
      urls = all.map((d) => URL.createObjectURL(d.blob));
      el.replaceChildren(grid('wide', urls.map((u) =>
        tapBtn('scene-thumb photo', h('img', { src: u, alt: '', draggable: 'false' }), () => {
          urls = urls.filter((x) => x !== u); // in use now: keep it alive
          pick(cb.onPhoto)(u);
        }))));
      return true;
    },
  };

  /** Open the drawer for a kind; a second touch on the same kind closes it. */
  async function open(kind) {
    if (!el.hidden && el.dataset.kind === kind) { close(); return false; }
    el.dataset.kind = kind;
    el.hidden = false;
    const ok = await render[kind]();
    return ok !== false;
  }

  return { el, open, close };
}
