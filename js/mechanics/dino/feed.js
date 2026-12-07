// 🌿 Dinosaur meals: a hungry dinosaur, three foods (leaves, meat, fish).
// The right one flies into its mouth: "it eats plants, it is a herbivore!";
// a wrong one gets a funny "yuck!". Three dinosaurs per round.
import { h, sleep, shuffle } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { word } from '../../core/i18n.js';
import { speakable } from '../../core/spoken.js';
import { choose } from '../../core/choices.js';
import { dinosaurs } from '../../data/fun-things.js';
import { dinoPhrase, dinoFoods, DIET } from '../../data/phrases-dino.js';
import { funny } from '../sports/funny.js';
import { dinoPicture } from './draw.js';
import { roar } from './roar.js';
import { dinoSurprise } from './surprise.js';

useStyle('dino-feed', `
.df-meadow { position: relative; flex: 1; align-self: stretch; border-radius: 28px; overflow: hidden; margin-bottom: 12px; box-shadow: var(--shadow);
  background: linear-gradient(#ffe0b2 0 50%, #aed581 50%); display: grid; place-items: center; }
.df-dino { width: 34%; display: grid; place-items: center; }
.df-dino .dino-pic.emo { font-size: min(20vw, 26vh); }
.df-dino.no { animation: df-no .5s 2; }
@keyframes df-no { 25% { transform: rotate(-8deg); } 75% { transform: rotate(8deg); } }
.df-dino.yum { animation: df-yum .25s 4 alternate; }
@keyframes df-yum { to { transform: scale(1.08, .94); } }
.df-food { font-size: clamp(60px, 11vmin, 100px); line-height: 1; }
.df-fly { position: fixed; transform: translate(-50%, -50%); font-size: clamp(60px, 11vmin, 100px); z-index: 50; pointer-events: none; }
`);

export async function feed(ctx) {
  for (const dino of shuffle(dinosaurs).slice(0, 3)) {
    if (!ctx.alive) return;
    ctx.stage.replaceChildren();
    const pic = speakable(h('div', { class: 'df-dino' }, dinoPicture(dino)), () => word(dino));
    const meadow = h('div', { class: 'df-meadow' }, pic);
    ctx.stage.append(meadow);
    roar(dino.roar);
    ctx.ask(() => dinoPhrase('feedAsk', word(dino)));
    const right = dinoFoods.find((f) => f.id === DIET[dino.id]);
    await choose(ctx, {
      items: shuffle(dinoFoods),
      correct: right,
      render: (f) => h('span', { class: 'df-food' }, f.e),
      onWrong: () => {
        pic.classList.remove('no');
        void pic.offsetWidth;
        pic.classList.add('no');
        funny.slide();
        return dinoPhrase('yuck');
      },
      after: (f) => {
        eat(pic, f, dino.svg ? 0.85 : 0.2);
        return dinoPhrase(f.id, word(dino));
      },
    });
    if (!ctx.alive) return;
    if (Math.random() < 0.2) { funny.thud(); await ctx.say(dinoPhrase('burp')); }
    else await dinoSurprise(ctx, meadow, pic, 0.3, ['sneeze', 'ptero', 'volcano']);
    await sleep(300);
  }
}

/** The food flies from its card into the dinosaur's mouth; munch munch. */
async function eat(pic, food, mouthX) {
  const card = [...document.querySelectorAll('.choices .card')].find((c) => c.textContent === food.e);
  const a = card.getBoundingClientRect();
  const b = pic.getBoundingClientRect();
  const bit = h('div', { class: 'df-fly', style: { left: `${a.left + a.width / 2}px`, top: `${a.top + a.height / 2}px` } }, food.e);
  document.body.append(bit);
  await bit.animate([{ left: bit.style.left, top: bit.style.top, scale: 1 },
    { left: `${b.left + b.width * mouthX}px`, top: `${b.top + b.height * 0.4}px`, scale: 0.3 }], { duration: 600, easing: 'ease-in', fill: 'forwards' }).finished;
  bit.remove();
  funny.munch();
  pic.classList.add('yum');
  await sleep(900);
  pic.classList.remove('yum');
}
