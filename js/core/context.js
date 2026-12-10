// The object every mechanic receives. A mechanic exports `round(ctx)`, which
// draws one round into ctx.stage and resolves when the child solves it.
// Toys (paint, piano…) simply never resolve.
// The shell (core/shell.js) adds: ctx.start (choices made before opening,
// e.g. { mode }), ctx.restart(start), ctx.setCorner(picture, onTap), and the
// hooks onAsk / onWrong / onStop that drive the coach and the picture bubble.
import { speak, stopSpeech } from './speech.js';
import { sfx, stopAllSound } from './sfx.js';
import { sparkle } from './celebrate.js';
import { flash, sleep } from './ui.js';
import { phrase } from '../data/phrases.js';

export function makeContext(game, stage) {
  const ctx = {
    game,
    stage,
    opts: game.opts || {},
    level: 0, // 0…5, rises after each star (option arrays: one value per level)
    alive: true,
    misses: 0,
    hintTarget: null, // the element that answers now (glows as a hint; the hand taps it)
    how: null, // optional () => { move, from, to, points }: the gesture that answers now (core/guide.js)
    last: null, // previous target, so it is not repeated
    _prompt: null,
    intro: null, // the game's name being said; the first ask() waits for it

    /** Pick a per-level value: ctx.lv([3, 4, 5]). */
    lv: (arr) => arr[Math.min(ctx.level, arr.length - 1)],

    /** Resolve a pool that may depend on the language. */
    pool: (p = ctx.opts.pool) => (typeof p === 'function' ? p() : p),

    say: (text) => (ctx.alive ? speak(text) : Promise.resolve()),

    /**
     * Set this round's instruction and say it. fn returns the text.
     * picture: what is asked, shown in the bubble next to 🔊 (a Node, an
     * emoji/text, or a function returning one) — the game stays playable
     * with the sound off.
     */
    ask(fn, { picture } = {}) {
      ctx._prompt = fn;
      ctx.onAsk?.(picture);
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
      ctx.onWrong?.(); // the shell's coach shows the answer (core/coach.js)
    },

    showHint() {
      if (ctx.hintTarget) flash(ctx.hintTarget, 'hint', 2400);
    },

    wait: (ms) => sleep(ms),

    stop() {
      ctx.alive = false;
      ctx.onStop?.();
      stopSpeech();
      stopAllSound();
    },
  };

  return ctx;
}
