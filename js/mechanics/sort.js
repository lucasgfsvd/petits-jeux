// Drag each thing into the right basket (by colour or by kind).
// opts: mode ('color'|'category'), pool (colours, for 'color'), sets (arrays, for 'category'),
//       groups: [baskets per level], items: [things per level]
import { h, shuffle, sample, pickOne, sleep, flash } from '../core/ui.js';
import { speakable } from '../core/spoken.js';
import { draggable, hits } from '../core/drag.js';
import { word } from '../core/i18n.js';
import { phrase } from '../data/phrases.js';
import { sfx } from '../core/sfx.js';
import { useStyle } from '../core/style.js';

useStyle('sort', `
.so-baskets { display: flex; justify-content: center; gap: clamp(12px, 3vw, 32px); width: 100%; }
.so-basket { flex: 1; max-width: 300px; min-height: clamp(170px, 30vmin, 250px); border-radius: 30px;
  background: #fff; box-shadow: var(--shadow); border: 6px solid var(--c, #ffb300);
  display: flex; flex-direction: column; align-items: center; padding: 8px; gap: 4px; }
.so-label { display: flex; align-items: center; gap: 6px; font-size: clamp(44px, 9vmin, 70px); line-height: 1; }
.so-swatch { width: clamp(44px, 9vmin, 70px); aspect-ratio: 1; border-radius: 50%; background: var(--c);
  border: 3px solid rgba(0,0,0,.15); }
.so-in { display: flex; flex-wrap: wrap; justify-content: center; gap: 2px; font-size: clamp(30px, 6vmin, 46px); }
.so-items { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; width: 100%; }
.so-item { width: clamp(90px, 15vmin, 130px); aspect-ratio: 1; display: grid; place-items: center;
  background: #fff; border-radius: 24px; box-shadow: var(--shadow); font-size: clamp(54px, 10vmin, 86px); }
`);

function colorRound(ctx, g, k) {
  const cols = sample(ctx.pool(), g);
  const groups = cols.map((c) => ({ key: c.id, say: word(c), color: c.hex, icon: null }));
  const things = cols.flatMap((c, i) => sample(c.things, k).map((e) => ({ e, key: c.id, say: groups[i].say })));
  return { groups, things };
}

function categoryRound(ctx, g, k) {
  const sets = sample(ctx.opts.sets, g);
  const groups = sets.map((s, i) => ({ key: i, icon: pickOne(s).e, color: ['#ffb300', '#42a5f5', '#66bb6a'][i] }));
  const things = sets.flatMap((s, i) => {
    const icon = groups[i].icon;
    return sample(s.filter((x) => x.e !== icon), k).map((x) => ({ e: x.e, key: i, say: word(x) }));
  });
  return { groups, things };
}

export async function round(ctx) {
  const o = ctx.opts;
  const g = ctx.lv(o.groups || [2, 2, 3]);
  const total = ctx.lv(o.items || [4, 5, 6]);
  const perGroup = Math.max(1, Math.ceil(total / g));
  const { groups, things } = o.mode === 'color' ? colorRound(ctx, g, perGroup) : categoryRound(ctx, g, perGroup);
  const chosen = shuffle(things).slice(0, Math.max(total, g));

  const baskets = groups.map((gr) => {
    const label = gr.icon
      ? h('div', { class: 'so-label' }, '🧺', gr.icon)
      : h('div', { class: 'so-label' }, '🧺', h('span', { class: 'so-swatch' }));
    if (gr.say) speakable(label, gr.say);
    const b = h('div', { class: 'so-basket' }, label, h('div', { class: 'so-in' }));
    b.style.setProperty('--c', gr.color);
    b.dataset.key = gr.key;
    return b;
  });
  const pieces = chosen.map((t) => speakable(h('div', { class: 'so-item' }, t.e), t.say));
  ctx.stage.append(h('div', { class: 'so-baskets' }, ...baskets), h('div', { class: 'so-items' }, ...pieces));

  let left = chosen.length;
  const nextHint = () => {
    const i = pieces.findIndex((p) => p.isConnected && p.parentElement.classList.contains('so-items'));
    ctx.hintTarget = i >= 0 ? pieces[i] : null;
  };
  nextHint();
  ctx.ask(() => phrase('sortIt'));
  ctx.how = () => {
    const t = chosen[pieces.indexOf(ctx.hintTarget)];
    return t && { move: 'drag', from: ctx.hintTarget, to: baskets.find((b) => b.dataset.key === String(t.key)) };
  };

  await new Promise((resolve) => {
    chosen.forEach((t, i) => {
      draggable(pieces[i], {
        places: baskets,
        onDrop: async (pt, el) => {
          const target = baskets.find((b) => hits(pt, b, 30));
          if (!target) return false;
          if (target.dataset.key !== String(t.key)) { ctx.wrong(el); return false; }
          el.remove();
          target.querySelector('.so-in').append(speakable(h('span', {}, t.e), t.say));
          flash(target, 'bounce');
          sfx.drop();
          ctx.say(t.say);
          left -= 1;
          nextHint();
          if (left === 0) resolve();
          return true;
        },
      });
    });
  });
  await sleep(700);
  await ctx.right(null);
}
