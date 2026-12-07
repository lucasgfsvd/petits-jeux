// The dance instructions and how each is recognised from the puppet.
// A move is done when an event from one of its `parts` arrives and its test
// passes: pose tests read degrees "raised" (puppet.js), event tests read the
// kind of gesture (jump, duck, spin, wave, move).
// Mirror rule: "R"/droite/みぎ = the right side of the SCREEN (the child's right).
import { pickOne } from '../../core/ui.js';

// How far is "up": generous for the 3-year-old.
const UP = { small: 80, big: 105 };
const DOWN = 40;
const KNEE = 42;

const M = (id, parts, test, hint) => ({ id, parts, test, hint });

/** hint: [part to glow, arrow], or (pose, world) => that for two-part moves, so the
 * glow points at whichever part still needs moving. Arrows are drawn by dance.js. */
export const MOVES = {
  handRUp: M('handRUp', ['handR'], (p, w) => p.handR >= UP[w], ['handR', '⬆️']),
  handLUp: M('handLUp', ['handL'], (p, w) => p.handL >= UP[w], ['handL', '⬆️']),
  handRDown: M('handRDown', ['handR'], (p) => p.handR <= DOWN, ['handR', '⬇️']),
  handLDown: M('handLDown', ['handL'], (p) => p.handL <= DOWN, ['handL', '⬇️']),
  bothUp: M('bothUp', ['handL', 'handR'], (p, w) => p.handL >= UP[w] && p.handR >= UP[w],
    (p, w) => (p.handL < UP[w] ? ['handL', '⬆️'] : ['handR', '⬆️'])),
  kneeL: M('kneeL', ['kneeL'], (p) => p.kneeL >= KNEE, ['kneeL', '↖️']),
  kneeR: M('kneeR', ['kneeR'], (p) => p.kneeR >= KNEE, ['kneeR', '↗️']),
  goRight: M('goRight', ['move'], (p) => p.xFrac >= 0.45, ['body', '➡️']),
  goLeft: M('goLeft', ['move'], (p) => p.xFrac <= -0.45, ['body', '⬅️']),
  duck: M('duck', ['duck'], () => true, ['body', '⬇️']),
  jump: M('jump', ['jump'], () => true, ['body', '⬆️']),
  spin: M('spin', ['spin'], () => true, ['spin', '🔄']),
  clap: M('clap', ['handL', 'handR'], (p) => p.handL <= -20 && p.handR <= -20, (p) => (p.handL > -20 ? ['handL', '👏'] : ['handR', '👏'])),
  wave: M('wave', ['wave'], () => true, ['handR', '👋']),
  comboRupLdown: M('comboRupLdown', ['handL', 'handR'], (p, w) => p.handR >= UP[w] && p.handL <= DOWN,
    (p) => (p.handL > DOWN ? ['handL', '⬇️'] : ['handR', '⬆️'])),
  comboLupKneeR: M('comboLupKneeR', ['handL', 'kneeR'], (p, w) => p.handL >= UP[w] && p.kneeR >= KNEE,
    (p, w) => (p.handL < UP[w] ? ['handL', '⬆️'] : ['kneeR', '↗️'])),
};

const SMALL = ['handRUp', 'handLUp', 'handRDown', 'handLDown', 'bothUp', 'jump', 'duck', 'spin'];
const BIG = [...SMALL, 'kneeL', 'kneeR', 'goRight', 'goLeft', 'clap', 'wave', 'comboRupLdown', 'comboLupKneeR'];

/** Is the move already true right now (so asking it would be pointless)? */
function alreadyDone(m, pose, w) {
  if (['jump', 'duck', 'spin', 'wave'].includes(m.id)) return false;
  return m.test(pose, w);
}

/** The next instruction: never the same twice, "down" only for a raised hand. */
export function nextMove(world, pose, lastId) {
  const list = (world === 'big' ? BIG : SMALL).filter((id) => {
    if (id === lastId) return false;
    if (id === 'handRDown') return pose.handR >= UP[world];
    if (id === 'handLDown') return pose.handL >= UP[world];
    return !alreadyDone(MOVES[id], pose, world);
  });
  // After a raised hand, often ask to lower it: it feels like a dance.
  const downs = list.filter((id) => id.endsWith('Down'));
  if (downs.length && Math.random() < 0.6) return MOVES[pickOne(downs)];
  return MOVES[pickOne(list)];
}

/** Does this event (a part id or a gesture kind) complete the move? */
export const completes = (move, kind, pose, world) => move.parts.includes(kind) && move.test(pose, world);
