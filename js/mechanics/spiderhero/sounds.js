// Sounds of "Super Araignée": a soft "thwip" when a web line shoots, the
// whoosh of a swing, a funny rising "boing-oing" when a thief is wrapped up,
// its little squeaks as the cocoon wiggles, a gentle two-note "pin-pon" of
// the van, and a pop when a stolen thing floats home. Soft and round, from
// core/synth.js, so everything goes to soundOut().
import { voice, noiseSweep } from '../../core/synth.js';

export const shSfx = {
  thwip: () => noiseSweep({ dur: 0.16, vol: 0.12, from: 2400, to: 900, q: 1.6, swell: 0.15, cut: 4000 }),
  whoosh: () => noiseSweep({ at: 0.05, dur: 0.5, vol: 0.14, from: 300, to: 1200, q: 1.2, swell: 0.5, cut: 2400 }),
  wrap() {
    noiseSweep({ dur: 0.35, vol: 0.1, from: 1800, to: 3200, q: 1.4, swell: 0.3, cut: 4500 });
    voice(220, { at: 0.12, dur: 0.45, type: 'triangle', vol: 0.11, attack: 0.01, to: 660, cut: 1600 });
    voice(330, { at: 0.42, dur: 0.3, type: 'triangle', vol: 0.08, attack: 0.01, to: 880, cut: 1800 });
  },
  squeak: (i = 0) => voice(820 + i * 90, { dur: 0.1, type: 'triangle', vol: 0.06, attack: 0.006, to: 1100 + i * 90, cut: 2400 }),
  notMe() {
    voice(700, { dur: 0.12, type: 'triangle', vol: 0.07, attack: 0.01, to: 900, cut: 2000 });
    voice(900, { at: 0.13, dur: 0.16, type: 'triangle', vol: 0.07, attack: 0.01, to: 600, cut: 2000 });
  },
  van() {
    for (let i = 0; i < 2; i++) {
      voice(660, { at: i * 0.6, dur: 0.26, vol: 0.06, attack: 0.03 });
      voice(523, { at: i * 0.6 + 0.3, dur: 0.26, vol: 0.06, attack: 0.03 });
    }
  },
  home: () => voice(523, { dur: 0.25, vol: 0.09, attack: 0.008, to: 1046, glide: 0.12 }),
};
