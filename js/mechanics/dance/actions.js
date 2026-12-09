// What the dancer does when a move button is pressed: short animations built
// from the puppet's pose (limbs turn with their CSS transition) and its
// body classes (jump, spin, duck). Each resolves when the move has played.
import { sleep } from '../../core/ui.js';
import { RAISED } from './moves.js';

const HANDS = ['handL', 'handR'];

async function clap(p) {
  for (let i = 0; i < 3; i++) {
    HANDS.forEach((id) => p.setLimb(id, -45));
    await sleep(220);
    HANDS.forEach((id) => p.setLimb(id, 10));
    await sleep(200);
  }
  HANDS.forEach((id) => p.setLimb(id, 0));
}

async function wave(p) {
  p.setLimb('handR', 150);
  await sleep(350);
  for (const deg of [115, 160, 115, 160]) { p.setLimb('handR', deg); await sleep(220); }
}

/** Play the button's move on the puppet. stageHalf = half the stage width (px). */
export async function perform(p, kind, stageHalf) {
  switch (kind) {
    case 'bothUp': HANDS.forEach((id) => p.setLimb(id, RAISED.hand)); return sleep(300);
    case 'jump': p.play('jump'); return sleep(600);
    case 'spin': p.play('spin'); return sleep(700);
    case 'duck': p.setDuck(true); await sleep(800); p.setDuck(false); return undefined;
    case 'clap': return clap(p);
    case 'wave': return wave(p);
    case 'goLeft': p.setX(-stageHalf, stageHalf); return sleep(350);
    case 'goRight': p.setX(stageHalf, stageHalf); return sleep(350);
    default: return undefined;
  }
}

/** A tap on a hand or knee: up if it was down, down if it was up. */
export function toggleLimb(p, part) {
  const top = part.startsWith('hand') ? RAISED.hand : RAISED.knee;
  p.setLimb(part, p.pose[part] >= top / 2 ? 0 : top);
}
