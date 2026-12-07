// Two trays of things: touch a tray to hear it counted (each thing lights up),
// then give the crown 👑 to the tray with more (tap a crown, or drag a crown
// onto a tray).
// opts: max [per level], digits (also show each tray's number, for the 5-year-old)
import { h, randInt, pickOne, sleep, flash } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { lang, word } from '../core/i18n.js';
import { useStyle } from '../core/style.js';
import { sparkle } from '../core/celebrate.js';
import { numbers } from '../data/basics.js';
import { counters } from '../data/counters.js';
import { seekPhrase } from '../data/phrases-seek.js';
import { makeDraggable } from '../core/grab.js';
import { hits } from '../core/drag.js';

useStyle('trays', `
.tr-wrap { display: flex; gap: 4vmin; align-items: stretch; justify-content: center; width: 100%; flex: 1; min-height: 0; }
.tr-col { flex: 1; max-width: 460px; display: flex; flex-direction: column; gap: 14px; align-items: center; }
.tr-tray { flex: 1; width: 100%; border-radius: 32px; background: #fff; box-shadow: var(--shadow), inset 0 0 0 10px #ffe0b2;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 18px; }
.tr-items { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; }
.tr-item { font-size: var(--tsz, 52px); line-height: 1; transition: transform .2s, filter .2s; }
.tr-item.lit { transform: scale(1.3); filter: drop-shadow(0 0 8px #ffd54f); }
.tr-digit { font-size: clamp(50px, 10vmin, 90px); font-weight: 800; color: #5d4037; }
.tr-crown { font-size: 64px; width: 130px; height: 96px; border-radius: 26px; background: #fff8e1; box-shadow: var(--shadow); }
.tr-tray.won { box-shadow: var(--shadow), inset 0 0 0 10px #ffd54f; }
`);

function twoDifferent(lo, hi) {
  const a = randInt(lo, hi);
  let b = randInt(lo, hi - 1);
  if (b >= a) b += 1;
  return [a, b];
}

export async function round(ctx) {
  const max = ctx.lv(ctx.opts.max || [5]);
  const [a, b] = twoDifferent(1, max);
  const e = pickOne(counters);
  let done = false;
  let counting = 0;

  const count = async (items, n) => {
    const my = ++counting;
    const list = numbers.slice(1, n + 1).map((x) => word(x));
    const text = n <= 10 ? list.join(lang() === 'ja' ? '、' : ', ') : seekPhrase('thereAre', word(numbers[n]) || n);
    ctx.say(text);
    for (let k = 0; k < items.length && my === counting; k++) {
      items[k].classList.add('lit');
      await sleep(n <= 10 ? 430 : 120);
    }
    await sleep(500);
    items.forEach((x) => x.classList.remove('lit'));
  };

  const cols = [a, b].map((n) => {
    const items = Array.from({ length: n }, () => h('span', { class: 'tr-item' }, e));
    const tray = h('button', { class: 'tr-tray', style: { '--tsz': n > 12 ? 'clamp(30px, 6vmin, 40px)' : n > 6 ? 'clamp(40px, 8vmin, 56px)' : 'clamp(56px, 12vmin, 92px)' } },
      ctx.opts.digits ? h('span', { class: 'tr-digit' }, String(n)) : null,
      h('div', { class: 'tr-items' }, ...items));
    tray.addEventListener('pointerdown', (ev) => { ev.preventDefault(); if (!done) { sfx.tap(); count(items, n); } });
    const crown = h('button', { class: 'tr-crown', 'aria-label': 'crown' }, '👑');
    return { n, tray, crown, col: h('div', { class: 'tr-col' }, tray, crown) };
  });

  ctx.stage.append(h('div', { class: 'tr-wrap' }, ...cols.map((c) => c.col)));
  const best = Math.max(a, b);
  ctx.hintTarget = cols.find((c) => c.n === best).crown;

  await new Promise((resolve) => {
    const give = async (c, crown) => {
      if (done) return false;
      if (c.n === best) {
        done = true;
        counting++;
        c.tray.classList.add('won');
        sparkle(c.tray, 12);
        await ctx.say(seekPhrase('thereAre', word(numbers[c.n]) || c.n));
        await ctx.right(crown);
        resolve();
        return true;
      }
      flash(crown, 'wiggle');
      ctx.misses += 1;
      if (ctx.misses >= 2) ctx.showHint();
      await ctx.say(seekPhrase('thereAre', word(numbers[c.n]) || c.n));
      if (!done) ctx.repeat();
      return false;
    };
    for (const c of cols) {
      makeDraggable(c.crown, {
        mode: 'float',
        onTap: () => give(c, c.crown),
        onDrop: (pt) => {
          const to = cols.find((x) => hits(pt, x.tray, 10));
          if (!to) return false;
          if (to.n === best) c.crown.style.translate = '';
          give(to, c.crown);
          return to.n === best;
        },
      });
    }
    ctx.ask(() => seekPhrase(ctx.opts.digits ? 'trayAskNumber' : 'trayAsk'));
  });
}
