// Feed the pets: each pet has its bowl; drag the right food into the right
// bowl (bone for the dog, fish for the cat). The wrong bowl: the pet says what
// it likes and the food slides back. Big world: a rabbit too, two pieces each.
import { h, shuffle, sleep, flash } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { word } from '../../core/i18n.js';
import { sfx } from '../../core/sfx.js';
import { speakable } from '../../core/spoken.js';
import { sparkle } from '../../core/celebrate.js';
import { cw } from '../../data/words-chores.js';
import { chorePhrase, countWord } from '../../data/phrases-chores.js';
import { put, carry, finished } from './kit.js';
import { choreSfx } from './sounds.js';

useStyle('chores-pets', `
.ch-petbowl { width: 20vmin; height: 10vmin; border-radius: 10px 10px 50% 50% / 10px 10px 100% 100%; box-shadow: var(--shadow);
  display: flex; justify-content: center; align-items: flex-start; gap: 2px; font-size: 5vmin; padding-top: 1vmin; }
.ch-pet.eat { animation: ch-munch .3s 4; }
@keyframes ch-munch { 50% { transform: translate(-50%, -50%) scale(1.12) rotate(-6deg); } }
`);

const PETS = [
  { animal: cw.dog, food: cw.bone, color: '#ef5350' },
  { animal: cw.cat, food: cw.fish, color: '#42a5f5' },
  { animal: cw.rabbit, food: cw.carrot, color: '#ffca28' },
];

export default {
  id: 'pets',
  icon: '🦴',
  room: 'kitchen',
  by: 'dog',
  async run({ ctx, room, big }) {
    const pets = PETS.slice(0, big ? 3 : 2);
    const per = big ? 2 : 1;
    const xs = pets.length === 3 ? [22, 50, 78] : [30, 70];
    const slots = pets.map((p, i) => {
      const pet = speakable(put(room, p.animal.e, xs[i], 26, { size: 17, cls: 'ch-pet' }), () => chorePhrase('wants', word(p.animal), word(p.food)));
      const bowl = put(room, h('div', { class: 'ch-petbowl', style: { background: p.color } }), xs[i], 56);
      return { ...p, pet, bowl, got: 0 };
    });
    const foods = shuffle(pets.flatMap((p) => Array.from({ length: per }, () => p)));
    const done = finished();
    let fed = 0;
    const left = () => items.find((it) => !it.dataset.done);

    const items = foods.map((p, i) => {
      const x = 50 + (i - (foods.length - 1) / 2) * (foods.length > 4 ? 14 : 18);
      const el = put(room, p.food.e, x, 86, { size: 11 });
      return carry(ctx, el, room, {
        say: () => word(p.food),
        targets: () => slots.map((s) => s.bowl),
        drop: async (bowl) => {
          const s = slots.find((x) => x.bowl === bowl);
          if (s.food !== p.food) {
            sfx.bad();
            flash(s.pet, 'wiggle');
            ctx.say(chorePhrase('wants', word(s.animal), word(s.food)));
            return false;
          }
          el.dataset.done = '1';
          el.classList.add('gone');
          s.got += 1;
          bowl.firstChild.append(h('span', {}, p.food.e));
          choreSfx.plop();
          ctx.hintTarget = left() || null;
          if (big) ctx.say(countWord(s.got));
          if (s.got === per) eat(s);
          return true;
        },
      });
    });

    const eat = async (s) => {
      await sleep(big ? 500 : 100);
      s.pet.classList.add('eat');
      choreSfx.munch();
      await sleep(1300);
      s.pet.classList.remove('eat');
      s.bowl.firstChild.replaceChildren();
      sparkle(s.pet, 8);
      await ctx.say(chorePhrase('yumPet', word(s.animal)));
      fed += 1;
      if (fed === pets.length) done.resolve();
    };

    ctx.hintTarget = items[0];
    ctx.ask(() => chorePhrase(big ? 'petsBig' : 'pets'));
    await done.p;
  },
};
