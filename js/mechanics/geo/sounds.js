// The little sounds of the geography game's pop-outs (core/synth.js building
// blocks, so they go through the shared sound bus and stop with the game).
import { voice, bell, noiseSweep } from '../../core/synth.js';

const SOUNDS = {
  /** A boing as the thing jumps out. */
  hop: () => voice(220, { dur: 0.35, vol: 0.1, attack: 0.01, to: 660, glide: 0.18 }),
  /** A bicycle bell: ring ring. */
  bell: () => { bell(1760, { dur: 0.35, vol: 0.06 }); bell(1760, { at: 0.22, dur: 0.5, vol: 0.06 }); },
  /** A tiny yodel: low-high, low-high. */
  yodel: () => [392, 784, 523, 1046, 392, 784].forEach((f, i) => voice(f, { at: i * 0.13, dur: 0.14, vol: 0.07, type: 'triangle', attack: 0.01 })),
  /** Soft rain. */
  rain: () => noiseSweep({ dur: 1.4, vol: 0.1, from: 2500, to: 1800, q: 0.6, swell: 0.3, cut: 4000 }),
  /** A splash in the sea. */
  splash: () => { noiseSweep({ dur: 0.45, vol: 0.16, from: 1800, to: 500, q: 0.8, swell: 0.15 }); voice(500, { at: 0.05, dur: 0.18, vol: 0.06, to: 900 }); },
  /** Something spins: a rising whirr. */
  spin: () => voice(300, { dur: 0.6, vol: 0.07, type: 'triangle', attack: 0.02, to: 900 }),
  /** Hooves: four quick knocks. */
  gallop: () => [0, 0.12, 0.3, 0.42].forEach((t, i) => voice(i % 2 ? 300 : 260, { at: t, dur: 0.07, vol: 0.08, type: 'triangle', attack: 0.004, to: 200 })),
  /** A merry little tune to dance to. */
  dance: () => [523, 659, 784, 659, 523, 784].forEach((f, i) => voice(f, { at: i * 0.12, dur: 0.12, vol: 0.06, type: 'triangle', attack: 0.006 })),
};
SOUNDS.beret = SOUNDS.dance;
SOUNDS.sail = SOUNDS.splash;
SOUNDS.float = () => voice(440, { dur: 0.8, vol: 0.06, attack: 0.1, to: 880 });
SOUNDS.shake = () => voice(110, { dur: 0.5, vol: 0.09, type: 'triangle', attack: 0.02, to: 80, cut: 600 });

/** The sound for a way of moving (geo-places.js `a`). */
export const funSound = (a) => (SOUNDS[a] || SOUNDS.hop)();
export const splash = () => SOUNDS.splash();
