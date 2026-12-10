// Games with several ways to play (football, dinosaurs, kart tracks, dishes,
// dancers) start STRAIGHT in the next one — no menu before play. The way
// played last is remembered per game; the next opening takes the one after
// it, and each star moves on to the next. A corner button (ctx.setCorner)
// shows the pictures; touching one restarts the game in that way.
// modes: [{ id, pic: '⚽🧤' (emoji drawn big), name: { fr, ja } }]
import { h } from './ui.js';
import { useStyle } from './style.js';
import { sfx } from './sfx.js';
import { word } from './i18n.js';
import { get, set } from './store.js';

useStyle('modes', `
.modes-over { position: absolute; inset: 0; z-index: 60; background: rgba(255,253,247,.97); display: flex; }
.modes { display: flex; flex-wrap: wrap; gap: clamp(12px, 2.4vmin, 24px); justify-content: center; align-content: center; flex: 1; padding: 8px; }
.mode-tile { width: clamp(150px, 26vmin, 220px); aspect-ratio: 1; border-radius: 32px; background: #fff; box-shadow: var(--shadow);
  display: grid; place-items: center; font-size: clamp(46px, 9vmin, 84px); line-height: 1.05; padding: 8px; text-align: center; overflow: hidden; }
.mode-tile.now { outline: 6px solid #ffd54f; }
.mode-tile:active { transform: scale(.94); }
.hbtn.corner { width: auto; min-width: 78px; padding: 0 12px; border-radius: 39px; font-size: 34px; outline: 4px solid #ffd54f; }
`);

const remembered = (ctx) => (get('modes') || {})[ctx.game.id];
const remember = (ctx, id) => set('modes', { ...(get('modes') || {}), [ctx.game.id]: id });

/**
 * The item to play now: the one chosen with the corner button, else the one
 * after the last played; after each star, the next one. items need an id.
 */
export function nextOf(ctx, items, key = 'mode') {
  const st = (ctx._modes ||= {});
  const s = st[key];
  if (!s || s.level !== ctx.level) {
    const forced = !s && ctx.start?.[key] && items.find((m) => m.id === ctx.start[key]);
    const lastId = s ? s.item.id : remembered(ctx)?.[key];
    const i = items.findIndex((m) => m.id === lastId);
    // never played: the first way (the play test sets 'wayStart' so its runs start on different ways)
    const at = i >= 0 ? i + 1 : get('wayStart') || 0;
    setNow(ctx, forced || items[at % items.length], key);
  }
  return st[key].item;
}

/** Switch to item in place (no restart); the next opening takes the one after it. */
export function setNow(ctx, item, key = 'mode') {
  (ctx._modes ||= {})[key] = { item, level: ctx.level };
  remember(ctx, { ...(remembered(ctx) || {}), [key]: item.id });
}

/** Show the pictures over the stage; resolves with the touched item. */
export function choiceOver(ctx, items, tile, colors = [], now = null) {
  return new Promise((resolve) => {
    let done = false;
    const over = h('div', { class: 'modes-over' });
    const tiles = items.map((m, k) => {
      const t = h('button', { class: `mode-tile${m === now ? ' now' : ''}`, style: { background: colors[k] || '#fff' } }, tile(m));
      t.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (done) return;
        done = true;
        sfx.tap();
        t.classList.add('right');
        resolve(m);
      });
      return t;
    });
    over.append(h('div', { class: 'modes' }, ...tiles));
    ctx.stage.append(over);
  });
}

/**
 * The way to play now (no menu), with the corner button that changes it.
 * key: what is chosen ('mode', 'track', 'dish'…); pic(item) → corner picture;
 * tile(item) → the picture in the choice.
 */
export function playWay(ctx, items, { key = 'mode', pic = (m) => m.pic, tile = (m) => m.pic, colors = [], say = (m) => word(m.name) } = {}) {
  const item = nextOf(ctx, items, key);
  ctx.setCorner?.(pic(item), async () => {
    const m = await choiceOver(ctx, items, tile, colors, item);
    if (say(m)) await ctx.say(say(m));
    ctx.restart({ ...ctx.start, [key]: m.id });
  });
  return item;
}
