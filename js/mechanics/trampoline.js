// 🤸 Trampolines / トランポリン — the fox bounces on a trampoline in a park
// (garden, beach, snow, night in turn). Touch another trampoline (or
// anywhere: the nearest one) and the fox leaps over to it; a star floats
// above some trampolines and landing there takes it. Touch the fox for a
// somersault. All the stars taken = one round.
//   small world: a few trampolines, any star in any order.
//   big world (opts.numbered): the stars carry numbers, take them in order
//     (the next one glows, another one says "first star two!"); from
//     opts.swayFrom on, some trampolines sway side to side.
// opts: tramps, stars per level; numbered; swayFrom (level).
import { h, sleep, shuffle } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { makeDraggable } from '../core/grab.js';
import { sparkle } from '../core/celebrate.js';
import { tpSay } from '../data/phrases-trampoline.js';
import { jumpSfx } from './jump/sounds.js';
import { makeField, matAt, drawTramps } from './trampoline/field.js';
import { makeJumper } from './trampoline/jumper.js';

useStyle('trampoline', `
.tp-star { position: absolute; left: 0; top: 0; width: 76px; height: 76px; display: grid; place-items: center; pointer-events: none; z-index: 2;
  font-size: 62px; line-height: 1; animation: tpFloat 1.6s ease-in-out infinite alternate; }
.tp-star b { position: absolute; font-size: 30px; color: #4e342e; text-shadow: 0 0 4px #fff; }
.tp-star.later { opacity: .45; }
@keyframes tpFloat { to { margin-top: -10px; } }
.tp-pic { font-size: 44px; position: relative; } .tp-pic b { position: absolute; inset: 0; display: grid; place-items: center; font-size: 22px; color: #4e342e; }
`);

const starEl = (n) => h('div', { class: 'tp-star' }, '⭐', n ? h('b', {}, String(n)) : '');

export async function round(ctx) {
  const o = ctx.opts;
  const n = ctx.lv(o.tramps || [3]);
  const total = ctx.lv(o.stars || [3]);
  const field = makeField(ctx.stage, n);
  await new Promise((r) => requestAnimationFrame(r));
  if (!ctx.alive) return;
  const size = { w: field.el.clientWidth, h: field.el.clientHeight };
  const ro = new ResizeObserver(() => { size.w = field.el.clientWidth; size.h = field.el.clientHeight; });
  ro.observe(field.el);
  if (o.numbered && ctx.level >= (o.swayFrom ?? 99)) shuffle(field.tramps).slice(0, 2).forEach((t) => { t.sway = 0.05; });

  let now = performance.now();
  const at = (t) => matAt(t, size, now);
  const foxSize = Math.max(96, Math.min(150, size.h * 0.2));
  const start = field.tramps[0];

  // the stars: one on each of up to n-1 other trampolines, more come as they are taken
  let taken = 0;
  let made = 0;
  const stars = []; // { t, el, num }
  const free = () => field.tramps.filter((t) => t !== fox.on && !stars.some((s) => s.t === t));
  const addStar = () => {
    const spots = free();
    if (!spots.length || made >= total) return;
    made += 1;
    const s = { t: shuffle(spots)[0], num: o.numbered ? made : 0 };
    s.el = starEl(s.num);
    field.el.append(s.el);
    stars.push(s);
  };
  const hud = () => {
    field.hud.replaceChildren(...Array.from({ length: total }, (_, i) => h('span', { class: i < taken ? 'got' : 'todo' }, '⭐')));
  };
  // the star to take now: the lowest number, else the nearest
  const wanted = () => {
    if (!stars.length) return null;
    if (o.numbered) return stars.reduce((a, b) => (a.num < b.num ? a : b));
    const fx = fox.x;
    return stars.reduce((a, b) => (Math.abs(at(a.t).x - fx) < Math.abs(at(b.t).x - fx) ? a : b));
  };
  const aim = () => {
    const w = wanted();
    ctx.hintTarget = w ? w.t.mat : null;
    for (const s of stars) s.el.classList.toggle('later', !!o.numbered && s !== w);
  };
  const ask = () => {
    const w = wanted();
    if (!w) return;
    ctx.ask(() => (o.numbered ? tpSay('goNum', w.num) : tpSay('go')), { picture: h('span', { class: 'tp-pic' }, '🦊', '➡️', '⭐', w.num ? h('b', {}, String(w.num)) : '') });
  };

  let saying = Promise.resolve();
  const land = (t) => {
    jumpSfx.boing();
    t.mat.classList.remove('boing');
    void t.mat.offsetWidth;
    t.mat.classList.add('boing');
    const s = stars.find((x) => x.t === t);
    if (!s) return;
    const w = wanted();
    if (o.numbered && s !== w) {
      ctx.say(tpSay('notYet', w.num));
      ctx.misses += 1;
      ctx.onWrong?.();
      return;
    }
    stars.splice(stars.indexOf(s), 1);
    taken += 1;
    jumpSfx.star();
    sparkle(s.el);
    s.el.remove();
    hud();
    saying = ctx.say(o.numbered ? tpSay('count', s.num) : tpSay('star'));
    addStar();
    aim();
    if (o.numbered && stars.length) saying.then(() => { if (ctx.alive && taken < total) ask(); });
  };

  const fox = makeJumper(field.el, start, { size: foxSize, onLand: land });
  while (stars.length < Math.min(total, n - 1)) addStar();
  hud();
  aim();
  ctx.how = null;

  const local = (pt) => {
    const r = field.el.getBoundingClientRect();
    return { x: pt.x - r.left, y: pt.y - r.top };
  };
  makeDraggable(field.el, {
    mode: 'none',
    enabled: () => ctx.alive,
    onTap: (_, pt) => {
      const p = local(pt);
      if (Math.hypot(p.x - fox.x, p.y - (fox.y - foxSize / 2)) < foxSize * 0.6) {
        fox.flip();
        jumpSfx.spring();
        if (Math.random() < 0.5) ctx.say(tpSay('flip'));
        return;
      }
      const near = field.tramps.reduce((a, b) => (Math.abs(at(a).x - p.x) < Math.abs(at(b).x - p.x) ? a : b));
      jumpSfx.jump();
      fox.jumpTo(near);
    },
  });

  let last = now;
  const frame = (t) => {
    if (!ctx.alive || !field.el.isConnected) { ro.disconnect(); return; }
    now = t;
    const dt = Math.min(0.1, (t - last) / 1000);
    last = t;
    drawTramps(field.tramps, size, now);
    fox.step(dt, at);
    fox.draw();
    for (const s of stars) {
      const p = at(s.t);
      s.el.style.transform = `translate(${p.x - 38}px, ${p.y - foxSize * 1.45 - 38}px)`;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  ask();
  while (taken < total && ctx.alive) await sleep(150);
  if (!ctx.alive) return;
  ctx.hintTarget = null;
  await saying;
  fox.flip();
  await ctx.say(tpSay('allDone'));
  await sleep(400);
}
