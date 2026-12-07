// Sweep the floor: dust piles, crumbs and leaves lie about; rub the broom over
// each one until it vanishes (poof!). Big world: more piles, counted aloud.
import { h, shuffle, sleep, pickOne } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { word } from '../../core/i18n.js';
import { hits } from '../../core/drag.js';
import { speakable } from '../../core/spoken.js';
import { sparkle } from '../../core/celebrate.js';
import { cw } from '../../data/words-chores.js';
import { chorePhrase, countWord } from '../../data/phrases-chores.js';
import { put, carry, bit, finished } from './kit.js';
import { choreSfx } from './sounds.js';

useStyle('chores-sweep', `
.ch-dust { width: 14vmin; height: 8vmin; border-radius: 50%; background: radial-gradient(#9e9e9e 0 30%, #bdbdbd 31% 55%, transparent 70%);
  display: grid; place-items: center; font-size: 4.5vmin; transition: opacity .2s, scale .2s; }
.ch-broom { rotate: -25deg; }
`);

const SPOTS = [[30, 70], [50, 84], [70, 68], [86, 86], [42, 60], [62, 90], [80, 58], [24, 90]];

export default {
  id: 'sweep',
  icon: '🧹',
  room: 'living',
  by: 'family',
  async run({ ctx, room, big }) {
    const n = big ? ctx.lv([6, 7, 8]) : 4;
    const piles = shuffle(SPOTS).slice(0, n).map(([x, y]) => {
      const inner = h('div', { class: 'ch-dust' }, pickOne(['🍂', '', '·', '🍪']));
      const el = speakable(put(room, inner, x, y), word(cw.dust));
      return { el, inner, left: 1 };
    });
    const broom = put(room, cw.broom.e, 10, 50, { size: 16, cls: 'ch-broom' });
    const done = finished();
    let swept = 0;
    let last = null;

    carry(ctx, broom, room, {
      say: () => word(cw.broom),
      onEnd: () => { last = null; },
      onMove: async (pt) => {
        const was = last;
        last = pt;
        const p = was && piles.find((x) => x.left > 0 && hits(pt, x.el, 24));
        if (!p) return;
        p.left -= Math.hypot(pt.x - was.x, pt.y - was.y) / 450;
        p.inner.style.opacity = String(Math.max(0, p.left));
        p.inner.style.scale = String(0.5 + p.left / 2);
        if (Math.random() < 0.3) { choreSfx.sweep(); bit(room, '💨', pt, { dx: 60, dy: -20, size: 3.5, ms: 600 }); }
        if (p.left > 0) return;
        p.el.classList.add('gone');
        choreSfx.poof();
        sparkle(p.el, 6);
        swept += 1;
        ctx.hintTarget = piles.find((x) => x.left > 0)?.el || broom;
        if (big) ctx.say(countWord(swept));
        if (swept < n) return;
        broom.dataset.done = '1';
        await sleep(big ? 700 : 300);
        await ctx.say(chorePhrase('clean'));
        done.resolve();
      },
    });
    ctx.hintTarget = broom;
    ctx.ask(() => chorePhrase('sweep'));
    await done.p;
  },
};
