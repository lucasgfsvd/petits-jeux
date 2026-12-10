// Toy: dress your own character. Picture drawers (outfits, hair, tops,
// trousers & skirts, dresses, shoes, hats, glasses, things to hold, capes &
// wings, each showing the real garment); touching an item — or dragging it onto
// the character — puts it on (or takes it off) and says its word; dragging a
// worn item off removes it. The character starts in underwear (hair and skin are
// remembered) so the children dress it themselves, clothes drawers first.
// 🎤 goes on stage to dance (dressup/stage.js); 🎲 picks a surprise outfit;
// 🧺 takes everything off.
import { h, pickOne, flash } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { sfx } from '../core/sfx.js';
import { word, lang } from '../core/i18n.js';
import { get, set } from '../core/store.js';
import { sparkle } from '../core/celebrate.js';
import { tabs } from '../data/dressup.js';
import { makePhrase } from '../data/phrases-make.js';
import { makeFigure, defaultLook } from './dressup/figure.js';
import { drawer, applyOutfit } from './dressup/drawer.js';
import { showStage } from './dressup/stage.js';
import { dragOnto, dragOff } from './dressup/dragwear.js';
import { fitThumbs } from './dressup/thumb.js';
import { wardrobe } from './dressup/prizes.js';

useStyle('dressup', `
.game.dressup .stage { flex-direction: row; align-items: stretch; gap: 12px; padding-top: 0; }
.dz-room { position: relative; flex: 1.1; border-radius: 28px; box-shadow: var(--shadow); min-height: 0;
  background: radial-gradient(ellipse at 50% 96%, #ffe0f0 0 22%, transparent 23%), linear-gradient(#fff0f6, #fce4ec); display: flex; justify-content: center; }
.dz-room .figure-wrap { position: absolute; top: 3%; bottom: 2%; left: 50%; transform: translateX(-50%); }
.dz-room .figure-wrap .figure { height: 100%; }
.dz-room .figure-wrap.pop { animation: dz-pop .5s; }
@keyframes dz-pop { 40% { transform: translateX(-50%) scale(1.06); } }
.dz-side { flex: 1; display: flex; flex-direction: column; gap: 10px; min-width: 0; min-height: 0; }
.dz-tabs { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
.dz-tab { font-size: 40px; height: 88px; border-radius: 16px; background: #fff; box-shadow: var(--shadow); }
.dz-tab.on { background: var(--accent); }
.dz-items { flex: 1; overflow-y: auto; touch-action: pan-y; display: grid; grid-template-columns: repeat(auto-fill, minmax(84px, 1fr)); gap: 10px; align-content: start; padding: 4px; }
.dz-actions { position: absolute; left: 12px; bottom: 12px; display: flex; flex-direction: column; gap: 10px; }
.dz-act { font-size: 48px; width: 92px; height: 92px; border-radius: 50%; background: #fff; box-shadow: var(--shadow); }
.dz-act.stage-btn { background: #7c4dff; animation: hint 1.6s ease-in-out infinite; }
@media (max-aspect-ratio: 1/1) { .game.dressup .stage { flex-direction: column; } .dz-room { flex: 1.3; } }
`);

// Hair and skin are kept from last time; the clothes are not, so each visit
// starts with dressing.
const load = () => {
  const saved = get('dressLook');
  const base = saved && saved.hair ? saved : defaultLook();
  return { ...base, wear: {} };
};

export async function round(ctx) {
  let look = load();
  let tab = 'top';
  for (;;) {
    const goStage = await dressingRoom(ctx, look, tab, (l, t) => { look = l; tab = t; set('dressLook', l); });
    if (!ctx.alive || !goStage) return;
    await showStage(ctx, look);
    if (!ctx.alive) return;
  }
}

function dressingRoom(ctx, start, startTab, save) {
  const { items, outfits } = wardrobe(); // with the outfits won in the album
  return new Promise((resolve) => {
    let look = structuredClone(start);
    let tab = startTab;
    const fig = makeFigure(look);
    const room = h('div', { class: 'dz-room' }, fig);
    const itemsBox = h('div', { class: 'dz-items' });
    const tabBtns = tabs.map((t) => {
      const b = h('button', { class: `dz-tab${t.id === tab ? ' on' : ''}` }, t.icon);
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        sfx.tap();
        tab = t.id;
        tabBtns.forEach((x) => x.classList.toggle('on', x === b));
        ctx.say(t[lang()]);
        fill();
        save(look, tab);
      });
      return b;
    });

    const redraw = () => { fig.update(look); flash(fig, 'pop', 500); save(look, tab); fill(); };
    const wearItem = (it) => {
      const on = look.wear[it.slot] === it.id;
      if (on) {
        delete look.wear[it.slot];
        ctx.say(makePhrase('takeOff', word(it)));
      } else {
        look.wear[it.slot] = it.id;
        if (it.slot === 'dress') { delete look.wear.top; delete look.wear.bottom; }
        if (it.slot === 'top' || it.slot === 'bottom') delete look.wear.dress;
        ctx.say(word(it));
        sparkle(fig, 6);
      }
      sfx.pop();
      redraw();
    };
    const api = {
      wear: wearItem,
      setLook: (l, said) => { look = l; sfx.good(); sparkle(fig, 10); ctx.say(said); redraw(); },
      look: () => look,
    };
    function fill() {
      const nodes = drawer(tab, look, api, items, outfits);
      nodes.forEach((n) => { if (n._tap) dragOnto(n, { figure: fig, scroller: itemsBox, onTap: n._tap }); });
      itemsBox.replaceChildren(...nodes);
      fitThumbs(itemsBox);
    }

    const dice = h('button', { class: 'dz-act', 'aria-label': 'surprise' }, '🎲');
    dice.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const o = pickOne(outfits);
      api.setLook(applyOutfit(look, o), word(o));
    });
    const undress = h('button', { class: 'dz-act', 'aria-label': 'undress' }, '🧺');
    undress.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      api.setLook({ ...look, wear: {} }, makePhrase('undress'));
    });
    const stageBtn = h('button', { class: 'dz-act stage-btn', 'aria-label': 'stage' }, '🎤');
    stageBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); sfx.fanfare(); save(look, tab); resolve(true); });
    dragOff(fig, {
      look: () => look,
      onTap: () => { sfx.good(); ctx.say(makePhrase('tadam')); flash(fig, 'pop', 500); },
      takeOff: (slot) => { const it = items.find((x) => x.id === look.wear[slot]); if (it) wearItem(it); },
    });
    room.append(h('div', { class: 'dz-actions' }, stageBtn, dice, undress));

    fill();
    ctx.stage.replaceChildren(room, h('div', { class: 'dz-side' }, h('div', { class: 'dz-tabs' }, ...tabBtns), itemsBox));
    ctx.hintTarget = stageBtn;
    ctx.ask(() => makePhrase('dressIntro'));
  });
}
