// Blocks: carry big blocks (a square, a long brick, a roof) from the tray onto
// the floor and build a tower up to the star. Blocks fall onto what is under
// them; a tower hanging too far over its edge topples with a crash and a
// giggle (no fail state — it is funny). A round = the tower reaches the star.
// opts: goal: [rows per level]
import { h, sleep } from '../core/ui.js';
import { draggable } from '../core/drag.js';
import { sfx } from '../core/sfx.js';
import { word } from '../core/i18n.js';
import { numbers } from '../data/basics.js';
import { blocksPhrase } from '../data/phrases-blocks.js';
import { SHAPES, blockEl, repaint, towerPicture } from './blocks/look.js';
import { restRow, onRoof, under, height, toppling } from './blocks/physics.js';
import { tumble } from './blocks/topple.js';

const FLOOR = 34;
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

export function round(ctx) {
  const goal = ctx.lv(ctx.opts.goal || [3, 3, 4]);
  const sr = ctx.stage.getBoundingClientRect();
  const u = Math.round(clamp((sr.height - 18 - FLOOR - 40) / (goal + 0.3), 88, 120));
  const tray = h('div', { class: 'bk-tray', style: { width: `${2 * u + 24}px` } });
  const yard = h('div', { class: 'bk-yard' });
  ctx.stage.append(h('div', { class: 'bk-room' }, tray, yard));
  const yr = yard.getBoundingClientRect();
  const n = clamp(Math.floor((yr.width - 20) / u), 2, 7);
  const left = (yr.width - n * u) / 2;
  const floorTop = yr.height - FLOOR;
  const star = h('div', { class: 'bk-star' }, '⭐');
  yard.append(
    h('div', { class: 'bk-floor', style: { height: `${FLOOR}px` } }),
    h('div', { class: 'bk-mark', style: { left: `${left - 12}px`, width: `${n * u + 24}px`, top: `${floorTop - goal * u}px` } }, star),
  );

  const blocks = []; // { c, w, row, roof, el } (blocks/physics.js)
  const pos = (b) => ({ x: left + b.c * u, y: floorTop - (b.row + 1) * u });
  const pieces = {};
  const handles = {};
  let queue = Promise.resolve();
  let best = 0;
  let done = false;
  let resolve;

  // the showing hand: a square into the middle column, just over its top
  const mid = Math.floor((n - 1) / 2);
  ctx.how = () => {
    const y = yard.getBoundingClientRect();
    const top = floorTop - (restRow(blocks, mid, 1) + 0.5) * u - u * 0.5;
    return { move: 'drag', from: pieces.square, to: { x: y.left + left + (mid + 0.5) * u, y: y.top + Math.max(u / 2, top) } };
  };

  async function win() {
    done = true;
    Object.values(pieces).forEach((p) => p.classList.add('done'));
    blocks.forEach((b) => b.el.animate([{ translate: '0 0' }, { translate: '0 -26px' }, { translate: '0 0' }],
      { duration: 380, delay: b.row * 70, iterations: 2, easing: 'ease-out' }));
    star.animate([{ scale: 1 }, { scale: 1.8 }, { scale: 1 }], { duration: 700, iterations: 2 });
    await ctx.say(blocksPhrase('tall'));
    await ctx.right(star);
    resolve();
  }

  // a block has landed: it may slide off a roof, the tower may topple
  async function settle(b) {
    if (!ctx.alive || done || !blocks.includes(b)) return;
    sfx.drop();
    const at = b.el.style.transform;
    b.el.style.transformOrigin = '50% 100%';
    b.el.animate([{ transform: at }, { transform: `${at} scale(1.08, .88)` }, { transform: at }], { duration: 220 });
    if (onRoof(blocks, b)) {
      const r = under(blocks, b).find((s) => s.roof);
      blocks.splice(blocks.indexOf(b), 1);
      ctx.say(blocksPhrase('slide'));
      await tumble([{ el: b.el, drop: b.row * u }], b.c + b.w / 2 >= r.c + r.w / 2 ? 1 : -1, u);
    }
    for (let t = toppling(blocks); t.fall.length; t = toppling(blocks)) {
      for (const x of t.fall) blocks.splice(blocks.indexOf(x), 1);
      ctx.say(blocksPhrase('crash'));
      await tumble(t.fall.sort((a, c) => a.row - c.row).map((x) => ({ el: x.el, drop: x.row * u })), t.dir, u);
    }
    const ht = height(blocks);
    if (ht > best && ht < goal) ctx.say(word(numbers[ht]));
    best = ht;
    if (ht >= goal) await win();
  }

  // a tray piece let go: it lands in the column under it and falls
  function drop(s, el) {
    if (done) return false;
    const r = el.getBoundingClientRect();
    const y = yard.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    if (cx < y.left || cx > y.right || cy < y.top - 40 || cy > y.bottom + 40) return false;
    const { w, roof } = SHAPES[s];
    const c = clamp(Math.round((cx - y.left - left) / u - w / 2), 0, n - w);
    const b = { c, w, roof, row: restRow(blocks, c, w), el: blockEl(s, u, 'bk-block', el.dataset.color) };
    const p = pos(b);
    if (p.y < -u * 0.25) return false; // no room up there
    blocks.push(b);
    b.el.style.transform = `translate(${p.x}px, ${p.y}px)`;
    yard.append(b.el);
    const from = { x: r.left - y.left, y: r.top - y.top };
    const fall = b.el.animate([{ transform: `translate(${from.x}px, ${from.y}px)` }, { transform: b.el.style.transform }],
      { duration: 140 + 22 * Math.sqrt(Math.max(0, p.y - from.y)), easing: 'cubic-bezier(.55,0,1,.45)' });
    handles[s].reset();
    repaint(el);
    queue = queue.then(() => fall.finished.catch(() => {})).then(() => settle(b));
    return true;
  }

  for (const s of Object.keys(SHAPES)) {
    const el = (pieces[s] = blockEl(s, u, 'bk-piece'));
    tray.append(el);
    handles[s] = draggable(el, { places: () => [yard], onStart: () => ctx.say(blocksPhrase(s)), onDrop: () => drop(s, el) });
  }
  ctx.hintTarget = pieces.square;
  ctx.ask(() => blocksPhrase('build'), { picture: towerPicture(goal) });
  return new Promise((r) => { resolve = r; }).then(() => sleep(300));
}
