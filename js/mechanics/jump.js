// 🦊 Jump-and-run: a little fox walks through short levels (ten worlds in
// turn: meadow, beach, snowy mountain, forest, night castle, desert, under
// the sea, autumn wood, town at dusk, space — see jump/themes.js), jumps
// on platforms, lifts and springs, bounces friendly creatures away
// ("boing"), bumps boxes that pop out a word of the world's list (animal,
// fruit, vehicle, job…) said aloud, counts the stars, and ends under a
// balloon arch. No falling out, no game over: a cloud lifts the fox out of
// holes, creatures only push it back. One level = one round.
// opts: auto (runs by itself, tap to jump), len / gap / foes per difficulty.
import { h, sleep } from '../core/ui.js';
import { useStyle } from '../core/style.js';
import { word } from '../core/i18n.js';
import { sfx } from '../core/sfx.js';
import { confetti } from '../core/celebrate.js';
import { jumpPhrase } from '../data/phrases-jump.js';
import { nextTheme } from './jump/themes.js';
import { buildLevel } from './jump/levels.js';
import { playLevel } from './jump/play.js';

useStyle('jump', `
.jr-wrap { position: relative; flex: 1; align-self: stretch; border-radius: 28px; overflow: hidden; box-shadow: var(--shadow); background: #74c8ff; }
.jr-canvas { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: none; }
.jr-hud { position: absolute; top: 12px; font-size: 34px; font-weight: 800; background: rgba(255,255,255,.85); border-radius: 18px; padding: 4px 14px; min-height: 52px; }
.jr-hud.left { left: 12px; }
.jr-hud.right { right: 12px; display: flex; gap: 4px; }
.jr-hud.right:empty { display: none; }
.jr-item { font-size: 40px; animation: bounce .5s; }
.jr-btn { position: absolute; bottom: 16px; width: 116px; height: 116px; border-radius: 50%; font-size: 60px; line-height: 1;
  background: rgba(255,255,255,.72); box-shadow: var(--shadow); touch-action: none; user-select: none; -webkit-user-select: none; color: #37474f; }
.jr-btn.on { background: #fff59d; scale: .94; }
.jr-btn.left { left: 18px; } .jr-btn.right { left: 150px; }
.jr-btn.jump { right: 18px; width: 150px; height: 150px; font-size: 80px; background: rgba(255,138,101,.85); color: #fff; }
.jr-btn.jump.on { background: #ff7043; }
`);

export async function round(ctx) {
  const o = ctx.opts;
  const theme = nextTheme();
  const L = buildLevel(theme, { len: ctx.lv(o.len || [40]), gap: ctx.lv(o.gap || [2]), foes: ctx.lv(o.foes || [2]) });
  const wrap = h('div', { class: 'jr-wrap' });
  ctx.stage.replaceChildren(wrap);
  ctx.ask(() => jumpPhrase(o.auto ? 'howSmall' : 'howBig'));
  // the showing hand: tap to jump (small world), hold ▶ to walk (big)
  ctx.how = () => ({ move: o.auto ? 'tap' : 'hold', from: wrap.querySelector(o.auto ? '.jr-btn.jump' : '.jr-btn.right') });
  const res = await playLevel(ctx, wrap, L, !!o.auto);
  if (!res || !ctx.alive) return;
  sfx.fanfare();
  confetti(40);
  await ctx.say(jumpPhrase('goal'));
  if (!ctx.alive) return;
  await ctx.say(jumpPhrase('starsTotal', res.stars));
  if (res.found.length && ctx.alive) await ctx.say(jumpPhrase('foundAll', res.found.map(word)));
  await sleep(400);
}
