// "Repeat after me": the game shows a short pattern, then the child repeats
// it. opts.mode 'music' = xylophone bars (simon/bells.js); 'floor' = a
// light-up dance mat whose character hops from colour to colour and says
// each colour (simon/floor.js). opts.pads / opts.len are per-level arrays.
// While the pattern plays the board is locked and an 👂/👀 sign shows; then
// 👉 = your turn. A wrong tap still plays (no fail state), then the pattern is
// shown again from the start; after two misses the next pad glows.
// 🔊 (and the idle timer) replay the pattern.
import { h, sleep, randInt } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { useStyle } from '../core/style.js';
import { sparkle } from '../core/celebrate.js';
import { simonPhrase } from '../data/phrases-simon.js';
import { makeBells } from './simon/bells.js';
import { makeFloor } from './simon/floor.js';

useStyle('simon', `
.game.simon .stage { gap: 10px; }
.sm-wrap { position: relative; flex: 1; align-self: stretch; display: flex; min-height: 0; }
.sm-wrap.locked [data-pad] { pointer-events: none; }
.sm-sign { position: absolute; right: 14px; top: 10px; z-index: 4; font-size: clamp(44px, 9vh, 76px);
  width: 1.6em; height: 1.6em; border-radius: 50%; background: #fff; box-shadow: var(--shadow); display: grid; place-items: center; }
.sm-sign.turn { animation: hint .8s ease-in-out infinite; }
`);

/** A random pattern; never the same pad three times in a row. */
function makePattern(len, n) {
  const seq = [];
  while (seq.length < len) {
    const p = randInt(0, n - 1);
    if (seq.length >= 2 && seq.at(-1) === p && seq.at(-2) === p) continue;
    seq.push(p);
  }
  return seq;
}

export async function round(ctx) {
  const floor = ctx.opts.mode === 'floor';
  const board = (floor ? makeFloor : makeBells)(ctx.lv(ctx.opts.pads));
  const seq = makePattern(ctx.lv(ctx.opts.len), board.pads.length);
  window.__pjSimon = seq; // tests only: the pattern to repeat
  const sign = h('div', { class: 'sm-sign' });
  const wrap = h('div', { class: 'sm-wrap locked' }, board.el, sign);
  ctx.stage.append(wrap);

  let showing = false;
  let next = 0; // how much of the pattern the child has repeated

  const lightAndSay = (i) => {
    const w = board.word(i);
    return Promise.all([board.light(i), w ? ctx.say(w) : null]);
  };

  /** Play the whole pattern, then hand over to the child. */
  async function show(first) {
    if (showing) return;
    showing = true;
    wrap.classList.add('locked');
    sign.classList.remove('turn');
    sign.textContent = floor ? '👀' : '👂';
    ctx.hintTarget = null;
    const intro = first ? ctx.ask(() => simonPhrase(floor ? 'watch' : 'listen'), { picture: floor ? '👀' : '👂' }) : ctx.say(simonPhrase(floor ? 'watch' : 'listen'));
    await intro;
    await sleep(300);
    for (const i of seq) {
      if (!ctx.alive) return;
      await Promise.all([lightAndSay(i), sleep(board.gap)]);
    }
    board.home?.();
    next = 0;
    ctx.hintTarget = board.pads[seq[0]];
    ctx._prompt = () => simonPhrase(floor ? 'yourTurnFloor' : 'yourTurnMusic');
    sign.textContent = '👉';
    sign.classList.add('turn');
    wrap.classList.remove('locked');
    showing = false;
    ctx.say(ctx._prompt());
    if (ctx.misses >= 2) ctx.showHint();
  }

  // 🔊 and the idle timer: show the pattern again (never in the middle of it).
  ctx.repeat = () => { if (!showing) show(false); };

  await new Promise((resolve) => {
    board.pads.forEach((pad, i) => {
      pad.addEventListener('pointerdown', async (e) => {
        e.preventDefault();
        if (showing || next >= seq.length) return;
        lightAndSay(i);
        if (i === seq[next]) {
          next += 1;
          ctx.hintTarget = board.pads[seq[next]] ?? null;
          if (next === seq.length) {
            wrap.classList.add('locked');
            await sleep(500);
            resolve();
          }
          return;
        }
        ctx.misses += 1;
        sfx.bad();
        await sleep(700);
        await ctx.say(simonPhrase(floor ? 'againFloor' : 'againMusic'));
        show(false);
      });
    });
    show(true);
  });
  window.__pjSimon = null;
  sign.textContent = '⭐';
  sign.classList.remove('turn');
  sfx.good();
  sparkle(sign, 10);
  // The whole pattern once more, quickly, while the voice says well done.
  const praise = ctx.say(simonPhrase(floor ? 'wellDanced' : 'wellPlayed'));
  for (const i of seq) { board.light(i); await sleep(300); }
  await praise;
}
