// "Où est le cochon ?" — objects scattered over a themed scene, gently moving.
// Every object says its word when touched; the asked one dances and a star
// flies to the counter. A few finds make one round.
// opts: scene (js/data/scenes.js), mode ('word'|'color'|'twin'|'size'|'odd'),
//   pool, kind ('emoji'|'number'|'letter'|'shape'), count [per level],
//   finds [per level], prompt (phrase key, word mode), say (item → word),
//   colors (color mode), groups (odd mode).
import { h, sleep, flash } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { sparkle } from '../core/celebrate.js';
import { useStyle } from '../core/style.js';
import { makeScene } from './seek/scene.js';
import { MODES } from './seek/modes.js';

useStyle('seek', `
.game.seek .stage { gap: 10px; }
.sk-show { padding: 8px 24px; }
.sk-show .emo { font-size: clamp(54px, 11vmin, 96px); }
.sk-star { position: fixed; z-index: 60; font-size: 44px; pointer-events: none; transform: translate(-50%, -50%); }
`);

const HINT_MS = 8000;

function flyStar(fromEl, toEl) {
  const a = fromEl.getBoundingClientRect();
  const b = toEl.getBoundingClientRect();
  const star = h('span', { class: 'sk-star', style: { left: `${a.left + a.width / 2}px`, top: `${a.top + a.height / 2}px` } }, '⭐');
  document.body.append(star);
  const dx = b.right - 20 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  star.animate([{ transform: 'translate(-50%,-50%) scale(1.4)' }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.6)` }],
    { duration: 700, easing: 'ease-in' }).onfinish = () => star.remove();
}

export async function round(ctx) {
  const o = ctx.opts;
  const finds = ctx.lv(o.finds || [3, 3, 3]);
  const step = (MODES[o.mode || 'word'] || MODES.word)(ctx, finds);
  const showSlot = h('div', { class: 'sk-slot' });
  const scene = makeScene(o.scene);
  ctx.stage.append(showSlot, scene.el);
  scene.setCount(0, finds);

  let objs = [];
  let current = null; // { s: step, resolve }

  const onTouch = async (obj) => {
    if (!current || !ctx.alive) return;
    const { s } = current;
    flash(obj.hop, 'hop', 550);
    if (!obj.found && s.hits(obj)) {
      const done = current;
      current = null;
      obj.found = true;
      obj.el.classList.add('done');
      clearTimeout(done.timer);
      sfx.good();
      sparkle(obj.el);
      flash(obj.hop, 'found', 1000);
      flyStar(obj.el, scene.counter);
      await ctx.say(s.name(obj));
      await ctx.right(null);
      done.resolve();
      return;
    }
    sfx.tap();
    const mine = current;
    await ctx.say(s.name(obj));
    if (current === mine && ctx.alive) ctx.repeat();
  };

  for (let i = 0; i < finds && ctx.alive; i++) {
    const s = step(i);
    if (s.objects) objs = scene.place(s.objects.map((x) => ({ ...x, onTouch })));
    showSlot.replaceChildren(...(s.show ? [s.show] : []));
    s.pickTarget?.(objs);
    const target = objs.find((x) => !x.found && s.hits(x));
    ctx.hintTarget = target?.hop || null;
    ctx.misses = 0;
    await new Promise((resolve) => {
      current = { s, resolve, timer: null };
      const hint = () => { if (current?.s === s) { ctx.showHint(); current.timer = setTimeout(hint, HINT_MS); } };
      current.timer = setTimeout(hint, HINT_MS);
      ctx.ask(s.ask);
    });
    scene.setCount(i + 1, finds);
    await sleep(500);
  }
  await sleep(400);
}
