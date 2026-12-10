// 🌋 Le sol est de la lave ! / ゆか が マグマ だ！ — the floor-is-lava game.
// A cosy room (lava/room.js), a little animal standing on the rug; an alarm,
// a big 3-2-1 drawn on screen, and the floor turns into friendly cartoon lava
// (lava/lava-fx.js: bubbles, burps, a rubber duck floating on it).
//   small world (opts.big false): touch a glowing thing and the animal jumps
//     up there; the lava waits for it (lava/safe.js). opts.n: animals per
//     round, per level.
//   big world (opts.big): hop the animal across a path of cushions to the toy
//     box with a treat; cushions wobble and sink; caught = a funny hot-feet
//     dance, then back on (lava/path.js). opts.hops / sink / drift per level.
// A new animal each round (they take turns), never a fail.
import { lavaAnimals, lavaTreats } from '../data/phrases-lava.js';
import { makeRoom } from './lava/room.js';
import { playSafe } from './lava/safe.js';
import { playPath } from './lava/path.js';

const turns = new WeakMap(); // ctx → round count: the animals take turns while the game is open

const nth = (list, i) => list[i % list.length];

export async function round(ctx) {
  const o = ctx.opts;
  const n = (turns.get(ctx) ?? Math.floor(Math.random() * lavaAnimals.length)) + 1;
  turns.set(ctx, n);
  const room = makeRoom(ctx.stage);
  await new Promise((r) => requestAnimationFrame(r)); // the room gets its size before the jumps are measured
  if (!ctx.alive) return;
  if (o.big) {
    await playPath(ctx, room, nth(lavaAnimals, n), nth(lavaTreats, n), {
      hops: ctx.lv(o.hops || [2]), sink: ctx.lv(o.sink || [6]), drift: ctx.lv(o.drift || [0]),
    });
  } else {
    const count = ctx.lv(o.n || [1]);
    await playSafe(ctx, room, Array.from({ length: count }, (_, i) => nth(lavaAnimals, n + i * 2)));
  }
}
