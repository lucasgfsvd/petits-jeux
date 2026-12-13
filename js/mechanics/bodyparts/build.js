// The "build" way of Mon corps: the child's outline waits, its pieces (head,
// body, arms, legs) lie beside it; carry each one to its place and it is
// named. All in place: the child jumps for joy.
import { h, sleep, shuffle } from '../../core/ui.js';
import { draggable, hits } from '../../core/drag.js';
import { sfx } from '../../core/sfx.js';
import { PIECES, bpSay } from '../../data/body-parts.js';
import { figureSvg } from './figure.js';

const TRAY_SCALE = 0.8;

export async function playBuild(ctx, look, { big }) {
  const pieces = PIECES[big ? 'big' : 'small'];
  const fig = h('div', { class: 'bp-fig' });
  fig.innerHTML = figureSvg(look, { cls: 'bp-ghost' });
  const tray = h('div', { class: 'bp-tray' });
  ctx.stage.append(h('div', { class: 'bp-wrap' }, fig, tray));
  await new Promise((r) => requestAnimationFrame(r));
  if (!ctx.alive) return;
  const scale = fig.getBoundingClientRect().height / 420;

  const pct = (v, of) => `${(100 * v) / of}%`;
  const slots = pieces.map((p) => {
    const [x, y, w, hh] = p.box;
    const s = h('div', { class: 'bp-slot', style: { left: pct(x, 200), top: pct(y, 420), width: pct(w, 200), height: pct(hh, 420) } });
    fig.append(s);
    return s;
  });
  const els = pieces.map((p) => {
    const el = h('div', { class: 'bp-piece', style: { width: `${p.box[2] * scale * TRAY_SCALE}px`, height: `${p.box[3] * scale * TRAY_SCALE}px` } });
    el.innerHTML = figureSvg(look, { only: p.groups, box: p.box });
    return el;
  });
  tray.append(...shuffle(els.slice()));

  const next = () => els.find((e) => !e.classList.contains('done')) || null;
  ctx.hintTarget = next();
  ctx.how = () => ctx.hintTarget && { move: 'drag', from: ctx.hintTarget, to: slots[els.indexOf(ctx.hintTarget)] };
  const mini = h('span', { class: 'bp-mini' });
  mini.innerHTML = figureSvg(look); // what to make: the whole child
  ctx.ask(() => bpSay('build'), { picture: mini });

  let left = els.length;
  await new Promise((resolve) => {
    els.forEach((el, i) => {
      draggable(el, {
        places: slots,
        onDrop: (pt) => {
          if (!hits(pt, slots[i], 40)) {
            if (hits(pt, fig, 0)) ctx.wrong(null);
            return false;
          }
          el.style.transform = '';
          el.style.width = el.style.height = '100%';
          el.classList.add('done');
          slots[i].append(el);
          sfx.drop();
          ctx.say(bpSay('named', pieces[i]));
          left -= 1;
          ctx.hintTarget = next();
          if (left === 0) resolve();
          return true;
        },
      });
    });
  });
  ctx.how = null;
  await sleep(700);
  if (!ctx.alive) return;
  fig.classList.add('bp-alive');
  sfx.fanfare();
  await ctx.say(bpSay('built'));
}
