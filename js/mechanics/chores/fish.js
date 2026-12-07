// Feed the fish: touch the food box (or carry it over the tank and let go):
// it shakes, flakes fall, a fish swims up and gobbles them. Each pinch is
// counted aloud; the big world asks for a given number of pinches.
import { h, pickOne, randInt, sleep } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { word } from '../../core/i18n.js';
import { hits } from '../../core/drag.js';
import { speakable } from '../../core/spoken.js';
import { cw } from '../../data/words-chores.js';
import { chorePhrase, countWord } from '../../data/phrases-chores.js';
import { put, carry, bit, centre, finished } from './kit.js';
import { choreSfx } from './sounds.js';

useStyle('chores-fish', `
.ch-tank { position: absolute; left: 22%; top: 12%; width: 60%; height: 66%; border-radius: 18px; border: 8px solid #90a4ae;
  background: linear-gradient(#b3e5fc 0 8%, #4fc3f7 8% 85%, #ffe082 85%); overflow: hidden; box-shadow: var(--shadow); }
.ch-tank .weed { position: absolute; bottom: 6%; font-size: 9vmin; line-height: 1; }
.ch-swimmer { position: absolute; font-size: 9vmin; line-height: 1; transition: left 2.2s ease-in-out, top 2.2s ease-in-out;
  transform: translate(-50%, -50%); }
.ch-swimmer.right { scale: -1 1; }
.ch-swimmer.fast { transition-duration: .8s; }
.ch-flakes { width: 13vmin; height: 15vmin; border-radius: 12px 12px 8px 8px; background: linear-gradient(#ff7043 0 22%, #ffca28 22%);
  box-shadow: var(--shadow); display: grid; place-items: center; font-size: 7vmin; }
.ch-flakes.shake { animation: ch-shake .15s 4; }
@keyframes ch-shake { 50% { rotate: 150deg; } }
.ch-count { font-size: 9vmin; font-weight: 900; color: #fff; text-shadow: 0 3px 0 rgba(0,0,0,.25); }
`);

export default {
  id: 'fish',
  icon: '🐠',
  room: 'living',
  by: 'fish',
  async run({ ctx, room, big }) {
    const need = big ? ctx.lv([3, 4, 5]) : 3;
    // the fish speak for themselves, so the tank itself does not (no nested data-say)
    const tank = h('div', { class: 'ch-tank' }, h('span', { class: 'weed', style: { left: '8%' } }, '🌿'),
      h('span', { class: 'weed', style: { right: '10%' } }, '🪸'));
    room.append(tank);
    const fishes = ['🐠', '🐟', '🐡'].map((e) => {
      const f = speakable(h('span', { class: 'ch-swimmer' }, e), word(cw.fish));
      tank.append(f);
      return f;
    });
    const swim = (f, x, y) => {
      const was = parseFloat(f.style.left) || 50;
      f.classList.toggle('right', x > was); // emoji fish face left
      f.style.left = `${x}%`;
      f.style.top = `${y}%`;
    };
    fishes.forEach((f) => swim(f, randInt(15, 85), randInt(35, 75)));
    const roam = setInterval(() => {
      if (!ctx.alive) { clearInterval(roam); return; }
      fishes.forEach((f) => { if (!f.classList.contains('fast')) swim(f, randInt(12, 88), randInt(30, 78)); });
    }, 2600);

    const box = put(room, h('div', { class: 'ch-flakes' }, '🐟'), 9, 70);
    const count = put(room, h('span', { class: 'ch-count' }, ''), 52, 6);
    const done = finished();
    let given = 0;
    let busy = false;

    const pinch = async () => {
      if (busy || given >= need) return;
      busy = true;
      const t = tank.getBoundingClientRect();
      const r = room.getBoundingClientRect();
      const fx = randInt(20, 80);
      box.style.translate = '';
      box.style.left = `${((t.left - r.left + (t.width * fx) / 100) / r.width) * 100}%`;
      box.style.top = '8%';
      await sleep(350);
      box.firstChild.classList.add('shake');
      choreSfx.shake();
      for (let i = 0; i < 6; i++) bit(room, pickOne(['🟠', '🟡']), { x: t.left + (t.width * fx) / 100 + randInt(-30, 30), y: t.top + 20 }, { dy: t.height * 0.4, size: 1.6, ms: 1400 });
      given += 1;
      count.firstChild.textContent = String(given);
      ctx.say(countWord(given));
      const f = pickOne(fishes);
      f.classList.add('fast');
      swim(f, fx, 45);
      await sleep(900);
      choreSfx.munch();
      bit(room, '🫧', centre(f), { dy: -80, size: 3, ms: 900 });
      await sleep(400);
      f.classList.remove('fast');
      box.firstChild.classList.remove('shake');
      box.style.left = '9%';
      box.style.top = '70%';
      busy = false;
      if (given === need) { clearInterval(roam); box.dataset.done = '1'; await sleep(500); done.resolve(); }
    };

    carry(ctx, box, room, {
      say: () => { pinch(); }, // a tap feeds (and the pinch is counted aloud)
      onEnd: (pt) => { if (hits(pt, tank, 10)) setTimeout(pinch, 0); },
    });
    ctx.hintTarget = box;
    ctx.ask(() => (big ? chorePhrase('pinches', need) : chorePhrase('fish')));
    await done.p;
  },
};
