// Drag each month into its season's basket (🌸 ☀️ 🍂 ⛄).
// opts: items [months per level]
import { h, shuffle, sleep, flash } from '../core/ui.js';
import { speakable } from '../core/spoken.js';
import { draggable, hits } from '../core/drag.js';
import { word, label } from '../core/i18n.js';
import { sfx } from '../core/sfx.js';
import { useStyle } from '../core/style.js';
import { months, seasons } from '../data/calendar.js';
import { calPhrase } from '../data/phrases-calendar.js';

useStyle('seasonsort', `
.ss-baskets { display: flex; justify-content: center; gap: clamp(8px, 2vw, 22px); width: 100%; }
.ss-basket { flex: 1; max-width: 250px; min-height: clamp(160px, 30vmin, 240px); border-radius: 28px;
  background: var(--c); box-shadow: var(--shadow); border: 5px solid rgba(0,0,0,.08);
  display: flex; flex-direction: column; align-items: center; padding: 8px; gap: 4px; }
.ss-icon { font-size: clamp(48px, 10vmin, 80px); line-height: 1; }
.ss-name { font-size: clamp(18px, 3vmin, 26px); font-weight: 800; }
.ss-in { display: flex; flex-wrap: wrap; justify-content: center; gap: 2px; font-size: clamp(28px, 5vmin, 40px); }
.ss-items { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; width: 100%; }
.ss-item { width: clamp(100px, 16vmin, 140px); aspect-ratio: 1; display: flex; flex-direction: column;
  align-items: center; justify-content: center; background: #fff; border-radius: 24px; box-shadow: var(--shadow); }
.ss-item .e { font-size: clamp(46px, 9vmin, 72px); line-height: 1; }
.ss-item .l { font-size: clamp(15px, 2.6vmin, 22px); font-weight: 800; }
`);

/** k months, spread round-robin over the seasons so every season tends to get one. */
function spreadMonths(k) {
  const bySeason = seasons.map((_, i) => shuffle(months.filter((m) => m.season === i)));
  const order = shuffle([0, 1, 2, 3]);
  const out = [];
  for (let r = 0; out.length < k && r < 3; r++) {
    for (const s of order) if (out.length < k && bySeason[s][r]) out.push(bySeason[s][r]);
  }
  return shuffle(out);
}

export async function round(ctx) {
  const k = ctx.lv(ctx.opts.items || [3, 4, 6]);
  const chosen = spreadMonths(k);

  const baskets = seasons.map((s, i) => {
    const b = h('div', { class: 'ss-basket' },
      h('span', { class: 'ss-icon' }, s.e), speakable(h('span', { class: 'ss-name' }, label(s)), word(s)), h('div', { class: 'ss-in' }));
    b.style.setProperty('--c', s.hex);
    b.dataset.key = String(i);
    return b;
  });
  const pieces = chosen.map((m) => h('div', { class: 'ss-item' },
    h('span', { class: 'e' }, m.e), h('span', { class: 'l' }, label(m))));
  ctx.stage.append(h('div', { class: 'ss-baskets' }, ...baskets), h('div', { class: 'ss-items' }, ...pieces));

  let left = chosen.length;
  const nextHint = () => {
    const i = pieces.findIndex((p) => p.isConnected);
    ctx.hintTarget = i >= 0 ? pieces[i] : null;
  };
  nextHint();
  ctx.ask(() => calPhrase('whichSeason'));
  ctx.how = () => {
    const m = chosen[pieces.indexOf(ctx.hintTarget)];
    return m && { move: 'drag', from: ctx.hintTarget, to: baskets.find((b) => b.dataset.key === String(m.season)) };
  };

  await new Promise((resolve) => {
    chosen.forEach((m, i) => {
      draggable(pieces[i], {
        places: baskets,
        onStart: () => ctx.say(word(m)),
        onDrop: async (pt, el) => {
          const target = baskets.find((b) => hits(pt, b, 30));
          if (!target) return false;
          if (target.dataset.key !== String(m.season)) { ctx.wrong(el); return false; }
          el.remove();
          target.querySelector('.ss-in').append(speakable(h('span', {}, m.e), word(m)));
          flash(target, 'bounce');
          sfx.drop();
          ctx.say(calPhrase('monthIsIn', word(m), word(seasons[m.season])));
          left -= 1;
          nextHint();
          if (left === 0) resolve();
          return true;
        },
      });
    });
  });
  await sleep(1600);
  await ctx.right(null);
}
