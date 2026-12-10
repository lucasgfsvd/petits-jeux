// What to play now: the game the trip's next stop shows. A game of that
// world's home (a card, or in a folder) that gives stars (no toy), of another
// kind than the last games that moved the plane; the kind and the game turn
// with the stop, so it varies from one star to the next.
import { LAYOUT } from '../games/layout.js';
import { KINDS, kindOf } from './kinds.js';
import { tripState, nextStop } from './store.js';

/** world: 'small'|'big'; games: its catalog. → the game to suggest (or null). */
export function nextGame(world, games) {
  const prefix = world === 'big' ? 'b-' : 's-';
  const byId = new Map(games.map((g) => [g.id, g]));
  const ids = Object.values(LAYOUT[world]).flat().flatMap((e) => (e.folder ? e.games : [e]));
  const pool = ids.map((id) => byId.get(prefix + id)).filter((g) => g && !g.toy);
  if (!pool.length) return null;
  const { stop, kinds } = tripState();
  const turn = nextStop(stop);
  // skip the kinds of the last three games played to a star (fewer if that leaves nothing)
  let fresh = pool;
  for (let n = 3; n > 0; n--) {
    const recent = new Set(kinds.slice(0, n).map(kindOf));
    fresh = pool.filter((g) => !recent.has(kindOf(g.mech)));
    if (fresh.length) break;
  }
  if (!fresh.length) fresh = pool;
  const open = KINDS.filter((k) => fresh.some((g) => kindOf(g.mech) === k));
  const kind = open[turn % open.length];
  const ofKind = fresh.filter((g) => kindOf(g.mech) === kind);
  return ofKind[Math.floor(turn / KINDS.length) % ofKind.length];
}
