// 🥚 Eggs hatching: three coloured eggs in a nest. Each tap wobbles and
// cracks an egg, counted aloud (one, two, three); on three it hatches a baby
// dinosaur that says its name and squeaks a little roar. Sometimes a chick!
import { h, sleep, sample, shuffle } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { sfx } from '../../core/sfx.js';
import { word } from '../../core/i18n.js';
import { speakable } from '../../core/spoken.js';
import { sparkle, confetti } from '../../core/celebrate.js';
import { colors, numbers } from '../../data/basics.js';
import { dinosaurs } from '../../data/fun-things.js';
import { dinoPhrase, dinoWords } from '../../data/phrases-dino.js';
import { colorAdj } from '../../data/phrases-sports.js';
import { dinoPicture } from './draw.js';
import { roar } from './roar.js';
import { dinoSurprise } from './surprise.js';

useStyle('dino-eggs', `
.de-site { position: relative; flex: 1; align-self: stretch; border-radius: 28px; overflow: hidden; box-shadow: var(--shadow);
  background: linear-gradient(#b3e5fc 0 45%, #9ccc65 45%); display: flex; justify-content: space-around; align-items: center; padding: 0 4%; }
.de-slot { position: relative; width: 26%; height: 70%; display: grid; place-items: center; }
.de-egg { position: relative; width: 70%; aspect-ratio: .78; border-radius: 50% 50% 46% 46% / 60% 60% 40% 40%; border: 5px solid rgba(0,0,0,.25);
  background-image: radial-gradient(circle at 30% 30%, rgba(255,255,255,.55) 0 8%, transparent 9%), radial-gradient(circle at 65% 60%, rgba(255,255,255,.4) 0 7%, transparent 8%),
  radial-gradient(circle at 40% 75%, rgba(255,255,255,.4) 0 5%, transparent 6%); box-shadow: 0 14px 0 -4px #6d4c41; }
.de-egg.wobble { animation: de-wobble .4s; }
@keyframes de-wobble { 25% { rotate: -14deg; } 75% { rotate: 14deg; } }
.de-crack { position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity .2s; }
.de-crack.on { opacity: 1; }
.de-baby { width: 100%; display: grid; place-items: center; animation: de-pop .6s cubic-bezier(.3,1.6,.6,1); }
.de-baby .dino-pic.emo { font-size: min(16vw, 24vh); }
.de-baby.dance { animation: bounce .5s infinite alternate; }
.de-shell { position: absolute; bottom: 4%; font-size: clamp(30px, 6vmin, 54px); }
@keyframes de-pop { from { transform: scale(.2) translateY(40%); } to { transform: scale(1); } }
`);

const CRACKS = [
  '<polyline points="20,40 35,48 28,58 45,62" />',
  '<polyline points="55,30 66,42 58,50 74,58 66,70" />',
];
const crackSvg = (i) => h('span', { class: 'de-crack', html: `<svg viewBox="0 0 100 100" width="100%" height="100%" fill="none" stroke="#3e2723" stroke-width="3.5" stroke-linejoin="round">${CRACKS[i]}</svg>` });

export function eggs(ctx) {
  const cols = sample(colors.slice(0, 7), 3);
  const babies = shuffle(dinosaurs).slice(0, 3);
  const chickAt = Math.random() < 0.25 ? Math.floor(Math.random() * 3) : -1;
  const site = h('div', { class: 'de-site' });
  ctx.stage.append(site);
  ctx.ask(() => dinoPhrase('eggsAsk'));
  let hatched = 0;

  return new Promise((resolve) => {
    cols.forEach((c, i) => {
      const cracks = [crackSvg(0), crackSvg(1)];
      const egg = h('button', { class: 'de-egg', style: { backgroundColor: c.hex } }, ...cracks);
      const slot = h('div', { class: 'de-slot' }, egg);
      site.append(slot);
      if (i === 0) ctx.hintTarget = egg;
      let taps = 0;
      egg.addEventListener('pointerdown', async (e) => {
        e.preventDefault();
        if (taps >= 3) return;
        taps += 1;
        sfx.tap();
        egg.classList.remove('wobble');
        void egg.offsetWidth;
        egg.classList.add('wobble');
        if (taps < 3) { cracks[taps - 1].classList.add('on'); ctx.say(word(numbers[taps])); return; }
        await ctx.say(word(numbers[3]));
        sfx.flip();
        const chick = i === chickAt;
        const dino = babies[i];
        const baby = h('div', { class: 'de-baby' }, chick ? h('span', { class: 'dino-pic emo' }, '🐥') : dinoPicture(dino));
        speakable(baby, () => word(chick ? dinoWords.chick : dino));
        slot.replaceChildren(baby, h('span', { class: 'de-shell' }, '🥚'));
        sparkle(baby, 12);
        if (chick) await ctx.say(dinoPhrase('chick'));
        else { roar(dino.roar); await ctx.say(dinoPhrase('hatched', colorAdj(c), word(dino))); }
        hatched += 1;
        const next = [...site.querySelectorAll('.de-egg')][0];
        if (next) ctx.hintTarget = next;
        if (hatched === 3) {
          site.querySelectorAll('.de-baby').forEach((b) => b.classList.add('dance'));
          confetti(36);
          await ctx.say(dinoPhrase('babies', chickAt >= 0 ? 2 : 3));
          await dinoSurprise(ctx, site, site.querySelector('.de-baby'), 0.35, ['sneeze', 'ptero', 'volcano']);
          await sleep(400);
          resolve();
        }
      });
    });
  });
}
