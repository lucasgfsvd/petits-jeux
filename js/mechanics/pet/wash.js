// Washing: mud spots on the pet; rub them away with the sponge (bubbles!).
// Big world: then a touch on the shower rinses the foam off.
import { h, sleep, flash } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { word } from '../../core/i18n.js';
import { speakable } from '../../core/spoken.js';
import { makeDraggable } from '../../core/grab.js';
import { hits } from '../../core/drag.js';
import { petThings, petPhrase } from '../../data/phrases-pet.js';
import { choreSfx } from '../chores/sounds.js';
import { place, puff } from './body.js';

useStyle('pet-wash', `
.pet-spot { position: absolute; width: 19%; aspect-ratio: 1.2; translate: -50% -50%; border-radius: 46% 54% 40% 60% / 55% 45% 55% 45%;
  background: radial-gradient(#6d4c41, #8d6e63 70%, transparent 72%); transition: opacity .35s, scale .35s; pointer-events: none; }
.pet-spot.clean { opacity: 0; scale: .3; }
.pet-foam { position: absolute; translate: -50% -50%; font-size: 7vmin; pointer-events: none; transition: opacity .6s; }
.pet-tool { width: clamp(110px, 18vmin, 150px); aspect-ratio: 1; border-radius: 28px; display: grid; place-items: center;
  background: #fff; box-shadow: var(--shadow); font-size: clamp(64px, 11vmin, 96px); line-height: 1; }
.pet-tool.dim { opacity: .45; }
`);

const SPOT_AT = [[38, 40], [62, 44], [46, 66], [30, 58], [66, 64], [52, 28]];

export async function wash({ ctx, room, pet, kind, big }) {
  const n = ctx.lv(big ? [3, 4, 5] : [2, 3, 3]);
  const spots = SPOT_AT.slice(0, n).map(([x, y]) => {
    const s = h('div', { class: 'pet-spot', style: { left: `${x}%`, top: `${y}%`, rotate: `${Math.random() * 90}deg` } });
    pet.el.append(s);
    return s;
  });
  const sponge = speakable(place(room, h('div', { class: 'pet-tool' }, petThings.sponge.e), 80, 84), word(petThings.sponge));
  const shower = big && place(room, h('div', { class: 'pet-tool dim' }, petThings.shower.e), 16, 50);
  const dirty = () => spots.filter((s) => !s.classList.contains('clean'));
  let scrubbed = false;
  let rinsed = false;
  let lastSound = 0;
  pet.think(petThings.sponge.e);

  const done = new Promise((resolve) => {
    const finish = async () => {
      sponge.classList.add('dim');
      if (!big) { await sleep(300); resolve(); return; }
      shower.classList.remove('dim');
      ctx.hintTarget = shower;
      pet.think(petThings.shower.e);
      ctx.ask(() => petPhrase('rinse'), { picture: petThings.shower.e });
    };
    const rub = (pt) => {
      if (scrubbed) return;
      for (const s of dirty()) {
        if (!hits(pt, s, 34)) continue;
        s.classList.add('clean');
        const foam = h('span', { class: 'pet-foam', style: { left: s.style.left, top: s.style.top } }, '🫧');
        pet.el.append(foam);
        puff(pet.el, '🫧', parseFloat(s.style.left), parseFloat(s.style.top), { dx: 20, dy: -100, size: 5 });
      }
      if (Date.now() - lastSound > 140) { choreSfx.scrub(); lastSound = Date.now(); }
      if (!dirty().length) { scrubbed = true; finish(); }
    };
    makeDraggable(sponge, {
      mode: 'float',
      enabled: () => ctx.alive && !scrubbed,
      onMove: (_, pt) => rub(pt),
      onDrop: async (pt) => { rub(pt); return false; },
      lift: true,
      places: () => (dirty().length ? [pet.el] : []),
    });
    if (shower) {
      shower.dataset.tap = '';
      shower.addEventListener('pointerdown', async () => {
        if (!scrubbed) { flash(shower, 'wiggle'); ctx.repeat(); return; }
        if (rinsed) return;
        rinsed = true;
        choreSfx.splash();
        for (let i = 0; i < 8; i++) puff(pet.el, '💧', 20 + i * 9, 5, { dy: 160, ms: 800, size: 5 });
        await sleep(500);
        pet.el.querySelectorAll('.pet-foam').forEach((f) => { f.style.opacity = '0'; });
        await sleep(500);
        resolve();
      });
    }
  });
  ctx.hintTarget = sponge;
  ctx.how = () => (dirty().length ? { move: 'drag', from: sponge, to: dirty()[0] } : null);
  ctx.ask(() => petPhrase('wash', kind), { picture: petThings.sponge.e });
  await done;
  pet.think(null);
  pet.el.querySelectorAll('.pet-foam').forEach((f) => { f.style.opacity = '0'; });
  await ctx.say(petPhrase('clean'));
}
