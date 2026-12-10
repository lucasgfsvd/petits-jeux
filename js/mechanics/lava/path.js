// The big world (5 years): a path of things to hop across the lava, from the
// rug to the toy box with a treat on it. Carry the animal (or touch the next
// thing) one hop at a time. Once the lava is in, a cushion it stands on
// wobbles, then sinks: stay too long and the lava catches it — a funny
// hot-feet dance with steam, then the cushion bobs up again and it climbs
// back on (never a fail). Jumping two at once falls short into the lava:
// the same dance, back where it was. opts per level: hops (things between
// rug and toy box), sink (seconds a cushion holds), drift (drifting ones).
import { sleep, shuffle } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { confetti } from '../../core/celebrate.js';
import { makeDraggable } from '../../core/grab.js';
import { hits } from '../../core/drag.js';
import { lavaPhrase } from '../../data/phrases-lava.js';
import { makeHero, sit, hopTo, hotFeet, cheer, nervous } from './hero.js';
import { makeLava, countdown, lick } from './lava-fx.js';
import { lavaSfx } from './sounds.js';

const MIDS = ['cushion', 'stool', 'cushion', 'books', 'cushion', 'chair', 'cushion'];

/** Where the path's things stand: rug at the left, toy box at the right, zigzag between. */
function layout(n) {
  const kinds = shuffle(MIDS).slice(0, n);
  return [['rug', 10, 80], ...kinds.map((k, i) => [k, 10 + (78 * (i + 1)) / (n + 1), i % 2 ? 87 : 69]), ['toybox', 89, 74]];
}

