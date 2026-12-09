// The dance instructions and how each is recognised.
// Two ways to make the dancer move, both one tap:
// - a big picture button under the stage (jump, duck, spin, clap, wave, both
//   hands up, go left/right) — `button` names it;
// - a tap on the dancer's own hand or knee raises / lowers it (the 5-year-old's
//   left/right directions). Dragging a limb still works for free play.
// A move is done when an event from one of its `parts` arrives and its pose
// test passes. Mirror rule: "R"/droite/みぎ = the right side of the SCREEN.
import { pickOne } from '../../core/ui.js';

export const UP = 80; // degrees "raised" that count as a hand in the air
export const RAISED = { hand: 150, knee: 70 }; // where a tapped limb goes
const DOWN = 40;
const KNEE = 42;

const M = (id, parts, test, hint, button = null) => ({ id, parts, test, hint, button });
const yes = () => true;

/** hint: [part to glow, arrow] or pose => that; a move with a button glows its button. */
export const MOVES = {
  bothUp: M('bothUp', ['bothUp', 'handL', 'handR'], (p) => p.handL >= UP && p.handR >= UP, null, 'bothUp'),
  jump: M('jump', ['jump'], yes, null, 'jump'),
  duck: M('duck', ['duck'], yes, null, 'duck'),
  spin: M('spin', ['spin'], yes, null, 'spin'),
  clap: M('clap', ['clap'], yes, null, 'clap'),
  wave: M('wave', ['wave'], yes, null, 'wave'),
  goRight: M('goRight', ['goRight', 'move'], (p) => p.xFrac >= 0.45, null, 'goRight'),
  goLeft: M('goLeft', ['goLeft', 'move'], (p) => p.xFrac <= -0.45, null, 'goLeft'),
  handRUp: M('handRUp', ['handR'], (p) => p.handR >= UP, ['handR', '⬆️']),
  handLUp: M('handLUp', ['handL'], (p) => p.handL >= UP, ['handL', '⬆️']),
  handRDown: M('handRDown', ['handR'], (p) => p.handR <= DOWN, ['handR', '⬇️']),
  handLDown: M('handLDown', ['handL'], (p) => p.handL <= DOWN, ['handL', '⬇️']),
  kneeL: M('kneeL', ['kneeL'], (p) => p.kneeL >= KNEE, ['kneeL', '⬆️']),
  kneeR: M('kneeR', ['kneeR'], (p) => p.kneeR >= KNEE, ['kneeR', '⬆️']),
  comboRupLdown: M('comboRupLdown', ['handL', 'handR'], (p) => p.handR >= UP && p.handL <= DOWN,
    (p) => (p.handR < UP ? ['handR', '⬆️'] : ['handL', '⬇️'])),
  comboLupKneeR: M('comboLupKneeR', ['handL', 'kneeR'], (p) => p.handL >= UP && p.kneeR >= KNEE,
    (p) => (p.handL < UP ? ['handL', '⬆️'] : ['kneeR', '⬆️'])),
};

/** The buttons each world shows, in bar order (left/right sit at the ends). */
export const BUTTONS = {
  small: ['bothUp', 'jump', 'duck', 'spin', 'clap', 'wave'],
  big: ['goLeft', 'bothUp', 'jump', 'duck', 'spin', 'clap', 'wave', 'goRight'],
};

// The 3-year-old only gets moves without left and right, all on buttons.
const SMALL = BUTTONS.small;
const BIG = [...SMALL, 'goLeft', 'goRight', 'handRUp', 'handLUp', 'handRUp', 'handLUp', 'handRDown', 'handLDown',
  'kneeL', 'kneeR', 'comboRupLdown', 'comboLupKneeR'];

/** The next instruction: never the same twice, "down" only for a raised hand. */
export function nextMove(world, pose, lastId) {
  const list = (world === 'big' ? BIG : SMALL).filter((id) => {
    if (id === lastId) return false;
    if (id === 'handRDown') return pose.handR >= UP;
    if (id === 'handLDown') return pose.handL >= UP;
    return !MOVES[id].test(pose) || MOVES[id].test === yes; // never ask what is already true
  });
  // After a raised hand, often ask to lower it: it feels like a dance.
  const downs = list.filter((id) => id.endsWith('Down'));
  if (downs.length && Math.random() < 0.6) return MOVES[pickOne(downs)];
  return MOVES[pickOne(list)];
}

/** Does this event (a button, a part id or a gesture kind) complete the move? */
export const completes = (move, kind, pose) => move.parts.includes(kind) && move.test(pose);

/** The part that still needs moving, for a limb move: [part, arrow]. */
export const hintOf = (move, pose) => (typeof move.hint === 'function' ? move.hint(pose) : move.hint);
