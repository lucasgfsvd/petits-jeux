// A hungry animal asks for one food: drag it into its mouth.
// opts: animals, foods, n: [foods shown per level]
import { h, shuffle, sample, pickOne, sleep, flash } from '../core/ui.js';
import { speakable } from '../core/spoken.js';
import { draggable, hits } from '../core/drag.js';
import { word } from '../core/i18n.js';
import { phrase } from '../data/phrases.js';
import { sfx } from '../core/sfx.js';
import { useStyle } from '../core/style.js';
import { backdrop } from './backdrop/backdrop.js';

useStyle('feed', `
.fd-animal { width: clamp(200px, 40vmin, 320px); aspect-ratio: 1; border-radius: 50%; background: #fff;
  box-shadow: var(--shadow); display: grid; place-items: center; border: 6px dashed #ffcc80; }
.fd-animal .fd-e { font-size: clamp(120px, 26vmin, 210px); line-height: 1; }
.fd-animal.eat { animation: fd-chomp .5s 2; }
@keyframes fd-chomp { 50% { transform: scale(1.12) rotate(-5deg); } }
.fd-foods { display: flex; justify-content: center; gap: clamp(16px, 4vw, 40px); }
.fd-food { width: clamp(110px, 20vmin, 160px); aspect-ratio: 1; display: grid; place-items: center;
  background: #fff; border-radius: 28px; box-shadow: var(--shadow); font-size: clamp(64px, 13vmin, 110px); }
.fd-food.done { visibility: hidden; }
`);

export async function round(ctx) {
  const o = ctx.opts;
  const animal = pickOne(o.animals);
  const n = ctx.lv(o.n || [2, 2, 3]);
  const foods = o.foods.filter((f) => f !== ctx.last);
  const food = pickOne(foods);
  ctx.last = food;
  const items = shuffle([food, ...sample(o.foods, n - 1, [food])]);

  const mouth = speakable(h('div', { class: 'fd-animal' }, h('span', { class: 'fd-e' }, animal.e)), () => phrase('hungry', word(food)));
  const cards = items.map((f) => speakable(h('div', { class: 'fd-food' }, f.e), word(f)));
  backdrop(ctx, 'paddock');
  ctx.stage.append(mouth, h('div', { class: 'fd-foods' }, ...cards));
  ctx.hintTarget = cards[items.indexOf(food)];
  ctx.ask(() => phrase('hungry', word(food)), { picture: food.e });
  ctx.how = () => ({ move: 'drag', from: ctx.hintTarget, to: mouth });

  await new Promise((resolve) => {
    items.forEach((f, i) => {
      draggable(cards[i], {
        places: [mouth],
        onDrop: async (pt, el) => {
          if (!hits(pt, mouth, 40)) return false;
          if (f !== food) {
            ctx.wrong(el);
            ctx.say(phrase('itIs', word(f))).then(() => ctx.repeat());
            return false;
          }
          el.classList.add('done');
          sfx.drop();
          flash(mouth, 'eat', 1000);
          resolve();
          return true;
        },
      });
    });
  });
  await ctx.say(phrase('yum'));
  await sleep(200);
  await ctx.right(mouth);
}
