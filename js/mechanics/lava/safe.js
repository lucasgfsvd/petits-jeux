// The small world (3 years): the animals stand on the rug in the middle of
// the room; the alarm rings, 3-2-1, the lava floods the floor all round the
// rug — and WAITS there, bubbling at their toes while they hop nervously.
// A touch on a glowing thing (or carrying an animal onto it) makes the next
// animal jump there. Always in time, never caught. When everyone is up, the
// lava burps, the duck floats by, and everyone cheers.
import { sleep } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { makeDraggable } from '../../core/grab.js';
import { hits } from '../../core/drag.js';
import { lavaPhrase } from '../../data/phrases-lava.js';
import { freeSeat } from './room.js';
import { makeHero, sit, hopTo, nervous, cheer, spotOf } from './hero.js';
import { makeLava, countdown } from './lava-fx.js';

// where the things to climb on stand, in the order they appear with more animals
const PLACES = [['sofa', 18, 66], ['chair', 84, 64], ['toybox', 80, 86], ['cushion', 21, 89], ['stool', 50, 62]];

export async function playSafe(ctx, room, animals) {
  const busy = new Set();
  const heroes = animals.map(makeHero);
  const onRug = () => heroes.filter((x) => spotOf(x)?.dataset.kind === 'rug');
  const spots = PLACES.slice(0, Math.min(PLACES.length, animals.length + 2))
    .map(([kind, x, y]) => room.spot(kind, x, y, { onTap: (s) => tapSpot(s) }));
  const rug = room.spot('rug', 50, 82, { seats: heroes.length, w: 24 + 8 * heroes.length });
  heroes.forEach((x, i) => sit(x, rug._seats[i]));
  let flooded = false;
  const lava = makeLava(room, { onDuck: () => ctx.say(lavaPhrase('quack')), onBurp: () => ctx.say(lavaPhrase('burp')) });

  const free = () => spots.filter(freeSeat);
  const point = () => {
    for (const s of spots) s.classList.toggle('glow', !!freeSeat(s) && onRug().length > 0);
    // the hand taps the free thing nearest the rug
    ctx.hintTarget = onRug().length ? free().sort((a, b) => Math.abs(50 - parseFloat(a.style.left)) - Math.abs(50 - parseFloat(b.style.left)))[0] : null;
  };
  point();

  let finish;
  const done = new Promise((r) => { finish = r; });
  const jump = async (hero, spot) => {
    const seat = freeSeat(spot);
    if (!seat || busy.has(hero)) return false;
    busy.add(hero);
    nervous(hero, false);
    await hopTo(hero, seat);
    busy.delete(hero);
    if (!ctx.alive) return true;
    sfx.drop();
    cheer(hero);
    point();
    if (!onRug().length) finish();
    else ctx.say(lavaPhrase('safe'));
    return true;
  };
  // a touch on a thing: the next animal still on the rug jumps there
  const tapSpot = (spot) => {
    const hero = onRug().find((x) => !busy.has(x));
    if (hero && freeSeat(spot)) jump(hero, spot);
    else spot.querySelector('.lava-hero') ? cheer(heroes.find((x) => spotOf(x) === spot)) : sfx.soft();
  };
  for (const hero of heroes) {
    makeDraggable(hero.el, {
      mode: 'float',
      enabled: () => !busy.has(hero),
      places: () => free(),
      onDrop: async (pt) => {
        const spot = free().find((s) => hits(pt, s, 16));
        return spot ? jump(hero, spot) : false;
      },
    });
  }

  const one = animals.length === 1;
  const asked = ctx.ask(() => (one ? lavaPhrase('save', animals[0]) : lavaPhrase('saveAll')), { picture: `${one ? animals[0].e : '🐾'}⬆️🛋️` });
  // the alarm and the countdown start once the instruction is said
  const flood = asked.then(async () => {
    if (!ctx.alive) return;
    await countdown(room, () => ctx.alive);
    if (!ctx.alive) return;
    lava.flood();
    flooded = true;
    rug.classList.add('sizzle');
    for (const x of onRug()) nervous(x, true);
    if (onRug().length) ctx.say(lavaPhrase('lava'));
  });

  await done;
  await flood; // the lava comes anyway: they made it in time
  if (!ctx.alive) return;
  await sleep(flooded ? 900 : 0);
  rug.classList.remove('sizzle');
  rug.animate([{ translate: '0 0' }, { translate: '0 60%', opacity: 0.3 }], { duration: 900, fill: 'forwards' }); // the rug sinks: just in time!
  const r = room.el.getBoundingClientRect();
  lava.burp(r.width * 0.5, r.height * 0.84);
  heroes.forEach(cheer);
  sfx.good();
  await ctx.say(lavaPhrase('allSafe'));
  if (!ctx.alive) return;
  await sleep(500);
  lava.drain();
  await sleep(900);
}
