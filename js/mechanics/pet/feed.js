// Feeding: the pet thinks of a food; carry it to the pet's mouth. Small world:
// only that food, one or two pieces (munch, "encore"). Big world: three foods,
// the wrong one gets a polite "no thank you" and slides back.
import { h, shuffle, sample, sleep } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { word } from '../../core/i18n.js';
import { sfx } from '../../core/sfx.js';
import { speakable } from '../../core/spoken.js';
import { draggable, hits } from '../../core/drag.js';
import { petFoods, petPhrase } from '../../data/phrases-pet.js';
import { choreSfx } from '../chores/sounds.js';
import { place } from './body.js';

useStyle('pet-feed', `
.pet-food { width: clamp(110px, 18vmin, 150px); aspect-ratio: 1; border-radius: 50%; display: grid; place-items: center;
  background: radial-gradient(#fff 0 55%, #ffcc80 56% 66%, #fff 67%); box-shadow: var(--shadow); font-size: clamp(64px, 11vmin, 96px); line-height: 1; }
.pet-food.done { visibility: hidden; }
`);

export async function feed({ ctx, room, pet, kind, big, last }) {
  const want = shuffle(kind.likes.filter((f) => f !== last))[0] || kind.likes[0];
  const pieces = big ? [want, ...sample(Object.values(petFoods), 2, [want])] : Array(ctx.lv([1, 2, 2])).fill(want);
  const xs = pieces.length === 1 ? [50] : pieces.length === 2 ? [34, 66] : [24, 50, 76];
  const cards = shuffle(pieces).map((f, i) => {
    const el = speakable(place(room, h('div', { class: 'pet-food' }, f.e), xs[i], 86), word(f));
    el._food = f;
    return el;
  });
  const left = () => cards.filter((c) => c._food === want && !c.classList.contains('done'));
  pet.think(want.e);
  ctx.hintTarget = left()[0];
  ctx.how = () => (ctx.hintTarget ? { move: 'drag', from: ctx.hintTarget, to: pet.el } : null);
  ctx.ask(() => (big ? petPhrase('feedThis', kind, want) : petPhrase('feed', kind)), { picture: want.e });

  await new Promise((resolve) => {
    for (const card of cards) {
      draggable(card, {
        places: [pet.el],
        onDrop: async (pt, el) => {
          if (!hits(pt, pet.el, 30)) return false;
          if (el._food !== want) {
            ctx.wrong(el);
            ctx.say(petPhrase('notThat', kind, want));
            return false;
          }
          el.classList.add('done');
          sfx.drop();
          choreSfx.munch();
          ctx.hintTarget = left()[0] || null;
          pet.eat();
          if (!ctx.hintTarget) { resolve(); return true; }
          ctx.say(petPhrase('more'));
          return true;
        },
      });
    }
  });
  pet.think(null);
  await sleep(600);
  await ctx.say(petPhrase('yum'));
  return want;
}
