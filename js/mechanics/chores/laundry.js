// Laundry. Small world: hang the washing on the line — each piece pegs onto
// the next free spot. Big world: sort the socks into the basket of their colour.
import { h, shuffle, sample, flash } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { word, tr } from '../../core/i18n.js';
import { sfx } from '../../core/sfx.js';
import { speakable } from '../../core/spoken.js';
import { sparkle } from '../../core/celebrate.js';
import { cw, washing, sockColors } from '../../data/words-chores.js';
import { chorePhrase } from '../../data/phrases-chores.js';
import { put, carry, settle, finished } from './kit.js';
import { choreSfx } from './sounds.js';

useStyle('chores-laundry', `
.ch-line { position: absolute; left: 6%; right: 6%; top: 18%; height: 6px; background: #8d6e63; border-radius: 3px; }
.ch-pole { position: absolute; top: 14%; bottom: 30%; width: 14px; background: #6d4c41; border-radius: 6px; }
.ch-peg { position: absolute; transform: translate(-50%, -30%); width: 2vmin; height: 5vmin; background: #ffb74d; border-radius: 4px; }
.ch-hang { transform: translate(-50%, 0) !important; transform-origin: 50% 0; animation: ch-sway 2.4s ease-in-out infinite alternate; }
@keyframes ch-sway { from { rotate: -4deg; } to { rotate: 4deg; } }
.ch-sbasket { width: 22vmin; height: 15vmin; border-radius: 8px 8px 40% 40%; border: 1.2vmin solid var(--c);
  background: repeating-linear-gradient(45deg, #fff8e1 0 8px, #ffe0b2 8px 16px); box-shadow: var(--shadow);
  display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-start; }
.ch-sbasket svg { width: 6vmin; }
.ch-sock svg { width: 11vmin; height: auto; }
`);

const sockSvg = (hex) => `<svg viewBox="0 0 60 80"><path d="M16 4h24v36l14 14c9 9 3 24-10 22H22C10 76 6 64 12 56L16 48Z" fill="${hex}" stroke="rgba(0,0,0,.2)" stroke-width="2"/><rect x="16" y="4" width="24" height="10" fill="#fff" opacity=".55"/></svg>`;

export default {
  id: 'laundry',
  icon: '🧦',
  room: 'garden',
  by: 'family',
  run: (c) => (c.big ? sortSocks(c) : hang(c)),
};

async function hang({ ctx, room }) {
  room.append(h('div', { class: 'ch-pole', style: { left: '5%' } }), h('div', { class: 'ch-pole', style: { right: '5%' } }));
  const line = speakable(h('div', { class: 'ch-line' }), word(cw.line));
  room.append(line);
  const clothes = shuffle(washing);
  const pegs = clothes.map((_, i) => put(room, h('span'), 20 + i * 20, 19, { cls: 'ch-peg' }));
  put(room, cw.basket.e, 50, 80, { size: 18 });
  const done = finished();
  let hung = 0;
  const items = clothes.map((w, i) => {
    const el = put(room, w.e, 36 + i * 9, 72 - (i % 2) * 6, { size: 11 });
    return carry(ctx, el, room, {
      say: () => word(w),
      targets: [line, ...pegs],
      pad: 60,
      drop: () => {
        const peg = pegs[hung];
        el.dataset.done = '1';
        settle(el, room, peg, 0, 2);
        el.classList.add('ch-hang');
        choreSfx.plop();
        ctx.say(word(w));
        hung += 1;
        ctx.hintTarget = items.find((x) => !x.dataset.done) || null;
        if (hung === clothes.length) setTimeout(done.resolve, 1200);
        return true;
      },
    });
  });
  ctx.hintTarget = items[0];
  ctx.ask(() => chorePhrase('laundry'));
  await done.p;
}

async function sortSocks({ ctx, room }) {
  const cols = sample(sockColors, ctx.lv([2, 3, 3]));
  const xs = cols.length === 3 ? [25, 50, 75] : [32, 68];
  const baskets = cols.map((c, i) => speakable(put(room, h('div', { class: 'ch-sbasket', style: { '--c': c.hex } }), xs[i], 78),
    () => chorePhrase('colorBasket', tr(c))));
  const socks = shuffle(cols.flatMap((c) => [c, c]));
  const done = finished();
  let left = socks.length;
  const items = socks.map((c, i) => {
    const x = 50 + (i - (socks.length - 1) / 2) * 13;
    const el = put(room, h('div', { class: 'ch-sock', html: sockSvg(c.hex) }), x, 28 + (i % 2) * 14);
    el.style.rotate = `${(i % 3 - 1) * 15}deg`;
    return carry(ctx, el, room, {
      say: () => chorePhrase('sockIs', tr(c)),
      targets: baskets,
      drop: (b) => {
        const right = baskets[cols.indexOf(c)];
        if (b !== right) {
          sfx.bad();
          flash(right, 'hint', 1600);
          ctx.say(chorePhrase('sockIs', tr(c)));
          return false;
        }
        el.dataset.done = '1';
        el.classList.add('gone');
        right.firstChild.insertAdjacentHTML('beforeend', sockSvg(c.hex));
        choreSfx.plop();
        sparkle(right, 6);
        ctx.say(tr(c));
        left -= 1;
        ctx.hintTarget = items.find((x) => !x.dataset.done) || null;
        if (!left) setTimeout(done.resolve, 900);
        return true;
      },
    });
  });
  ctx.hintTarget = items[0];
  ctx.ask(() => chorePhrase('socks'));
  await done.p;
}