export async function playPath(ctx, room, animal, treat, { hops, sink, drift }) {
  const path = layout(hops).map(([kind, x, y], i) => {
    const s = room.spot(kind, x, y, { w: kind === 'rug' ? 18 : kind === 'toybox' ? 17 : 14, treat: kind === 'toybox' ? treat : null, onTap: () => go(i) });
    s.dataset.i = i;
    return s;
  });
  shuffle(path.slice(1, -1)).slice(0, drift).forEach((s) => s.classList.add('drift'));
  const hero = makeHero(animal);
  sit(hero, path[0]._seats[0]);
  path[0].classList.add('held');
  let at = 0;
  let busy = false;
  let lavaOn = false;
  let caught = 0;
  let sinking = null; // { timer, anim } of the cushion under the hero
  let finish;
  const done = new Promise((r) => { finish = r; });
  const lava = makeLava(room, { onDuck: () => ctx.say(lavaPhrase('quack')), onBurp: () => ctx.say(lavaPhrase('burp')) });
  const point = () => {
    hero.el.dataset.at = at;
    ctx.hintTarget = path[at + 1] || null;
    path.forEach((s, i) => s.classList.toggle('glow', i === at + 1));
  };
  ctx.how = () => (busy || !path[at + 1] ? null : { move: 'drag', from: hero.el, to: path[at + 1] });
  point();

  const unSink = () => {
    clearTimeout(sinking?.timer);
    sinking?.anim?.cancel();
    sinking?.rise?.cancel();
    sinking = null;
  };
  // the cushion under the hero wobbles for half its time, then sinks
  const startSink = () => {
    unSink();
    const spot = path[at];
    if (!lavaOn || at === 0 || at === path.length - 1) return;
    const body = spot._body;
    const ms = sink * 1000;
    const anim = body.animate([{ rotate: '0deg', translate: '0 0' }, { rotate: '-5deg', translate: '0 0', offset: 0.15 }, { rotate: '5deg', translate: '0 0', offset: 0.3 },
      { rotate: '-4deg', translate: '0 0', offset: 0.45 }, { rotate: '0deg', translate: '0 6%', offset: 0.55 }, { rotate: '3deg', translate: '0 30%' }], { duration: ms, fill: 'forwards' });
    const rise = lick(spot).animate([{ scale: '1 0' }, { scale: '1 .25', offset: 0.5 }, { scale: '1 1' }], { duration: ms, fill: 'forwards', easing: 'ease-in' });
    sinking = { anim, rise, timer: setTimeout(() => caughtOn(spot), ms) };
  };
  const dance = async (line) => {
    busy = true;
    caught += 1;
    ctx.say(lavaPhrase(caught > 1 && caught % 2 === 0 ? 'hot' : line, animal));
    await hotFeet(hero);
  };
  // caught by the lava on a sinking cushion: dance, the cushion bobs up, climb back
  const caughtOn = async (spot) => {
    if (!ctx.alive || busy || path[at] !== spot) return;
    await dance('ouch');
    if (!ctx.alive) return;
    sinking?.anim.cancel();
    sinking?.rise.cancel();
    spot._body.animate([{ translate: '0 30%' }, { translate: '0 -10%', offset: 0.6 }, { translate: '0 0' }], { duration: 500, easing: 'ease-out' });
    lavaSfx.climb();
    ctx.say(lavaPhrase('back'));
    await sleep(500);
    busy = false;
    startSink();
  };
  // jumped two at once: falls short into the lava, dances, back where it was
  const tooFar = async (j) => {
    busy = true;
    unSink();
    ctx.wrong(path[j]);
    ctx.say(lavaPhrase('tooFar'));
    const from = path[at];
    const splash = room.spot('stool', (parseFloat(from.style.left) + parseFloat(path[j].style.left)) / 2, 90, { w: 1 });
    splash.style.visibility = 'hidden';
    splash._seats[0].style.visibility = 'visible';
    await hopTo(hero, splash._seats[0], { ms: 480 });
    if (lavaOn) await dance('ouch');
    else { cheer(hero); await sleep(700); } // no lava yet: just a bump
    if (!ctx.alive) return;
    lavaSfx.climb();
    await hopTo(hero, from._seats[0]);
    splash.remove();
    busy = false;
    startSink();
  };
  async function go(j) {
    if (busy || !ctx.alive) return false;
    if (j === at) { cheer(hero); sfx.tap(); return false; }
    if (j > at + 1) { tooFar(j); return false; }
    busy = true;
    unSink();
    nervous(hero, false);
    await hopTo(hero, path[j]._seats[0]);
    if (!ctx.alive) return true;
    at = j;
    sfx.drop();
    point();
    busy = false;
    if (at === path.length - 1) finish();
    else startSink();
    return true;
  }

  makeDraggable(hero.el, {
    mode: 'float',
    enabled: () => !busy,
    places: () => [path[at + 1]].filter(Boolean),
    onDrop: async (pt) => {
      const j = path.findIndex((s) => hits(pt, s, 10));
      if (j < 0 || j === at) return false;
      if (j > at + 1) { tooFar(j); return true; }
      return go(j);
    },
  });

  const asked = ctx.ask(() => lavaPhrase('path', animal, treat), { picture: `${animal.e}➡️${treat.e}` });
  const flood = asked.then(async () => {
    if (!ctx.alive) return;
    await countdown(room, () => ctx.alive && room.el.isConnected);
    if (!ctx.alive || !room.el.isConnected || at === path.length - 1) return;
    lava.flood();
    lavaOn = true;
    ctx.say(lavaPhrase('lava'));
    if (!busy) startSink();
  });

  await done;
  unSink();
  if (!ctx.alive) return;
  path.forEach((s) => s.classList.remove('glow'));
  const treatEl = path[path.length - 1].querySelector('.lava-treat');
  treatEl?.animate([{ scale: 1 }, { scale: 1.4 }, { scale: 0, opacity: 0 }], { duration: 700, fill: 'forwards' });
  cheer(hero);
  sfx.good();
  confetti(30);
  await ctx.say(lavaPhrase('goal', animal, treat));
  await Promise.race([flood, sleep(300)]);
  lava.drain();
  await sleep(700);
}
