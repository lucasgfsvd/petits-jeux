// 🦭 The hungry seal: it sits on an ice floe and shows in its thought bubble
// what it wants (any fish; for the 5-year-old, one fish in particular). Catch
// it with the hook (fishing/sea.js), then touch the seal: the fish flies into
// its mouth, it barks and claps, counted aloud, and one more plate fills.
// Anything else is named and goes back in the water.
import { h, shuffle, pickOne } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { sfx } from '../../core/sfx.js';
import { word } from '../../core/i18n.js';
import { sparkle } from '../../core/celebrate.js';
import { numbers } from '../../data/basics.js';
import { catches } from '../../data/fun-things.js';
import { funPhrase } from '../../data/phrases-fun.js';
import { funny } from '../sports/funny.js';
import { makeSea, catchPicture } from './sea.js';

useStyle('fishing-seal', `
.fs-floe { position: absolute; right: 2%; top: max(2px, calc(18% - 112px)); z-index: 6; display: flex; align-items: center; gap: 10px; pointer-events: none; }
.fs-seal { pointer-events: auto; width: 124px; height: 112px; border-radius: 40px; font-size: 84px; line-height: 1; display: grid; place-items: end center;
  background: radial-gradient(ellipse 60% 22% at 50% 92%, #fff 0 96%, transparent 100%); }
.fs-seal.ask { animation: hint 1.2s infinite; }
.fs-seal.no { animation: fs-no .5s 2; }
@keyframes fs-no { 25% { rotate: -10deg; } 75% { rotate: 10deg; } }
.fs-seal.yum { animation: bounce .3s 4 alternate; }
.fs-want { position: relative; min-width: 88px; height: 76px; padding: 0 8px; border-radius: 38px; background: #fff; box-shadow: var(--shadow);
  display: grid; place-items: center; font-size: 50px; line-height: 1; }
.fs-want::after { content: ''; position: absolute; right: -14px; bottom: 4px; width: 16px; height: 16px; border-radius: 50%; background: #fff; }
.fs-want svg, .fs-plate svg { width: 64px; height: auto; display: block; }
.fs-plates { position: absolute; left: 50%; top: 2%; translate: -50% 0; z-index: 6; display: flex; gap: 8px; pointer-events: none; }
.fs-plate { width: 56px; height: 56px; border-radius: 50%; border: 4px dashed #fff; background: rgba(255,255,255,.35);
  display: grid; place-items: center; font-size: 34px; line-height: 1; overflow: hidden; }
.fs-plate.full { border: 4px solid #ffca28; background: #fff; }
.fs-plate svg { width: 46px; }
`);

const FISH = catches.filter((c) => c.fish);

export function seal(ctx) {
  const order = ctx.opts.mode === 'order';
  const goal = ctx.lv(ctx.opts.goal || [3, 4, 5]);
  return new Promise((resolve) => {
    let fed = 0;
    let wanted = null; // order: the one fish the seal wants now
    let held = null; // a catch waiting at the rod: { item, el, done }

    const sea = makeSea({ isAlive: () => ctx.alive, onCatch });
    const want = h('div', { class: 'fs-want' });
    const pup = h('button', { class: 'fs-seal' }, '🦭');
    const plates = Array.from({ length: goal }, () => h('span', { class: 'fs-plate' }));
    sea.el.append(h('div', { class: 'fs-floe' }, want, pup), h('div', { class: 'fs-plates' }, ...plates));
    ctx.stage.append(sea.el);
    [...shuffle(FISH).slice(0, 4), ...shuffle(catches.filter((c) => !c.fish)).slice(0, 3)].forEach((it) => sea.add(it));

    const wants = (item) => (wanted ? item.id === wanted.id : item.fish);
    // the showing hand: the hook carried down to a catch the seal wants;
    // once one is caught, a tap on the seal (ctx.hintTarget)
    ctx.how = () => {
      if (held) return null;
      const hook = sea.el.querySelector('.fish-hook');
      const c = sea.crits.find((x) => wants(x.item)) || sea.crits[0];
      return hook && c && { move: 'drag', from: hook, to: c.el };
    };

    const pictureOf = () => (wanted ? catchPicture(wanted) : '🐟');
    function ask() {
      if (order) wanted = pickOne(sea.crits.filter((c) => c.item.fish)).item;
      want.replaceChildren(wanted ? catchPicture(wanted) : '🐟');
      ctx.hintTarget = null;
      ctx.ask(() => (wanted ? funPhrase('sealWants', word(wanted)) : funPhrase('sealAsk')), { picture: pictureOf });
    }

    pup.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation(); // not an aim of the hook
      if (!held) { funny.bark(); return; }
      const g = held;
      held = null;
      give(g);
    });

    async function onCatch(item, el) {
      if (!wants(item)) {
        pup.classList.remove('no');
        void pup.offsetWidth;
        pup.classList.add('no');
        await ctx.say(funPhrase('sealNo', word(item)));
        el.remove();
        sea.add(item);
        ctx.repeat();
        return undefined;
      }
      sfx.good();
      pup.classList.add('ask');
      ctx.hintTarget = pup;
      ctx.ask(() => funPhrase('sealGive'), { picture: '🦭' });
      return new Promise((done) => { held = { item, el, done }; });
    }

    async function give({ item, el, done }) {
      pup.classList.remove('ask');
      ctx.hintTarget = null;
      const s = sea.el.getBoundingClientRect();
      const b = pup.getBoundingClientRect();
      const to = { left: `${b.left - s.left + b.width * 0.4}px`, top: `${b.top - s.top + b.height * 0.35}px` };
      const mid = { left: `${(parseFloat(el.style.left) + parseFloat(to.left)) / 2}px`, top: '0px' };
      sfx.flip();
      await el.animate([{ left: el.style.left, top: el.style.top }, mid, { ...to, scale: 0.4 }], { duration: 750, easing: 'ease-in-out', fill: 'forwards' }).finished.catch(() => {});
      el.remove();
      if (!ctx.alive) return;
      funny.munch();
      funny.bark();
      pup.classList.add('yum');
      sparkle(pup);
      fed += 1;
      plates[fed - 1].append(catchPicture(item));
      plates[fed - 1].classList.add('full');
      await ctx.say(funPhrase('sealYum', word(numbers[fed])));
      pup.classList.remove('yum');
      if (fed >= goal) {
        await ctx.say(funPhrase('sealFull'));
        await ctx.right(pup);
        resolve();
      } else {
        sea.add(pickOne(FISH));
        ask();
      }
      done();
    }

    ask();
  });
}
