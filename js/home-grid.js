// The home screen's content: rows of picture cards (wrapping, so all are seen) —
// Continue (the last games played here), then one row per kind
// (js/games/layout.js); every game has its own card.
import { h } from './core/ui.js';
import { tr } from './core/i18n.js';
import { speak } from './core/speech.js';
import { useStyle } from './core/style.js';
import { playLog } from './core/playlog.js';
import { SHELVES, LAYOUT, CONTINUE } from './games/layout.js';
import { gameCard } from './home-cards.js';

useStyle('home-grid', `
.shelves { --card-w: clamp(120px, 12.4vw, 170px); flex: 1; overflow-y: auto; -webkit-overflow-scrolling: touch; touch-action: pan-y;
  padding: 0 0 calc(var(--safe-bottom) + 24px); }
.shelf-head { display: flex; align-items: center; gap: 10px; margin: 10px 4px 6px; font-size: 24px; font-weight: 800; }
.shelf-head .si { font-size: 40px; line-height: 1; }
/* rows wrap: every card is on screen by scrolling down only (nothing hidden off to the side) */
.shelves .tiles.row { display: flex; flex-wrap: wrap; gap: 14px; flex: none; padding: 4px 4px 14px; }
`);

/** Every game id a world's home shows on its rows. */
const entriesOf = (world) => Object.values(LAYOUT[world]).flat();

/** The ids (with prefix) of the last games played in this world, newest first. */
function recentOf(world, prefix) {
  const shown = new Set(reachableIds(world));
  return playLog().filter((g) => g.id.startsWith(prefix) && shown.has(g.id))
    .sort((a, b) => b.last - a.last).slice(0, CONTINUE.size).map((g) => g.id);
}

/**
 * world: 'small'|'big'; games: that world's catalog; tap(fn): wraps a handler
 * (sound + audio unlock); go: { game(g) }; next: the id of the game the trip
 * suggests (its card bounces).
 */
export function homeContent({ world, games, tap, go, next }) {
  const prefix = world === 'big' ? 'b-' : 's-';
  const byId = new Map(games.map((g) => [g.id, g]));
  const game = (id) => byId.get(prefix + id);
  const card = (g) => gameCard(g, tap(() => go.game(g)), g.id === next);

  const entryCard = (id) => {
    const g = game(id);
    return g ? card(g) : null;
  };

  const row = (s, cards) => (cards.length ? [
    h('div', { class: 'shelf-head', 'data-shelf': s.id, onpointerdown: () => speak(tr(s.name)) }, h('span', { class: 'si' }, s.icon), tr(s.name)),
    h('div', { class: `tiles row ${world}`, 'data-shelf': s.id }, ...cards),
  ] : []);
  const recent = recentOf(world, prefix).map((id) => byId.get(id)).filter(Boolean).map(card);
  const shelves = h('div', { class: 'shelves' }, ...row(CONTINUE, recent),
    ...SHELVES.flatMap((s) => row(s, (LAYOUT[world][s.id] || []).map(entryCard).filter(Boolean))));
  return shelves;
}

/** Every game id reachable from a world's home, the members of its bags included (for tests). */
export function reachableIds(world, games = []) {
  const prefix = world === 'big' ? 'b-' : 's-';
  const ids = entriesOf(world);
  const bags = ids.flatMap((id) => games.find((g) => g.id === prefix + id && g.opts?.mix)?.opts.mix || []);
  return [...new Set([...ids, ...bags])].map((id) => prefix + id);
}
