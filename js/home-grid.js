// The home screen's content: rows of picture cards that scroll sideways —
// Continue (the last games played here), then Play, Stories, Create, Learn
// (js/games/layout.js) — or one opened folder as a grid.
import { h } from './core/ui.js';
import { tr } from './core/i18n.js';
import { speak } from './core/speech.js';
import { useStyle } from './core/style.js';
import { playLog } from './core/playlog.js';
import { SHELVES, LAYOUT, CONTINUE } from './games/layout.js';
import { gameCard, folderCard } from './home-cards.js';

useStyle('home-grid', `
.shelves { --card-w: clamp(150px, 18vw, 196px); flex: 1; overflow-y: auto; -webkit-overflow-scrolling: touch; touch-action: pan-y;
  padding: 0 0 calc(var(--safe-bottom) + 24px); }
.shelf-head { display: flex; align-items: center; gap: 10px; margin: 10px 4px 6px; font-size: 24px; font-weight: 800; }
.shelf-head .si { font-size: 40px; line-height: 1; }
.shelves .tiles.row { display: flex; gap: 16px; overflow-x: auto; overflow-y: hidden; touch-action: pan-x pan-y; flex: none;
  padding: 4px 16px 16px 4px; scroll-snap-type: x proximity; -webkit-overflow-scrolling: touch; }
.shelves .tiles.grid { display: flex; flex-wrap: wrap; gap: 16px; overflow: visible; padding: 4px; }
.folder-head { display: flex; align-items: center; gap: 16px; margin: 6px 4px 16px; }
.folder-back { font-size: 46px; width: 92px; height: 92px; border-radius: 26px; background: #fff; box-shadow: var(--shadow); }
.folder-title { font-size: 30px; font-weight: 800; display: flex; align-items: center; gap: 10px; }
.folder-title span { font-size: 54px; }
`);

/** Every entry (game id or folder) a world's home shows on its rows. */
const entriesOf = (world) => Object.values(LAYOUT[world]).flat();

/** The ids (with prefix) of the last games played in this world, newest first. */
function recentOf(world, prefix) {
  const shown = new Set(reachableIds(world));
  return playLog().filter((g) => g.id.startsWith(prefix) && shown.has(g.id))
    .sort((a, b) => b.last - a.last).slice(0, CONTINUE.size).map((g) => g.id);
}

/**
 * world: 'small'|'big'; games: that world's catalog; folder: open folder id or null;
 * tap(fn): wraps a handler (sound + audio unlock); go: { game(g), folder(id|null) };
 * next: the id of the game the trip suggests (its card, or its folder's, bounces).
 */
export function homeContent({ world, games, folder, tap, go, next }) {
  const prefix = world === 'big' ? 'b-' : 's-';
  const byId = new Map(games.map((g) => [g.id, g]));
  const game = (id) => byId.get(prefix + id);
  const card = (g) => gameCard(g, tap(() => go.game(g)), g.id === next);

  const entryCard = (entry) => {
    if (entry.folder) return folderCard(entry, tap(() => { speak(tr(entry.name)); go.folder(entry.id); }), entry.games.some((id) => prefix + id === next));
    const g = game(entry);
    return g ? card(g) : null;
  };

  const open = folder && entriesOf(world).find((e) => e.folder && e.id === folder);
  if (open) {
    const back = h('button', { class: 'folder-back', 'aria-label': 'back', onpointerdown: tap(() => go.folder(null)) }, '⬅️');
    return h('div', { class: 'shelves' },
      h('div', { class: 'folder-head' }, back, h('div', { class: 'folder-title' }, h('span', {}, open.icon), tr(open.name))),
      h('div', { class: `tiles grid ${world}` }, ...open.games.map(game).filter(Boolean).map(card)));
  }

  const row = (s, cards) => (cards.length ? [
    h('div', { class: 'shelf-head', 'data-shelf': s.id, onpointerdown: () => speak(tr(s.name)) }, h('span', { class: 'si' }, s.icon), tr(s.name)),
    h('div', { class: `tiles row ${world}`, 'data-shelf': s.id }, ...cards),
  ] : []);
  const recent = recentOf(world, prefix).map((id) => byId.get(id)).filter(Boolean).map(card);
  const shelves = h('div', { class: 'shelves' }, ...row(CONTINUE, recent),
    ...SHELVES.flatMap((s) => row(s, (LAYOUT[world][s.id] || []).map(entryCard).filter(Boolean))));
  requestAnimationFrame(() => showCard(shelves.querySelector('.tiles.row > .next-up')));
  return shelves;
}

/** Scroll a card's row sideways (only) so the card is in view. */
function showCard(tile) {
  const row = tile?.parentElement;
  if (!row) return;
  const t = tile.getBoundingClientRect();
  const r = row.getBoundingClientRect();
  if (t.right > r.right || t.left < r.left) row.scrollLeft += t.left - r.left - 16;
}

/** Every game id reachable from a world's home, the members of its bags included (for tests). */
export function reachableIds(world, games = []) {
  const prefix = world === 'big' ? 'b-' : 's-';
  const ids = entriesOf(world).flatMap((e) => (e.folder ? e.games : [e]));
  const bags = ids.flatMap((id) => games.find((g) => g.id === prefix + id && g.opts?.mix)?.opts.mix || []);
  return [...new Set([...ids, ...bags])].map((id) => prefix + id);
}
