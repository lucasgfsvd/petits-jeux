// The little noises of "Chaud ou froid", soft and round like the rest of the
// app (core/synth.js, all through soundOut): chattering teeth when cold, a
// warm hum, a hiss of steam when burning, a giggle, a burp, a "pouah".
import { voice, noiseSweep } from '../../core/synth.js';

export const hcSound = {
  /** Cold: teeth chattering, six quick ticks. */
  chatter() {
    for (let i = 0; i < 6; i++) voice(1250 + (i % 2) * 180, { at: i * 0.065, dur: 0.045, type: 'triangle', vol: 0.05, attack: 0.003, cut: 2600 });
  },
  /** Tepid: one calm, mild note. */
  tepid: () => voice(520, { dur: 0.3, vol: 0.06, attack: 0.03, to: 560 }),
  /** Hot: a warm rising hum. */
  warm() {
    voice(392, { dur: 0.35, vol: 0.07, attack: 0.02, to: 660 });
    voice(196, { dur: 0.3, vol: 0.04, attack: 0.02, to: 330 });
  },
  /** Burning: a soft hiss of steam. */
  sizzle: () => noiseSweep({ dur: 0.7, vol: 0.14, from: 2600, to: 1500, q: 0.7, swell: 0.15, cut: 4200 }),
  /** A hidden animal laughs: hi hi hi. */
  giggle() {
    for (let i = 0; i < 4; i++) voice(880 - i * 55, { at: i * 0.14, dur: 0.11, vol: 0.08, attack: 0.01, to: 1040 - i * 55, glide: 0.05 });
  },
  /** The frog's burp: a low wobbling glide. */
  burp() {
    voice(150, { dur: 0.42, type: 'triangle', vol: 0.13, attack: 0.02, to: 85, cut: 420 });
    noiseSweep({ dur: 0.3, vol: 0.06, from: 220, to: 120, q: 2, swell: 0.2, cut: 600 });
  },
  /** The old sock: "pouah", a sliding sigh down. */
  pouah: () => voice(460, { dur: 0.45, type: 'triangle', vol: 0.08, attack: 0.02, to: 230, cut: 900 }),
};

/** The sound of each reading, from cold (0) to burning (3). */
export const bandSound = (band) => [hcSound.chatter, hcSound.tepid, hcSound.warm, hcSound.sizzle][band]();
