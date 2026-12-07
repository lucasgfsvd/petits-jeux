// The home screen's content: four shelves of tiles, or one opened folder.
import { h } from './core/ui.js';
import { tr } from './core/i18n.js';
import { starsOf } from './core/store.js';
import { speak } from './core/speech.js';
import { useStyle } from './core/style.js';
import { SHELVES, LAYOUT } from './games/layout.js';

useStyle('home-grid', `
.shelves { flex: 1; overflow-y: auto; -webkit-overflow-scrolling: touch; touch-action: pan-y; padding: 0 4px calc(var(--safe-bottom) + 24px); }
.shelf-head { display: flex; align-items: center; gap: 10px; margin: 18px 4px 10px; font-size: 26px; font-weight: 800; }
.shelf-head .si { font-size: 44px; line-height: 1; }
.shelves .tiles { overflow: visible; flex: none; padding: 0; }
.tile.folder { background: #fff8e1 !important; box-shadow: 6px 6px 0 #ffcc80, 12px 12px 0 #ffe0b2; }
.folder-head { display: flex; align-items: center; gap: 16px; margin: 6px 4px 16px; }
.folder-back { font-size: 46px; width: 84px; height: 84px; border-radius: 26px; background: #fff; box-shadow: var(--shadow); }
.folder-title { font-size: 30px; font-weight: 800; display: flex; align-items: center; gap: 10px; }
.folder-title span { font-size: 54px; }
`);

/** A game tile (opens the game on click, so scrolling never opens one). */
function gameTile(g, onOpen) {
  const n = starsOf(g.id);
  return h('button', { class: 'tile', 'data-id': g.id, onclick: onOpen },
    h('span', { class: 'ticon' }, g.icon),
    h('span', { class: 'tname' }, tr(g.name)),
    n ? h('span', { class: 'tstars' }, `⭐${n > 1 ? n : ''}`) : null);
}

/**
 * world: 'small'|'big'; games: that world's catalog; folder: open folder id or null;
 * tap(fn): wraps a handler (sound + audio unlock); go: { game(g), folder(id|null) }.
 */
export function homeContent({ world, games, folder, tap, go }) {
  const prefix = world === 'big' ? 'b-' : 's-';
  const byId = new Map(games.map((g) => [g.id, g]));
  const game = (id) => byId.get(prefix + id);
  const layout = LAYOUT[world];

  const entryTile = (entry) => {
    if (entry.folder) {
      return h('button', { class: 'tile folder', 'data-folder': entry.id, onclick: tap(() => { speak(tr(entry.name)); go.folder(entry.id); }) },
        h('span', { class: 'ticon' }, entry.icon), h('span', { class: 'tname' }, tr(entry.name)));
    }
    const g = game(entry);
    return g ? gameTile(g, tap(() => go.game(g))) : null;
  };

  const open = folder && layout.learn.concat(layout.play, layout.create).find((e) => e.folder && e.id === folder);
  if (open) {
    const back = h('button', { class: 'folder-back', 'aria-label': 'back', onpointerdown: tap(() => go.folder(null)) }, '⬅️');
    return h('div', { class: 'shelves' },
      h('div', { class: 'folder-head' }, back, h('div', { class: 'folder-title' }, h('span', {}, open.icon), tr(open.name))),
      h('div', { class: `tiles ${world}` }, ...open.games.map((id) => game(id)).filter(Boolean).map((g) => gameTile(g, tap(() => go.game(g))))));
  }

  return h('div', { class: 'shelves' }, ...SHELVES.flatMap((s) => {
    const tiles = (layout[s.id] || []).map(entryTile).filter(Boolean);
    if (!tiles.length) return [];
    const head = h('div', { class: 'shelf-head', onpointerdown: () => speak(tr(s.name)) }, h('span', { class: 'si' }, s.icon), tr(s.name));
    return [head, h('div', { class: `tiles ${world}` }, ...tiles)];
  }));
}

/** Every game id reachable from a world's home (for tests). */
export function reachableIds(world) {
  const prefix = world === 'big' ? 'b-' : 's-';
  return Object.values(LAYOUT[world]).flat().flatMap((e) => (e.folder ? e.games : [e])).map((id) => prefix + id);
}
