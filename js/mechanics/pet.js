// Mon animal / ペット: a pet to look after. Each round answers one need, in
// turn: it is hungry (carry its food to it), dirty (rub the mud off with the
// sponge), sleepy (blanket on, light off). The pet stays the same while the
// game is open; it thinks of what it needs in a bubble (playable without sound).
// opts.big: the 5-year-old's world (a choice of foods, more mud and a rinse,
// the teddy before the blanket). The needs live in ./pet/.
import { h, sleep, pickOne } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { sfx } from '../core/sfx.js';
import { pets, petPhrase } from '../data/phrases-pet.js';
import { makePet, place } from './pet/body.js';
import { feed } from './pet/feed.js';
import { wash } from './pet/wash.js';
import { bedtime } from './pet/sleep.js';

useStyle('pet', `
.game.pet .stage { padding-top: 0; }
.pet-room { position: relative; flex: 1; align-self: stretch; min-height: 0; border-radius: 28px; overflow: hidden; box-shadow: var(--shadow);
  background: linear-gradient(#fff3e0 0 62%, #d7a86e 62% 63%, #e6bf8a 63%); transition: background 1s; }
.pet-window { position: absolute; left: 5%; top: 7%; width: 12%; aspect-ratio: 1; border-radius: 14px; border: 8px solid #fff;
  background: linear-gradient(#81d4fa, #b3e5fc); box-shadow: var(--shadow); pointer-events: none; }
`);

const NEEDS = [feed, wash, bedtime];
const kept = new WeakMap(); // ctx → { kind, n, food }: the pet stays while the game is open

export async function round(ctx) {
  let st = kept.get(ctx);
  if (!st) { st = { kind: pickOne(pets), n: -1, food: null }; kept.set(ctx, st); }
  st.n += 1;
  const need = NEEDS[st.n % NEEDS.length];
  const big = !!ctx.opts.big;
  const room = h('div', { class: 'pet-room' }, h('div', { class: 'pet-window' }));
  ctx.stage.append(room);
  const pet = makePet(st.kind);
  place(room, pet.el, 50, 42);
  await sleep(50); // the room gets its size before things are placed
  if (!ctx.alive) return;

  const food = await need({ ctx, room, pet, kind: st.kind, big, last: st.food });
  if (!ctx.alive) return;
  if (need === feed) st.food = food;
  if (need !== bedtime) {
    sfx.good();
    await pet.happy();
    await ctx.say(petPhrase('happy', st.kind));
  }
  await sleep(300);
}
