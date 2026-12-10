// A game made of other games: every round is a round of another game.
//   opts.mix   the member game ids (without s-/b-; same world as the bag)
//   opts.tour  true: the members in turn (a find-it tour, scene after scene);
//              otherwise a surprise bag 🎁: a random member, never the same
//              kind of game twice in a row.
// Each member keeps its own memory between its rounds (its last target, its
// way to play…): whatever a member adds to ctx is put aside after its round
// and given back the next time it plays. Toys never belong in a bag.
import { smallGames } from '../games/catalog-small.js';
import { bigGames } from '../games/catalog-big.js';

const state = new WeakMap(); // ctx → { bag, base, memo, i, lastMech }

function setup(ctx) {
  const prefix = ctx.game.id.slice(0, 2);
  const all = new Map([...smallGames, ...bigGames].map((g) => [g.id, g]));
  const members = ctx.opts.mix.map((id) => all.get(prefix + id)).filter((g) => g && !g.toy);
  return { bag: ctx.game, opts: ctx.opts, members, base: new Set(Object.keys(ctx)), memo: new Map(), i: -1, lastMech: null };
}

function next(s, tour) {
  if (tour) { s.i = (s.i + 1) % s.members.length; return s.members[s.i]; }
  const others = s.members.filter((g) => g.mech !== s.lastMech);
  const pool = others.length ? others : s.members;
  return pool[Math.floor(Math.random() * pool.length)];
}

/** The member games of a bag entry (for the home and the tests). */
export const membersOf = (game, games) => {
  const prefix = game.id.slice(0, 2);
  return game.opts.mix.map((id) => games.find((g) => g.id === prefix + id)).filter(Boolean);
};

export async function round(ctx) {
  if (!state.has(ctx)) state.set(ctx, setup(ctx));
  const s = state.get(ctx);
  const member = next(s, s.opts.tour);
  s.lastMech = member.mech;
  const mech = await import(`./${member.mech}.js`);
  Object.assign(ctx, { last: null }, s.memo.get(member.id));
  ctx.game = member;
  ctx.opts = member.opts || {};
  try {
    await mech.round(ctx);
  } finally {
    const kept = { last: ctx.last };
    for (const k of Object.keys(ctx)) {
      if (s.base.has(k)) continue;
      kept[k] = ctx[k];
      delete ctx[k];
    }
    s.memo.set(member.id, kept);
    ctx.game = s.bag;
    ctx.opts = s.opts;
  }
}
