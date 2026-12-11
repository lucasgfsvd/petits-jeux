// Recipe sounds, soft and round (core/synth.js): pouring, cracking an egg,
// stirring, patting dough, chopping, sizzling, the oven's tick and ding,
// the blender, a flip and munching. Everything goes through soundOut().
import { voice, bell, noiseSweep } from '../../core/synth.js';

export const recipeSfx = {
  pour() { noiseSweep({ dur: 0.6, vol: 0.14, from: 900, to: 2200, q: 0.8, swell: 0.3 }); },
  plop() { voice(380, { dur: 0.14, type: 'triangle', vol: 0.14, to: 560, glide: 0.06 }); },
  crack() { noiseSweep({ dur: 0.08, vol: 0.18, from: 2500, to: 1800, q: 2, swell: 0.1 }); voice(420, { at: 0.1, dur: 0.18, type: 'triangle', vol: 0.1, to: 260 }); },
  stir() { noiseSweep({ dur: 0.3, vol: 0.07, from: 500, to: 900, q: 1.5 }); },
  pat() { voice(150, { dur: 0.16, vol: 0.2, to: 90 }); noiseSweep({ dur: 0.1, vol: 0.06, from: 600, to: 400 }); },
  roll() { noiseSweep({ dur: 0.35, vol: 0.06, from: 300, to: 500, q: 0.7 }); },
  chop() { voice(900, { dur: 0.06, type: 'triangle', vol: 0.1, to: 500 }); voice(160, { at: 0.02, dur: 0.12, vol: 0.16, to: 110 }); },
  scrub() { noiseSweep({ dur: 0.18, vol: 0.08, from: 2500, to: 3200, q: 1 }); },
  sizzle(dur = 1.2) { noiseSweep({ dur, vol: 0.05, from: 3000, to: 3400, q: 0.6, swell: 0.2, cut: 6000 }); },
  flip() { voice(400, { dur: 0.35, vol: 0.12, to: 900, glide: 0.2 }); voice(500, { at: 0.45, dur: 0.15, type: 'triangle', vol: 0.12, to: 300 }); },
  tick(at = 0) { voice(1800, { at, dur: 0.04, vol: 0.05 }); },
  ding() { bell(1568, { vol: 0.14 }); bell(2093, { at: 0.15, vol: 0.1 }); },
  door() { voice(220, { dur: 0.18, type: 'triangle', vol: 0.1, to: 160 }); },
  whirr(dur = 1.2) { voice(110, { dur, type: 'triangle', vol: 0.07, to: 160, glide: 0.3, attack: 0.1 }); noiseSweep({ dur, vol: 0.06, from: 700, to: 1100, swell: 0.2 }); },
  tada() { [523, 659, 784, 1047].forEach((f, i) => voice(f, { at: i * 0.09, dur: 0.3, type: 'triangle', vol: 0.1 })); },
  munch() { [0, 0.18, 0.36].forEach((at) => noiseSweep({ at, dur: 0.12, vol: 0.2, from: 700, to: 500, q: 0.7 })); },
};
