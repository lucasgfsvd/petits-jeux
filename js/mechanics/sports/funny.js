// Slapstick sounds for the surprise events: a slide whistle, a bark, a hen,
// a splat, a gust of wind, a boing, a sneeze, a munch. All synthesised.
import { tone, noise } from './sounds.js';

export const funny = {
  slide: (up = false) => tone(up ? 300 : 1400, { dur: 0.7, type: 'sine', vol: 0.12, to: up ? 1400 : 250 }),
  bark: () => { for (const at of [0, 0.28]) { tone(520, { at, dur: 0.12, type: 'sawtooth', vol: 0.08, to: 300 }); noise({ at, dur: 0.1, vol: 0.12, from: 900, to: 500 }); } },
  cluck: () => { for (let i = 0; i < 3; i++) tone(900, { at: i * 0.16, dur: 0.08, type: 'square', vol: 0.05, to: 600 }); },
  splat: () => { noise({ dur: 0.35, vol: 0.4, type: 'lowpass', from: 1800, to: 200 }); tone(90, { dur: 0.25, vol: 0.25, to: 40 }); },
  whoosh: () => noise({ dur: 1.2, vol: 0.22, from: 300, to: 1800, q: 0.6 }),
  boing: (at = 0) => tone(160, { at, dur: 0.35, type: 'sine', vol: 0.25, to: 520 }),
  sneeze: () => { tone(500, { dur: 0.35, type: 'triangle', vol: 0.06, to: 900 }); noise({ at: 0.4, dur: 0.3, vol: 0.45, from: 4000, to: 800 }); },
  munch: () => { for (let i = 0; i < 4; i++) noise({ at: i * 0.15, dur: 0.08, vol: 0.25, type: 'lowpass', from: 700, to: 300 }); },
  thud: () => tone(70, { dur: 0.3, type: 'sine', vol: 0.4, to: 35 }),
};
