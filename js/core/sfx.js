// The shared sound effects, synthesised with WebAudio: no audio files, works
// offline. Soft and round like a picture book: sine or low-passed triangle,
// gentle attacks, small pitch glides (building blocks in core/synth.js).
import { voice, bell, noiseSweep } from './synth.js';

export { audioContext, soundBus, soundCount, soundOut, stopAllSound, unlockAudio } from './audio-bus.js';

/** A small wooden mallet: the note, with a faint octave that fades first. */
function mallet(freq, { at = 0, dur = 0.3, vol = 0.12 } = {}) {
  voice(freq, { at, dur, vol, type: 'triangle', attack: 0.008, cut: freq * 2.5 });
  voice(freq * 2, { at, dur: dur * 0.4, vol: vol * 0.15, attack: 0.006 });
}

export const sfx = {
  /** Something was touched: a small round "tok". */
  tap: () => voice(640, { dur: 0.09, type: 'triangle', vol: 0.08, attack: 0.006, to: 580, cut: 1400 }),
  /** A bubble pop: a quick upward "bloop". */
  pop: () => voice(360, { dur: 0.14, vol: 0.09, attack: 0.005, to: 880, glide: 0.06 }),
  /** A card turns over. */
  flip: () => voice(420, { dur: 0.11, type: 'triangle', vol: 0.072, attack: 0.008, to: 620, cut: 1400 }),
  /** A piece lands in its place: a soft "plonk". */
  drop() {
    voice(330, { dur: 0.16, vol: 0.1, attack: 0.008, to: 440, glide: 0.05 });
    voice(165, { dur: 0.1, vol: 0.05, attack: 0.006 });
  },
  /** Right answer: three little mallet notes going up. */
  good() {
    [523.25, 659.25, 783.99].forEach((f, i) => mallet(f, { at: i * 0.09, dur: i === 2 ? 0.45 : 0.3, vol: 0.105 }));
  },
  /** Wrong answer: a gentle, friendly "uh-oh", never scary. */
  bad() {
    voice(330, { dur: 0.22, type: 'triangle', vol: 0.085, attack: 0.025, to: 318, cut: 800 });
    voice(262, { at: 0.17, dur: 0.32, type: 'triangle', vol: 0.085, attack: 0.03, to: 250, cut: 700 });
  },
  /** A star, a finished picture: a little tune that ends on a held note. */
  fanfare() {
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) =>
      mallet(f, { at: i * 0.12, dur: i === 5 ? 0.8 : 0.26, vol: 0.1 }));
    voice(261.63, { at: 0.6, dur: 0.9, vol: 0.04, attack: 0.06 });
  },
  /** One played note (xylophone, piano, songs): exact pitch and length. */
  note: (freq, dur = 0.5) => voice(freq, { dur, type: 'triangle', vol: 0.17, attack: 0.008, cut: freq * 2.5 }),
  /** The answer to a touch nothing else answered: a soft, low drop. */
  soft: () => voice(500, { dur: 0.1, vol: 0.06, attack: 0.008, to: 390 }),
  /** Something flies by: a breath of air that rises and falls away. */
  whoosh: (dur = 0.5) => noiseSweep({ dur, vol: 0.28, from: 350, to: 1800, q: 1.4, swell: 0.45, cut: 3000 }),
  /** A reward: a soft two-note bell. */
  chime() {
    bell(1046.5, { dur: 1.1, vol: 0.08 });
    bell(1567.98, { at: 0.13, dur: 1.3, vol: 0.06 });
  },
};

/** Do-re-mi… frequencies for the xylophone. */
export const SCALE = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5];
