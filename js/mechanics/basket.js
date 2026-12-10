// "Mets trois pommes dans le panier !" — drag (or tap) things into the basket;
// every one is counted aloud, taking one back out counts down.
// opts: max [per level], scene (backdrop id)
import { h, randInt, pickOne, sleep, flash } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { lang, word } from '../core/i18n.js';
import { useStyle } from '../core/style.js';
import { speakable } from '../core/spoken.js';
import { hits } from '../core/drag.js';
import { dotsOf } from '../core/bubble.js';
import { numbers } from '../data/basics.js';
import { countables } from '../data/countables.js';
import { seekPhrase, jaCount } from '../data/phrases-seek.js';
import { makeScene, objectFace } from './seek/scene.js';

useStyle('basket', `
.game.basket .stage { gap: 10px; }
.bk-row { position: absolute; left: 0; right: 0; bottom: 3%; height: 34%; display: flex; align-items: center; justify-content: center; gap: 18px; pointer-events: none; }
.bk-row > * { pointer-events: auto; }
.bk-basket { position: relative; height: 100%; width: clamp(150px, 46%, 420px); flex-shrink: 1; border-radius: 0 0 50% 50% / 0 0 40% 40%;
  background: repeating-linear-gradient(45deg, #a1887f 0 12px, #8d6e63 12px 24px); box-shadow: var(--shadow), inset 0 10px 0 #6d4c41;
  display: flex; flex-wrap: wrap; align-content: center; justify-content: center; gap: 2px; padding: 18px 14px 10px; }
.bk-basket.wobble { animation: wiggle .5s; }
.bk-in { font-size: clamp(30px, 6vmin, 50px); line-height: 1; }
.bk-num { flex-shrink: 0; font-size: clamp(54px, 11vmin, 110px); font-weight: 800; color: #5d4037; min-width: 1.2em; text-align: center;
  background: #fff; border-radius: 28px; box-shadow: var(--shadow); padding: 0 16px; }
.bk-target { font-size: clamp(34px, 7vmin, 70px); white-space: nowrap; flex-shrink: 0; }
`);

function instruction(thing, n) {
  if (lang() === 'ja') return seekPhrase('putIn', thing.ja, jaCount(n));
  return n === 1 ? seekPhrase('putIn', thing.fr.one.split(' ')[0], thing.fr.one.split(' ').slice(1).join(' '))
    : seekPhrase('putIn', numbers[n].fr, thing.fr.many);
}

export async function round(ctx) {
  const max = ctx.lv(ctx.opts.max || [3, 4, 5]);
  let n = randInt(1, max);
  if (n === ctx.last && max > 1) n = (n % max) + 1;
  ctx.last = n;
  const thing = pickOne(countables);
  const extra = randInt(2, Math.min(4, 14 - n));

  const scene = makeScene(ctx.opts.scene || 'kitchen');
  scene.counter.remove();
  const basket = h('div', { class: 'bk-basket' });
  let count = 0;
  const num = speakable(h('div', { class: 'bk-num' }, '0'), () => word(numbers[count]));
  const target = speakable(h('div', { class: 'bk-target' }, `${thing.e}×${n}`), () => instruction(thing, n));
  ctx.stage.append(scene.el);
  scene.el.append(h('div', { class: 'bk-row' }, target, basket, num));

  let finished = null;
  let over = false;
  const done = new Promise((r) => { finished = r; });

  const update = async () => {
    num.textContent = String(count);
    flash(basket, 'wobble', 500);
    await ctx.say(word(numbers[count]) || String(count));
    if (count === n) {
      over = true;
      await sleep(300);
      await ctx.say(seekPhrase('basketDone', word(numbers[n])));
      await ctx.right(basket);
      finished();
    } else if (count > n) {
      ctx.say(seekPhrase('tooMany'));
    }
  };

  // The scene makes each thing tappable and carriable (core/grab.js): a tap,
  // or a drop on the basket, puts it in.
  const putIn = (obj) => {
    if (over) return false;
    obj.el.style.visibility = 'hidden';
    const back = h('button', { class: 'bk-in' }, thing.e);
    back.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (over) return;
      back.remove();
      Object.assign(obj.el.style, obj.home, { visibility: '' });
      sfx.pop();
      count -= 1;
      update();
    });
    basket.append(back);
    sfx.drop();
    count += 1;
    update();
    return true;
  };
  const objs = scene.place(Array.from({ length: n + extra }, () => ({
    face: objectFace(thing),
    onTap: putIn,
    onDrop: (p, obj) => hits(p, basket, 30) && putIn(obj),
  })), { y0: 8, y1: 60 });
  for (const obj of objs) obj.home = { left: obj.el.style.left, top: obj.el.style.top }; // where it goes back to

  ctx.ask(() => instruction(thing, n), { picture: () => dotsOf(n, thing.e) });
  // the showing hand puts one in (a tap does it, as does a drop on the basket)
  ctx.how = () => { const o = objs.find((x) => x.el.style.visibility !== 'hidden'); return o && { move: 'drag', from: o.el, to: basket }; };
  await done;
}
