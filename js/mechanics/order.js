// Tap in order. mode 'numbers': bubbles 1…max scattered; mode 'sizes': the same
// picture at several sizes, smallest to biggest. opts.max: [per level]
import { h, shuffle, pickOne, randInt } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { useStyle } from '../core/style.js';
import { word } from '../core/i18n.js';
import { numbers } from '../data/basics.js';
import { phrase } from '../data/phrases.js';
import { backdrop } from './backdrop/backdrop.js';

useStyle('order', `
.ord-field { position: relative; flex: 1; align-self: stretch; }
.ord-bubble {
  position: absolute; border-radius: 50%; display: grid; place-items: center;
  font-weight: 800; color: #fff; text-shadow: 0 3px 0 rgba(0,0,0,.25);
  background: radial-gradient(circle at 32% 28%, rgba(255,255,255,.6), transparent 30%), var(--c);
  box-shadow: var(--shadow); transition: transform .2s, opacity .3s;
}
.ord-bubble.done, .ord-size.done { opacity: .35; transform: scale(.85); }
/* sizes: the pictures stand on a wooden shelf */
.ord-row { align-self: stretch; margin: 0 5%; padding: 0 16px; display: flex; justify-content: center; align-items: flex-end; gap: 14px;
  border-bottom: 16px solid #cfa775; border-radius: 0 0 6px 6px; box-shadow: 0 8px 0 rgba(93,64,55,.12); }
.ord-size { line-height: 1; transition: transform .2s, opacity .3s; padding: 6px; min-width: 88px; min-height: 88px; display: grid; place-items: center; }
`);

const HUES = ['#ef5350', '#42a5f5', '#ffa726', '#66bb6a', '#ab47bc', '#ec407a', '#26a69a', '#8d6e63', '#5c6bc0', '#d4e157'];
const SIZE_PICS = ['🐘', '🐻', '🍎', '🚗', '⭐', '🐟', '🌳', '🐶', '🎈', '🏠'];

/** Run a tap-in-order sequence over els (already in the right order). */
function sequence(ctx, els, onStep, onWrong) {
  return new Promise((resolve) => {
    let next = 0;
    ctx.hintTarget = els[0];
    els.forEach((el, i) => el.addEventListener('pointerdown', async (e) => {
      e.preventDefault();
      if (next >= els.length) return;
      if (el.classList.contains('done')) { onStep(i); return; }
      if (i !== next) { ctx.wrong(el); onWrong?.(i); return; }
      el.classList.add('done');
      next += 1;
      ctx.hintTarget = els[next] || null;
      const said = onStep(i);
      if (next === els.length) {
        await said;
        await ctx.right(el);
        resolve();
      }
    }));
  });
}

async function numbersRound(ctx, max) {
  const field = h('div', { class: 'ord-field' });
  ctx.stage.append(field);
  const { width: W, height: H } = field.getBoundingClientRect();
  const cols = Math.ceil(Math.sqrt((max * W) / H));
  const rows = Math.ceil(max / cols);
  const cw = W / cols;
  const ch = H / rows;
  const size = Math.min(140, Math.min(cw, ch) * 0.78);
  const cells = shuffle([...Array(cols * rows).keys()]).slice(0, max);
  const els = cells.map((cell, i) => {
    const jx = (cw - size) * 0.4;
    const jy = (ch - size) * 0.4;
    const x = (cell % cols) * cw + (cw - size) / 2 + randInt(-jx, jx);
    const y = Math.floor(cell / cols) * ch + (ch - size) / 2 + randInt(-jy, jy);
    const b = h('button', { class: 'ord-bubble', style: {
      left: `${x}px`, top: `${y}px`, width: `${size}px`, height: `${size}px`, fontSize: `${size * 0.5}px`,
    } }, String(i + 1));
    b.style.setProperty('--c', HUES[i % HUES.length]);
    field.append(b);
    return b;
  });
  ctx.ask(() => phrase('inOrder'));
  const sayN = (i) => ctx.say(word(numbers[i + 1]));
  await sequence(ctx, els, (i) => { sfx.tap(); return sayN(i); }, sayN);
}

async function sizesRound(ctx, max) {
  const row = h('div', { class: 'ord-row' });
  ctx.stage.append(row);
  const pic = pickOne(SIZE_PICS);
  const W = row.getBoundingClientRect().width;
  const biggest = Math.min(170, (W - 14 * max) / (max * 0.75 + 0.6));
  const sizes = [...Array(max).keys()].map((i) => biggest * (0.3 + (0.7 * i) / Math.max(1, max - 1)));
  const els = sizes.map((s) => h('button', { class: 'ord-size', style: { fontSize: `${s}px` } }, pic));
  shuffle(els).forEach((el) => row.append(el));
  ctx.ask(() => phrase('smallToBig'));
  await sequence(ctx, els, (i) => sfx.note(523 + i * 80, 0.25));
}

export function round(ctx) {
  const max = ctx.lv(ctx.opts.max || [3, 4, 5]);
  const sizes = ctx.opts.mode === 'sizes';
  backdrop(ctx, sizes ? 'room' : 'stairs');
  return sizes ? sizesRound(ctx, max) : numbersRound(ctx, max);
}
