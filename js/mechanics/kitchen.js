// Cooking: the next dish starts at once (corner button: all dishes), drag (or tap) ingredients onto the plate — each says
// its name — then ring the bell: an animal customer eats it and reacts to what
// was served (kitchen/react.js). A pink bowl holds something silly to try. In
// the 5-year-old's world the customer shows an order ticket to count (opts.orders).
import { h, pickOne, sleep, flash } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { sfx } from '../core/sfx.js';
import { word } from '../core/i18n.js';
import { draggable, hits } from '../core/drag.js';
import { speakable } from '../core/spoken.js';
import { dishes, customers, oddities } from '../data/kitchen.js';
import { makePhrase } from '../data/phrases-make.js';
import { playWay } from '../core/modes.js';
import { makePlate } from './kitchen/plate.js';
import { kitchenSfx } from './kitchen/sounds.js';
import { iconOf } from './kitchen/icon.js';
import { makeOrder, orderText, ticket } from './kitchen/order.js';
import { judge, react } from './kitchen/react.js';

useStyle('kitchen', `
.game.kitchen .stage { padding-top: 0; gap: 10px; }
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
.k-bowl { width: 96px; height: 90px; border-radius: 14px 14px 40px 40px; background: linear-gradient(#e3f2fd, #90caf9); box-shadow: var(--shadow);
  display: grid; place-items: center; }
.k-ico { font-size: 46px; line-height: 1; }
.k-swatch { display: block; width: 46px; height: 34px; border-radius: 50%; box-shadow: inset 0 -4px 0 rgba(0,0,0,.12); }
@media (max-aspect-ratio: 1/1) {
  .k-room { grid-template-columns: 1fr 1fr; grid-template-rows: auto 1fr; }
  .k-center { grid-column: 1 / 3; grid-row: 2; }
}
`);

export async function round(ctx) {
  // no menu: the next dish at once; the corner button shows them all
  const dish = playWay(ctx, dishes, { key: 'dish', pic: (d) => d.e, tile: (d) => d.e, say: (d) => word(d) });
  const order = ctx.opts.orders ? makeOrder(dish) : null;
  const plate = makePlate(dish);
  const who = speakable(h('div', { class: 'who' }, pickOne(customers)), () => makePhrase('hungry'));
  const bubble = h('div', { class: 'k-bubble' }, order ? ticket(order) : dish.e);
  const bell = h('button', { class: 'k-bell', 'aria-label': 'ding' }, '🛎️');
  const room = h('div', { class: 'k-room' },
    h('div', { class: 'k-guest' }, who, bubble), h('div', { class: 'k-center' }, plate.el), bell);
  const base = dish.ingredients.find((i) => i.base);
  const odd = pickOne(oddities.filter((o) => !o.not.includes(dish.id)));
  const ingredients = [...dish.ingredients, odd];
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

  const bowls = ingredients.map((ing) => {
    const bowl = h('div', { class: `k-bowl${ing.odd ? ' odd' : ''}`, 'data-tap': '' }, iconOf(ing));
    draggable(bowl, {
      // a tap puts one on the plate; a carry puts it where it is dropped
      onTap: () => { const r = bowl.getBoundingClientRect(); put(ing, { x: r.left + r.width / 2, y: r.top + r.height / 2 }, true); },
      onDrop: (pt) => {
        if (hits(pt, plate.el, 30)) put(ing, pt, false);
        return false; // the bowl always goes back: it never runs out
      },
    });
    return bowl;
  });

  ctx.stage.replaceChildren(room, h('div', { class: 'k-bowls' }, ...bowls));
  ctx.hintTarget = bowls[0];
  // one short instruction; the order (big world) is said after it and shown in the bubble
  ctx.ask(() => makePhrase('cook'), { picture: () => (order ? ticket(order) : dish.e) })
    .then(() => order && ctx.alive && !serving && ctx.say(`${makePhrase('myOrder')} ${orderText(order)}.`));

  await new Promise((resolve) => {
    bell.addEventListener('pointerdown', async (e) => {
      e.preventDefault();
      if (serving) return;
      if (plate.isEmpty()) { flash(bell, 'wiggle'); ctx.say(makePhrase('emptyPlate')); return; }
      serving = true;
      ctx.hintTarget = null; // nothing to show while the customer eats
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
      await react(ctx, { who, bubble }, judge(plate, order, ingredients));
      await sleep(600);
      resolve();
    });
  });
}
