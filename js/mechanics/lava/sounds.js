// Sounds of the floor-is-lava game: soft and funny, never an alarm that
// frightens (a gentle two-note "wee-woo"), a tick per number of the
// countdown, bubbly lava (blop, burp, a soft sizzle), hops and the hot-feet
// dance. Built from core/synth.js, so everything goes to soundOut().
import { voice, noiseSweep } from '../../core/synth.js';

export const lavaSfx = {
  alarm() {
    for (let i = 0; i < 2; i++) {
      voice(740, { at: i * 0.5, dur: 0.22, vol: 0.07, attack: 0.03, to: 700 });
      voice(587, { at: i * 0.5 + 0.25, dur: 0.22, vol: 0.07, attack: 0.03, to: 560 });
    }
  },
  tick: (last = false) => voice(last ? 988 : 784, { dur: last ? 0.3 : 0.12, type: 'triangle', vol: 0.09, attack: 0.008, cut: 2400 }),
  flood() {
    noiseSweep({ dur: 1.2, vol: 0.12, from: 180, to: 520, q: 0.8, swell: 0.5, cut: 900 });
    [0.2, 0.45, 0.7].forEach((at, i) => voice(180 + i * 40, { at, dur: 0.14, vol: 0.08, to: 380 + i * 60 }));
  },
  blop: () => voice(200 + Math.random() * 80, { dur: 0.13, vol: 0.08, attack: 0.006, to: 460 }),
  burp() {
    voice(120, { dur: 0.32, type: 'triangle', vol: 0.13, attack: 0.02, to: 78, cut: 500 });
    voice(150, { at: 0.12, dur: 0.22, type: 'triangle', vol: 0.09, attack: 0.02, to: 95, cut: 500 });
  },
  sizzle: () => noiseSweep({ dur: 0.7, vol: 0.08, from: 2600, to: 3600, q: 0.7, swell: 0.2, cut: 6000 }),
  hop: () => voice(300, { dur: 0.18, type: 'triangle', vol: 0.08, attack: 0.008, to: 720, cut: 1800 }),
  hotFeet() {
    [660, 784, 660, 784, 880, 784, 988].forEach((f, i) => voice(f, { at: i * 0.13, dur: 0.1, type: 'triangle', vol: 0.07, attack: 0.006, cut: 2000 }));
  },
  climb: () => [392, 523, 659].forEach((f, i) => voice(f, { at: i * 0.08, dur: 0.14, vol: 0.07, to: f * 1.05 })),
  quack() {
    voice(520, { dur: 0.12, type: 'triangle', vol: 0.09, attack: 0.01, to: 400, cut: 1400 });
    voice(500, { at: 0.18, dur: 0.14, type: 'triangle', vol: 0.09, attack: 0.01, to: 380, cut: 1400 });
  },
};
