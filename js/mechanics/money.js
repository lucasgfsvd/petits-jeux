// The shop: an item costs N euros; tap 1 € and 2 € coins to pay exactly.
// opts: pool (things to buy), max: [highest price per level]
import { h, randInt, sleep, freshTarget, flash } from '../core/ui.js';
import { speakable } from '../core/spoken.js';
import { phrase } from '../data/phrases.js';
import { word } from '../core/i18n.js';
import { sfx } from '../core/sfx.js';
import { useStyle } from '../core/style.js';

useStyle('money', `
.mo-shop { display: flex; align-items: center; gap: 18px; }
.mo-item { font-size: clamp(90px, 20vmin, 160px); line-height: 1; }
.mo-tag { background: #fff; border-radius: 20px; padding: 10px 22px; box-shadow: var(--shadow);
  font-size: clamp(48px, 10vmin, 80px); font-weight: 800; border: 5px solid #ffb300; }
.mo-tray { min-height: clamp(110px, 18vmin, 140px); width: min(66vw, 560px); border-radius: 30px;
  background: #d7ccc8; box-shadow: inset 0 6px 0 rgba(0,0,0,.12); display: flex; flex-wrap: wrap;
  justify-content: center; align-items: center; gap: 8px; padding: 10px; }
.mo-tray .mo-coin { flex: none; }
.mo-total { font-size: clamp(36px, 7vmin, 56px); font-weight: 800; min-width: 3ch; text-align: center; }
.mo-purse { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 12px; max-width: 760px; }
.mo-coin { width: clamp(84px, 13vmin, 104px); aspect-ratio: 1; border-radius: 50%; display: grid; place-items: center;
  font-size: clamp(30px, 6vmin, 44px); font-weight: 900; color: #4e342e; box-shadow: 0 5px 0 rgba(0,0,0,.2); }
.mo-coin.c1 { background: radial-gradient(circle, #ffe082 52%, #cfd8dc 54%); border: 4px solid #b0bec5; }
.mo-coin.c2 { width: clamp(96px, 15vmin, 118px); background: radial-gradient(circle, #eceff1 52%, #ffca28 54%); border: 4px solid #ffb300; }
`);

const coinEl = (v) => h('button', { class: `mo-coin c${v}` }, `${v}€`);

export async function round(ctx) {
  const item = freshTarget(ctx, ctx.pool());
  const price = randInt(1, ctx.lv(ctx.opts.max || [5, 8, 10]));
  const tray = h('div', { class: 'mo-tray' });
  const total = h('div', { class: 'mo-total' }, '0 €');
  const purse = h('div', { class: 'mo-purse' });
  speakable(total, () => phrase('euros', sum));
  ctx.stage.append(
    h('div', { class: 'mo-shop' }, speakable(h('span', { class: 'mo-item' }, item.e), word(item)), speakable(h('span', { class: 'mo-tag' }, `${price} €`), phrase('euros', price))),
    h('div', { class: 'mo-shop' }, tray, total),
    purse,
  );

  let sum = 0;
  let solved = null;
  const done = new Promise((r) => { solved = r; });
  const show = () => {
    total.textContent = `${sum} €`;
    // the glow shows a coin still in the purse that fits what is left to pay
    ctx.hintTarget = [...purse.children].find((c) => Number(c.dataset.v) <= price - sum) || null;
  };

  const returnAll = () => {
    [...tray.children].forEach((c) => { purse.append(c); flash(c, 'bounce'); });
    sum = 0;
    show();
  };

  const tapCoin = (coin, v) => async (e) => {
    e.preventDefault();
    if (sum === price) return;
    if (coin.parentElement === tray) { // take it back
      purse.append(coin);
      sum -= v;
      sfx.flip();
      show();
      ctx.say(phrase('euros', sum));
      return;
    }
    tray.append(coin);
    sum += v;
    sfx.drop();
    show();
    if (sum === price) { solved(); return; }
    if (sum > price) {
      ctx.wrong(tray);
      await sleep(500);
      returnAll();
      ctx.repeat();
      return;
    }
    ctx.say(phrase('euros', sum));
  };

  const coins = [1, 1, 1, 1, 1, 2, 2, 2, 2, 2].map((v) => {
    const c = coinEl(v);
    c.dataset.v = v;
    c.addEventListener('pointerdown', tapCoin(c, v));
    return c;
  });
  purse.append(...coins);
  show();
  ctx.ask(() => phrase('costs', price));

  await done;
  await ctx.say(phrase('euros', price));
  await ctx.right(tray);
}
