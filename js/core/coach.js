// When the showing hand (guide.js) appears, for every game at once:
//   - round 1 after opening a game is GUIDED: the hand shows the real answer
//     while the voice talks, so the child succeeds at once and sees the gesture;
//   - later rounds: 4 s without a touch → the hand shows the gesture on a
//     neutral spot; 9 s, or one wrong answer (small world) / two (big world)
//     → it shows the answer, the answer glows and the sentence is said again;
//   - toys: the hand shows the first move on opening and after 8 s idle.
// What the hand does comes from ctx.how (a function → { move, from, to,
// points }, see guide.js), else a tap on ctx.hintTarget, else a tap on the
// first thing that can be touched.
import { showHand, stopHand, handShowing } from './guide.js';

const GUIDE_DELAY = 700;
const NEUTRAL_MS = 4000;
const ANSWER_MS = 9000;
const GUIDED_AGAIN_MS = 2500;
const TOY_MS = 8000;
const TOUCHABLE = '.draggable, [data-tap], .card, button, [data-say], canvas';

function visible(el) {
  const r = el.getBoundingClientRect();
  return r.width > 20 && r.height > 20 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(el).visibility !== 'hidden';
}

/** A tap on the first visible thing that can be touched (canvas: its middle). */
export function firstMove(stage) {
  const el = [...stage.querySelectorAll(TOUCHABLE)].find(visible);
  return el ? { move: 'tap', from: el } : null;
}

/** The move that solves the next step, or null. */
export function answerMove(ctx) {
  const how = typeof ctx.how === 'function' ? ctx.how() : ctx.how;
  if (how && (how.from || how.points)) return how;
  if (ctx.hintTarget?.isConnected && visible(ctx.hintTarget)) return { move: 'tap', from: ctx.hintTarget };
  return ctx.game.toy || !ctx._prompt ? firstMove(ctx.stage) : null;
}

/** The same gesture, started but not finished where the answer is. */
function neutralMove(ctx, m) {
  const s = ctx.stage.getBoundingClientRect();
  if (m.move === 'drag') return { move: 'drag', from: m.from, to: () => { const p = m.from instanceof Element ? m.from.getBoundingClientRect() : null; return p && { x: p.left + p.width / 2, y: Math.max(s.top + 40, p.top - 120) }; } };
  if (m.move === 'tap') return { move: 'tap', from: { x: s.left + s.width / 2, y: s.top + s.height * 0.55 } };
  return m;
}

export function makeCoach(ctx, { world }) {
  const missesForAnswer = world === 'big' ? 2 : 1;
  let round = -1;
  let since = Date.now(); // the last touch, round start or hand shown
  let neutralShown = false;
  let guidedShown = false;

  const touched = () => { since = Date.now(); neutralShown = false; };
  ctx.stage.addEventListener('pointerdown', touched, true);

  const showAnswer = (say, repeats) => {
    const m = answerMove(ctx);
    since = Date.now();
    neutralShown = false;
    if (m) showHand(m, repeats ? { repeats } : undefined);
    if (say) { ctx.showHint(); ctx.repeat(); }
    return !!m;
  };

  const tick = setInterval(() => {
    if (!ctx.alive) { clearInterval(tick); stopHand(); return; }
    if (handShowing()) { since = Date.now(); return; } // idle counts from when the hand is gone
    const idle = Date.now() - since;
    if (ctx.game.toy) {
      if (idle > (guidedShown ? TOY_MS : GUIDE_DELAY)) guidedShown = showAnswer(false) || guidedShown;
      return;
    }
    if (!ctx._prompt) return;
    if (round === 0) { // the guided round: the answer, until the child has done it
      if (idle > (guidedShown ? GUIDED_AGAIN_MS : GUIDE_DELAY)) guidedShown = showAnswer(false, Infinity) || guidedShown;
      return;
    }
    if (idle > ANSWER_MS) showAnswer(true);
    else if (idle > NEUTRAL_MS && !neutralShown) {
      const m = answerMove(ctx);
      neutralShown = true;
      if (m) showHand(neutralMove(ctx, m), { repeats: 1 });
    }
  }, 250);

  return {
    /** A new round starts (n = 0 for the first after opening). */
    round(n) {
      round = n;
      since = Date.now();
      neutralShown = false;
      guidedShown = false;
      stopHand();
    },
    /** A wrong answer was given (ctx.misses already counts it). */
    wrong() {
      if (ctx.misses >= missesForAnswer) { stopHand(); setTimeout(() => ctx.alive && showAnswer(false), 900); ctx.showHint(); }
    },
    stop() { clearInterval(tick); stopHand(); },
  };
}
