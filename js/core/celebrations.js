// The ways a star is celebrated. One is picked each time, never the same
// twice in a row. Each takes the game screen and resolves when it is over
// (keep each under 3 s: a sticker gift follows).
import { bigWin } from './celebrate.js';

const ALL = [bigWin];
let last = -1;

export function celebrate(screen) {
  const options = ALL.map((_, i) => i).filter((i) => ALL.length < 2 || i !== last);
  last = options[Math.floor(Math.random() * options.length)];
  return ALL[last](screen);
}
