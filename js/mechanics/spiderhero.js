// 🕷️ Super Araignée / スパイダー ヒーロー — our own spider-powered hero (purple
// suit, round yellow goggles, a small spider badge; spiderhero/hero.js) in a
// sunny city. Silly little thieves wander about with what they took
// (balloons, a lolly, a teddy, cookies, bananas). Tap a spot and the hero
// swings there on a web line, or drag the hero about; touching a thief
// wraps it in a web cocoon, what it took floats back to its owner on the
// street, and the cocoon goes into the police van (spiderhero/play.js).
//   small world: a few slow thieves, a generous touch, catch them all.
//   big world (opts.big): more and quicker thieves, each catch counted aloud;
//     every other round the listening twist: catch the one that is named
//     ("le robot !"), or from opts.hatsFrom on, by its hat colour.
// opts: n, speed (vmin/s), reach (vmin) per level; big; hatsFrom (level).
// No fail state: the wrong thief just hops aside ("pas moi !").
import { h, shuffle, pickOne } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { shSay, VILLAINS, HATS } from '../data/phrases-spiderhero.js';
import { heroArt } from './spiderhero/hero.js';
import { villainArt } from './spiderhero/villains.js';
import { playRound } from './spiderhero/play.js';

useStyle('spiderhero', `
.sh-pic { position: relative; display: grid; place-items: center; width: 74px; height: 74px; }
.sh-pic .sh-vil-face { font-size: 50px; }
.sh-pic .sh-vil-loot { font-size: 26px; }
.sh-pic .sh-slime { width: 64px; height: 50px; }
`);

const turns = new WeakMap(); // ctx → rounds played since opening

const pic = (kind, hat) => h('span', { class: 'sh-pic' }, villainArt(kind, hat));
const web = () => h('span', { class: 'emo' }, '🕸️');
/** The bubble lays its children out in a row: a fragment, not a wrapper. */
const row = (...kids) => { const f = document.createDocumentFragment(); f.append(...kids); return f; };

/** What is asked now: the sentence and its picture (the hero, a web, the thief). */
function asker(mode, kinds) {
  return (target) => {
    if (mode === 'all') return { text: () => shSay('catchAll'), picture: row(heroArt(), web(), pic(kinds[0])) };
    const say = mode === 'hat' ? () => shSay('catchHat', target.hat) : () => shSay('catchOne', target.kind);
    return { text: say, picture: row(heroArt(), web(), pic(target.kind, target.hat)) };
  };
}

export async function round(ctx) {
  const o = ctx.opts;
  const k = turns.get(ctx) ?? 0;
  turns.set(ctx, k + 1);
  const n = Math.min(VILLAINS.length, ctx.lv(o.n || [3]));
  let mode = 'all';
  if (o.big && k % 2 === 1) mode = ctx.level >= (o.hatsFrom ?? 2) && Math.random() < 0.5 ? 'hat' : 'kind';
  const kinds = mode === 'hat' ? Array(n).fill(VILLAINS[0]) : shuffle(VILLAINS).slice(0, n);
  const hats = mode === 'hat' ? shuffle(HATS).slice(0, n) : kinds.map(() => null);
  await playRound(ctx, {
    kinds,
    hats,
    mode,
    count: !!o.big,
    speed: ctx.lv(o.speed || [3.5]),
    reach: ctx.lv(o.reach || [17]),
    ask: asker(mode, mode === 'all' ? [pickOne(kinds)] : kinds),
  });
}
