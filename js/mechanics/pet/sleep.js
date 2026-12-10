// Bedtime: carry the blanket onto the pet (big world: the teddy first), then
// touch the lamp: the room goes dark, stars come out, the pet sleeps (zzz).
import { h, sleep, flash } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { word } from '../../core/i18n.js';
import { sfx } from '../../core/sfx.js';
import { speakable } from '../../core/spoken.js';
import { draggable, hits } from '../../core/drag.js';
import { petThings, petPhrase } from '../../data/phrases-pet.js';
import { choreSfx } from '../chores/sounds.js';
import { place } from './body.js';

useStyle('pet-sleep', `
.pet-blanket { width: clamp(150px, 26vmin, 210px); height: clamp(96px, 15vmin, 130px); border-radius: 24px 24px 40px 40px;
  background: repeating-linear-gradient(45deg, #7986cb 0 18px, #9fa8da 18px 36px); box-shadow: var(--shadow); }
.pet-blanket.done, .pet-teddy.done { visibility: hidden; }
.pet-cover { position: absolute; left: 6%; right: 6%; top: 58%; height: 40%; border-radius: 30px 30px 46% 46%; pointer-events: none;
  background: repeating-linear-gradient(45deg, #7986cb 0 18px, #9fa8da 18px 36px); box-shadow: 0 -4px 0 #c5cae9; animation: bounce .5s; }
.pet-hug { position: absolute; left: 4%; top: 46%; font-size: 9vmin; line-height: 1; pointer-events: none; rotate: -14deg; }
.pet-teddy { width: clamp(110px, 18vmin, 150px); aspect-ratio: 1; display: grid; place-items: center; font-size: clamp(64px, 11vmin, 96px); line-height: 1; }
.pet-lamp { width: clamp(100px, 16vmin, 130px); aspect-ratio: 1; border-radius: 50%; display: grid; place-items: center; background: #fff8e1;
  box-shadow: 0 0 30px 12px rgba(255, 236, 130, .8); font-size: clamp(56px, 10vmin, 84px); line-height: 1; }
.pet-lamp.off { background: #455a64; box-shadow: none; filter: grayscale(1); }
.pet-room.night { background: linear-gradient(#1a237e, #283593 62%, #3949ab 62%) !important; transition: background 1s; }
.pet-room.night .pet-window { background: linear-gradient(#0d1b4a, #1a237e); }
.pet-star { position: absolute; font-size: 5vmin; pointer-events: none; animation: pet-twinkle 1.2s ease-in-out infinite alternate; }
@keyframes pet-twinkle { from { opacity: .3; } to { opacity: 1; } }
`);

const LULLABY = [523, 440, 392, 440, 523, 392];

export async function bedtime({ ctx, room, pet, kind, big }) {
  const blanket = speakable(place(room, h('div', { class: 'pet-blanket' }), 20, 84), word(petThings.blanket));
  const teddy = big && speakable(place(room, h('div', { class: 'pet-teddy' }, petThings.teddy.e), 80, 84), word(petThings.teddy));
  const lamp = place(room, h('div', { class: 'pet-lamp', 'data-tap': '' }, petThings.lamp.e), 84, 18);
  const steps = [...(teddy ? [{ el: teddy, key: 'teddy', pic: petThings.teddy.e }] : []), { el: blanket, key: 'bed', pic: '🛏️' }];
  let at = 0;
  let dark = false;

  const askStep = () => {
    const s = steps[at];
    ctx.hintTarget = s ? s.el : lamp;
    pet.think(s ? s.pic : petThings.lamp.e);
    ctx.ask(() => (s ? petPhrase(s.key, kind) : petPhrase('lamp')), { picture: s ? s.pic : petThings.lamp.e });
  };
  ctx.how = () => (steps[at] ? { move: 'drag', from: steps[at].el, to: pet.el } : null);

  const done = new Promise((resolve) => {
    steps.forEach((s, i) => {
      draggable(s.el, {
        places: [pet.el],
        onDrop: async (pt, el) => {
          if (!hits(pt, pet.el, 30)) return false;
          if (i !== at) { flash(steps[at].el, 'hint', 1600); ctx.repeat(); return false; }
          el.classList.add('done');
          choreSfx.plop();
          pet.el.append(s.key === 'teddy' ? h('span', { class: 'pet-hug' }, petThings.teddy.e) : h('div', { class: 'pet-cover' }));
          at += 1;
          askStep();
          return true;
        },
      });
    });
    lamp.addEventListener('pointerdown', async () => {
      if (dark) return;
      if (steps[at]) { flash(lamp, 'wiggle'); sfx.tap(); ctx.repeat(); return; }
      dark = true;
      sfx.tap();
      lamp.classList.add('off');
      room.classList.add('night');
      for (let i = 0; i < 7; i++) {
        room.append(h('span', { class: 'pet-star', style: { left: `${24 + i * 8}%`, top: `${6 + (i % 3) * 8}%`, animationDelay: `${i * 0.2}s` } }, i === 3 ? '🌙' : '⭐'));
      }
      pet.think(null);
      pet.sleep();
      LULLABY.forEach((f, k) => setTimeout(() => ctx.alive && sfx.note(f, 0.6), k * 380));
      await sleep(1400);
      resolve();
    });
  });
  askStep();
  await done;
  await ctx.say(petPhrase('night'));
  await sleep(600);
}
