// 🎣 Fishing: drag (or tap) to move the hook; whatever it touches bites and is
// reeled up, named and dropped in the bucket, counted aloud.
// opts.mode 'free' (3 years): any catch counts, ctx.lv(opts.goal) catches a round.
// opts.mode 'order' (5 years): "Attrape 3 poissons !" or "Attrape le poisson rouge !";
// a catch that is not asked for is named and put back in the water.
import { h, shuffle, pickOne, randInt, sleep } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { sfx } from '../core/sfx.js';
import { word } from '../core/i18n.js';
import { sparkle } from '../core/celebrate.js';
import { numbers } from '../data/basics.js';
import { catches } from '../data/fun-things.js';
import { funPhrase } from '../data/phrases-fun.js';
import { makeSea, catchPicture } from './fishing/sea.js';

useStyle('fishing', `
.game.fishing .stage { padding-top: 0; }
.fish-bucket { position: absolute; right: 2%; top: 2%; z-index: 6; display: flex; align-items: center; gap: 6px;
  background: rgba(255,255,255,.85); border-radius: 22px; padding: 6px 12px; font-size: 30px; font-weight: 800; }
.fish-bucket .b { font-size: 48px; }
.fish-bucket .got { display: flex; font-size: 34px; }
.fish-bucket .got svg { width: 40px; height: auto; }
`);

const FISH = catches.filter((c) => c.fish);

export function round(ctx) {
  const order = ctx.opts.mode === 'order';
  return new Promise((resolve) => {
    let got = 0;
    let goal = ctx.lv(ctx.opts.goal || [3, 4, 5]);
    let wanted = null; // a specific catch to find (order mode)

    const gotRow = h('span', { class: 'got' });
    const counter = h('span', {}, '0');
    const bucket = h('div', { class: 'fish-bucket' }, h('span', { class: 'b' }, '🪣'), counter, gotRow);

    const sea = makeSea({ isAlive: () => ctx.alive, onCatch });
    sea.el.append(bucket);
    ctx.stage.append(sea.el);

    // the showing hand: the hook carried down to something in the water
    ctx.how = () => {
      const hook = sea.el.querySelector('.fish-hook');
      const crit = sea.el.querySelector('.fish-crit');
      return hook && crit && { move: 'drag', from: hook, to: crit };
    };
    // Fill the sea: mostly fish, some creatures and one or two surprises.
    const pool = [...shuffle(FISH).slice(0, 4), ...shuffle(catches.filter((c) => !c.fish)).slice(0, 4)];
    pool.forEach((it) => sea.add(it));

    if (order && Math.random() < 0.5) {
      wanted = pickOne(pool);
      goal = 1;
      ctx.ask(() => funPhrase('fishThing', word(wanted)));
    } else if (order) {
      goal = randInt(2, ctx.lv([2, 3, 4]));
      ctx.ask(() => funPhrase('fishCount', goal));
    } else {
      ctx.ask(() => funPhrase('fishGo'));
    }

    const counts = (item) => (wanted ? item.id === wanted.id : !order || item.fish);

    async function onCatch(item, el) {
      if (!counts(item)) {
        await ctx.say(funPhrase('putBack', word(item)));
        el.remove();
        sea.add(item);
        ctx.repeat();
        return;
      }
      got += 1;
      sfx.good();
      sparkle(bucket);
      el.remove();
      counter.textContent = String(got);
      gotRow.append(catchPicture(item));
      if (gotRow.children.length > 5) gotRow.firstChild.remove();
      await ctx.say(`${funPhrase('caught', word(item))} ${funPhrase('num', word(numbers[got]))}`);
      if (got >= goal) {
        await ctx.right(bucket);
        resolve();
        return;
      }
      await sleep(400);
      sea.add(wanted ? item : pickOne(FISH));
    }
  });
}
