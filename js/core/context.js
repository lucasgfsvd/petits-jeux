// The object every mechanic receives. A mechanic exports `round(ctx)`, which
// draws one round into ctx.stage and resolves when the child solves it.
// Toys (paint, piano…) simply never resolve.
import { speak, stopSpeech } from './speech.js';
import { sfx, stopAllSound } from './sfx.js';
import { sparkle } from './celebrate.js';
import { flash, sleep } from './ui.js';
import { phrase } from '../data/phrases.js';

const IDLE_MS = 14000;

export function makeContext(game, stage) {
  const ctx = {
    game,
    stage,
    opts: game.opts || {},
    level: 0, // 0…2, rises after each star
    alive: true,
    misses: 0,
    hintTarget: null,
    last: null, // previous target, so it is not repeated
    lastTouch: Date.now(),
    _prompt: null,
    intro: null, // the game's name being said; the first ask() waits for it

    /** Pick a per-level value: ctx.lv([3, 4, 5]). */
    lv: (arr) => arr[Math.min(ctx.level, arr.length - 1)],

    /** Resolve a pool that may depend on the language. */
    pool: (p = ctx.opts.pool) => (typeof p === 'function' ? p() : p),

    say: (text) => (ctx.alive ? speak(text) : Promise.resolve()),

    /** Set this round's instruction and say it. fn returns the text. */
    ask(fn) {
      ctx._prompt = fn;
      const intro = ctx.intro;
      ctx.intro = null;
      return intro ? intro.then(() => ctx.say(fn())) : ctx.say(fn());
    },

    repeat() {
      if (ctx._prompt) ctx.say(ctx._prompt());
    },

    async right(el) {
      sfx.good();
      if (el) { sparkle(el); el.classList.add('right'); }
      await ctx.say(phrase('bravo'));
    },

    wrong(el) {
      sfx.bad();
      if (el) flash(el, 'wiggle');
      ctx.misses += 1;
      if (ctx.misses >= 2) ctx.showHint();
    },

    showHint() {
      if (ctx.hintTarget) flash(ctx.hintTarget, 'hint', 2400);
    },

    wait: (ms) => sleep(ms),

    stop() {
      ctx.alive = false;
      stopSpeech();
      stopAllSound();
    },
  };

  // If the child does nothing for a while, say the instruction again and show the answer.
  stage.addEventListener('pointerdown', () => { ctx.lastTouch = Date.now(); }, true);
  const idle = setInterval(() => {
    if (!ctx.alive) { clearInterval(idle); return; }
    if (game.toy || !ctx._prompt) return;
    if (Date.now() - ctx.lastTouch > IDLE_MS) {
      ctx.lastTouch = Date.now();
      ctx.repeat();
      ctx.showHint();
    }
  }, 1000);

  return ctx;
}
