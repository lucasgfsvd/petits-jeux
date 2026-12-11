// The parent's funny soft sounds, one per silly face (and the hmm, the
// giggle, the gift flying over). Built from core/synth.js, so everything goes
// to soundOut() and stops when the game is closed.
import { voice, bell, noiseSweep } from '../../core/synth.js';

export const apSfx = {
  /** Crossed eyes: a wobbly boing. */
  boing() {
    voice(260, { dur: 0.3, vol: 0.13, to: 820, glide: 0.18 });
    voice(820, { at: 0.3, dur: 0.45, vol: 0.11, to: 240 });
    voice(240, { at: 0.75, dur: 0.3, vol: 0.08, to: 520 });
  },
  /** Tongue out: a soft raspberry, brrrt. */
  raspberry() {
    for (let i = 0; i < 14; i++) voice(118 + (i % 2) * 22, { at: i * 0.045, dur: 0.06, type: 'triangle', vol: 0.12, attack: 0.004, cut: 520 });
  },
  /** Cheeks filling with air, then pff! */
  inflate() {
    voice(180, { dur: 1.0, vol: 0.09, attack: 0.3, to: 520, type: 'triangle', cut: 900 });
  },
  pff() {
    noiseSweep({ dur: 0.35, vol: 0.22, from: 1600, to: 400, swell: 0.1 });
    voice(700, { dur: 0.12, vol: 0.08, to: 300 });
  },
  /** Wiggling eyebrows: doo-dee-doo-dee. */
  wiggle() {
    [660, 880, 660, 880, 660, 990].forEach((f, i) => voice(f, { at: i * 0.17, dur: 0.14, vol: 0.09, type: 'triangle' }));
  },
  /** The giant surprised mouth: oooh! */
  ooh() {
    voice(300, { dur: 1.1, vol: 0.13, attack: 0.08, to: 640, glide: 0.5 });
    voice(450, { dur: 1.0, vol: 0.05, attack: 0.1, to: 960, glide: 0.5 });
  },
  /** The wobbly nose: honk honk. */
  honk() {
    [0, 0.32, 0.64].forEach((at) => voice(240, { at, dur: 0.22, type: 'triangle', vol: 0.15, attack: 0.01, to: 220, cut: 900 }));
  },
  /** Before the sneeze: ah… ah… ah… */
  ah() {
    [440, 520, 620].forEach((f, i) => voice(f, { at: i * 0.38, dur: 0.3, vol: 0.09, attack: 0.05, to: f * 1.08 }));
  },
  /** …tchoum! */
  achoo() {
    noiseSweep({ dur: 0.45, vol: 0.3, from: 2400, to: 500, swell: 0.08, q: 0.8 });
    voice(520, { dur: 0.25, vol: 0.07, to: 260 });
  },
  /** Hmm? (the magic word is missing) */
  hmm() {
    voice(330, { dur: 0.35, type: 'triangle', vol: 0.11, attack: 0.04, to: 350 });
    voice(392, { at: 0.38, dur: 0.5, type: 'triangle', vol: 0.11, attack: 0.04, to: 494 });
  },
  /** A little giggle. */
  giggle() {
    [880, 784, 880, 698].forEach((f, i) => voice(f, { at: i * 0.11, dur: 0.1, vol: 0.08 }));
  },
  /** The gift flies over and lands. */
  fly() {
    noiseSweep({ dur: 0.5, vol: 0.2, from: 350, to: 1800, q: 1.4, swell: 0.45, cut: 3000 });
    voice(330, { at: 0.55, dur: 0.16, vol: 0.1, to: 440, glide: 0.05 });
  },
  /** De rien! A warm two-note bell. */
  love() {
    bell(784, { dur: 1.1, vol: 0.08 });
    bell(1175, { at: 0.15, dur: 1.3, vol: 0.06 });
  },
};
