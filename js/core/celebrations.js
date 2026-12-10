// The ways a star is celebrated (one module each in core/celebrations/).
// One is picked each time, never the same twice in a row. Each takes the
// game screen and resolves when it is over and everything it drew is gone
// (each under 3 s: a sticker gift follows).
import { starBurst } from './celebrations/star.js';
import { balloons } from './celebrations/balloons.js';
import { fireworks } from './celebrations/fireworks.js';
import { foxDance } from './celebrations/fox-dance.js';
import { stickerRain } from './celebrations/sticker-rain.js';
import { rocket } from './celebrations/rocket.js';

export const CELEBRATIONS = { starBurst, balloons, fireworks, foxDance, stickerRain, rocket };
const ALL = Object.values(CELEBRATIONS);
let last = -1;

export function celebrate(screen) {
  const options = ALL.map((_, i) => i).filter((i) => ALL.length < 2 || i !== last);
  last = options[Math.floor(Math.random() * options.length)];
  return ALL[last](screen);
}
