// La maison / おてつだい: each round is one little household chore done with
// the fingers (water the plants, feed the pets, wash the dishes…), then a
// family member or a pet says thank you and a sticker goes on the helper chart.
// opts.big: the 5-year-old's world adds counting and sorting twists.
// Each chore is its own module in ./chores/ exporting { id, icon, room, by, run(c) };
// run draws into c.room and resolves when the chore is done.
import { h, sleep, pickOne } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { word } from '../core/i18n.js';
import { speakable } from '../core/spoken.js';
import { sparkle } from '../core/celebrate.js';
import { rooms, family, cw } from '../data/words-chores.js';
import { chorePhrase } from '../data/phrases-chores.js';
import { chores } from './chores/list.js';
import { makeChart } from './chores/chart.js';

useStyle('chores', `
.game.chores .stage { padding-top: 0; gap: 8px; }
.ch-top { display: flex; align-items: center; gap: 12px; align-self: stretch; justify-content: center; }
.ch-badge { font-size: clamp(32px, 6vmin, 50px); width: clamp(52px, 9vmin, 72px); aspect-ratio: 1; border-radius: 50%;
  background: #fff; box-shadow: var(--shadow); display: grid; place-items: center; line-height: 1; }
.ch-room { position: relative; flex: 1; align-self: stretch; border-radius: 28px; box-shadow: var(--shadow); min-height: 0; overflow: hidden; }
.ch-bg-garden { background: linear-gradient(#b3e5fc 0 58%, #9ccc65 58%); }
.ch-bg-kitchen { background: linear-gradient(#fff3e0 0 60%, #bcaaa4 60% 62%, #d7ccc8 62%); }
.ch-bg-living { background: linear-gradient(#e8f5e9 0 55%, #a1887f 55% 57%, transparent 57%), repeating-linear-gradient(90deg, #d7a86e 0 70px, #c8965b 70px 73px); }
.ch-bg-bedroom { background: linear-gradient(#ede7f6 0 60%, #b39ddb 60% 62%, #d1c4e9 62%); }
.ch-thank { position: absolute; right: 2%; bottom: 3%; z-index: 50; display: flex; align-items: flex-end; gap: 4px;
  animation: ch-in .5s ease-out both; pointer-events: none; }
.ch-thank .who { font-size: clamp(80px, 17vmin, 140px); line-height: 1; animation: ch-hop .6s ease-in-out 3; }
.ch-thank .heart { font-size: clamp(40px, 8vmin, 70px); align-self: flex-start; animation: ch-beat .5s ease-in-out infinite alternate; }
@keyframes ch-in { from { transform: translateX(120%); } }
@keyframes ch-hop { 50% { transform: translateY(-18px); } }
@keyframes ch-beat { to { transform: scale(1.25); } }
`);

const PETS = { dog: ['dogThanks', cw.dog], cat: ['catThanks', cw.cat], fish: ['fishThanks', { e: '🐠' }] };

/** A chore not yet on the chart, never the same as last time. */
function nextChore(ctx, chart) {
  const done = chart.done();
  const fresh = chores.filter((c) => !done.includes(c.id) && c !== ctx.last);
  ctx.last = pickOne(fresh.length ? fresh : chores.filter((c) => c !== ctx.last));
  return ctx.last;
}

async function thank(ctx, room, by) {
  const pet = PETS[by];
  const person = pet ? null : pickOne(family);
  const who = h('span', { class: 'who' }, pet ? pet[1].e : person.e);
  const box = h('div', { class: 'ch-thank' }, who, h('span', { class: 'heart' }, '❤️'));
  room.append(box);
  await sleep(500);
  sparkle(who, 10);
  await ctx.say(pet ? chorePhrase(pet[0]) : chorePhrase('thanks', word(person)));
}

export async function round(ctx) {
  const chart = makeChart(chores);
  const chore = nextChore(ctx, chart);
  const big = !!ctx.opts.big;
  const place = rooms[chore.room];
  const room = h('div', { class: `ch-room ch-bg-${chore.room}` });
  const badge = speakable(h('div', { class: 'ch-badge' }, place.e), word(place));
  ctx.stage.replaceChildren(h('div', { class: 'ch-top' }, badge, chart.el), room);
  await sleep(50); // let the room get its size before things are placed in it
  if (!ctx.alive) return;
  const by = await chore.run({ ctx, room, big });
  if (!ctx.alive) return;
  await sleep(400);
  await thank(ctx, room, by || chore.by);
  if (!ctx.alive) return;
  await chart.add(ctx, chore);
  await sleep(300);
}
