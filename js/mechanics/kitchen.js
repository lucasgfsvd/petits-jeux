// Cooking: pick a dish, drag (or tap) ingredients onto the plate — each says
// its name — then ring the bell: an animal customer eats it. In the
// 5-year-old's world the customer shows an order ticket to count (opts.orders).
import { h, pickOne, sleep, flash } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { sfx } from '../core/sfx.js';
import { word, label } from '../core/i18n.js';
import { draggable, hits } from '../core/drag.js';
import { speakable } from '../core/spoken.js';
import { confetti, sparkle } from '../core/celebrate.js';
import { dishes, customers } from '../data/kitchen.js';
import { makePhrase } from '../data/phrases-make.js';
import { makePlate } from './kitchen/plate.js';
import { kitchenSfx } from './kitchen/sounds.js';
import { iconOf } from './kitchen/icon.js';
import { makeOrder, orderMatches, orderText, ticket } from './kitchen/order.js';

useStyle('kitchen', `
.game.kitchen .stage { padding-top: 0; gap: 10px; }
.k-dishes { display: flex; flex-wrap: wrap; justify-content: center; gap: 18px; }
.k-dish { width: clamp(130px, 22vmin, 190px); aspect-ratio: 1; border-radius: 30px; background: #fff; box-shadow: var(--shadow);
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; }
.k-dish .big { font-size: clamp(64px, 12vmin, 104px); line-height: 1; }
.k-dish .nm { font-size: 20px; font-weight: 800; }
.k-room { flex: 1; align-self: stretch; display: grid; grid-template-columns: minmax(150px, 22%) 1fr 130px; align-items: center; gap: 8px;
  border-radius: 28px; background: linear-gradient(#fff3e0 0 62%, #bcaaa4 62% 64%, #d7ccc8 64%); box-shadow: var(--shadow); padding: 10px; min-height: 0; }
.k-guest { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.k-guest .who { font-size: clamp(80px, 15vmin, 130px); line-height: 1; }
.k-guest .who.chomp { animation: k-chomp .3s 3; }
@keyframes k-chomp { 50% { transform: scale(1.15) rotate(-6deg); } }
.k-bubble { background: #fff; border-radius: 20px; padding: 8px 12px; box-shadow: var(--shadow); font-size: 46px; line-height: 1; }
.k-ticket { display: flex; flex-direction: column; gap: 6px; font-size: 26px; }
.k-line { display: flex; align-items: center; gap: 8px; font-size: 30px; font-weight: 800; }
.k-line .k-ico { font-size: 40px; }
.k-center { display: flex; justify-content: center; align-items: flex-end; height: 100%; }
.k-bell { font-size: 70px; width: 120px; height: 120px; border-radius: 50%; background: #fff; box-shadow: var(--shadow); justify-self: center; }
.k-bell.ready { animation: hint 1.2s ease-in-out infinite; }
.k-bowls { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
.k-bowl { width: 86px; height: 78px; border-radius: 14px 14px 40px 40px; background: linear-gradient(#e3f2fd, #90caf9); box-shadow: var(--shadow);
  display: grid; place-items: center; }
.k-ico { font-size: 46px; line-height: 1; }
.k-swatch { display: block; width: 46px; height: 34px; border-radius: 50%; box-shadow: inset 0 -4px 0 rgba(0,0,0,.12); }
@media (max-aspect-ratio: 1/1) {
  .k-room { grid-template-columns: 1fr 1fr; grid-template-rows: auto 1fr; }
  .k-center { grid-column: 1 / 3; grid-row: 2; }
}
`);

function pickDish(ctx) {
  return new Promise((resolve) => {
    const btns = dishes.map((d) => {
      const b = h('button', { class: 'k-dish' }, h('span', { class: 'big' }, d.e), h('span', { class: 'nm' }, label(d)));
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); sfx.tap(); ctx.say(word(d)); resolve(d); });
      return b;
    });
    ctx.stage.replaceChildren(h('div', { class: 'k-dishes' }, ...btns));
    ctx.hintTarget = btns[0];
    ctx.ask(() => makePhrase('pickDish'));
  });
}

export async function round(ctx) {
  const dish = await pickDish(ctx);
  if (!ctx.alive) return;
  await sleep(500);
  const order = ctx.opts.orders ? makeOrder(dish) : null;
  const plate = makePlate(dish);
  const who = speakable(h('div', { class: 'who' }, pickOne(customers)), () => makePhrase('hungry'));
  const bubble = h('div', { class: 'k-bubble' }, order ? ticket(order) : dish.e);
  const bell = h('button', { class: 'k-bell', 'aria-label': 'ding' }, '🛎️');
  const room = h('div', { class: 'k-room' },
    h('div', { class: 'k-guest' }, who, bubble), h('div', { class: 'k-center' }, plate.el), bell);
  const base = dish.ingredients.find((i) => i.base);
  let serving = false;

  const put = (ing, point, tapped) => {
    if (serving) return;
    if (plate.needsBase(ing)) plate.add(base, point, true);
    if (!plate.add(ing, point, tapped)) { sfx.bad(); return; }
    kitchenSfx.plop();
    ctx.say(word(ing));
    bell.classList.add('ready');
    ctx.hintTarget = bell;
  };

  const bowls = dish.ingredients.map((ing) => {
    const bowl = h('div', { class: 'k-bowl', 'data-tap': '' }, iconOf(ing));
    let down = null;
    bowl.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; });
    draggable(bowl, {
      onDrop: (pt) => {
        const tapped = down && Math.hypot(pt.x - down.x, pt.y - down.y) < 12;
        if (tapped || hits(pt, plate.el, 30)) put(ing, pt, tapped);
        return false; // the bowl always goes back: it never runs out
      },
    });
    return bowl;
  });

  ctx.stage.replaceChildren(room, h('div', { class: 'k-bowls' }, ...bowls));
  ctx.hintTarget = bowls[0];
  ctx.ask(() => (order ? `${makePhrase('cook')} ${makePhrase('myOrder')} ${orderText(order)}.` : makePhrase('cook')));

  await new Promise((resolve) => {
    bell.addEventListener('pointerdown', async (e) => {
      e.preventDefault();
      if (serving) return;
      if (plate.isEmpty()) { flash(bell, 'wiggle'); ctx.say(makePhrase('emptyPlate')); return; }
      serving = true;
      bell.classList.remove('ready');
      kitchenSfx.bell();
      const a = plate.el.getBoundingClientRect();
      const b = who.getBoundingClientRect();
      plate.el.animate([{ transform: 'none' }, { transform: `translate(${b.left - a.left - a.width / 3}px, ${b.top - a.top}px) scale(.55)` }],
        { duration: 900, easing: 'ease-in-out', fill: 'forwards' });
      await sleep(1000);
      for (let i = 0; i < 3; i++) {
        kitchenSfx.munch();
        flash(who, 'chomp', 900);
        plate.content.style.opacity = String(1 - (i + 1) * 0.3);
        await sleep(600);
      }
      const great = order && orderMatches(order, plate.counts);
      if (great) { sfx.fanfare(); confetti(40); } else { sfx.good(); sparkle(who, 12); }
      await ctx.say(makePhrase(great ? 'orderDone' : 'yum'));
      await sleep(600);
      resolve();
    });
  });
}
