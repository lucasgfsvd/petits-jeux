// The play-along song: "Frère Jacques" (traditional, public domain — known in
// Japan as the same tune), played on a soft synth, with a drum pattern that
// tells the child which pad to tap on each beat.
import { audioContext, soundOut } from '../../core/sfx.js';

const N = { G3: 196, C: 261.63, D: 293.66, E: 329.63, F: 349.23, G: 392, A: 440 };
const BAR = {
  a: [['C', 1], ['D', 1], ['E', 1], ['C', 1]],
  b: [['E', 1], ['F', 1], ['G', 2]],
  c: [['G', 0.5], ['A', 0.5], ['G', 0.5], ['F', 0.5], ['E', 1], ['C', 1]],
  d: [['C', 1], ['G3', 1], ['C', 2]],
};
const MELODY = ['a', 'a', 'b', 'b', 'c', 'c', 'd', 'd'].flatMap((k) => BAR[k]);

// One pad per beat (32 beats): kick/snare, toms in the busy bars, cymbal to end.
export const PATTERN = [
  ...Array(16).fill(0).map((_, i) => (i % 2 ? 'snare' : 'kick')),
  ...['tom1', 'tom2', 'tom1', 'tom2', 'tom1', 'tom2', 'tom1', 'tom2'],
  ...['kick', 'snare', 'kick', 'clap', 'kick', 'snare', 'kick', 'cymbal'],
];

const BEAT = 60 / 100; // 100 beats per minute

function note(ac, out, t, freq, dur) {
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = 'triangle';
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.18, t + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.95);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur);
}

/**
 * Start the song. onBeat(i, padId, beatMs) is called on every beat; the
 * promise resolves at the end. stop() ends it early.
 */
export function playSong(onBeat) {
  const ac = audioContext();
  const timers = [];
  let stopped = false;
  const out = ac ? ac.createGain() : null; // silenced by stop()
  if (ac) {
    out.connect(soundOut());
    let t = ac.currentTime + 0.3;
    for (const [n, beats] of MELODY) {
      note(ac, out, t, N[n], beats * BEAT);
      t += beats * BEAT;
    }
  }
  const done = new Promise((resolve) => {
    PATTERN.forEach((pad, i) => timers.push(setTimeout(() => { if (!stopped) onBeat(i, pad, BEAT * 1000); }, 300 + i * BEAT * 1000)));
    timers.push(setTimeout(resolve, 300 + PATTERN.length * BEAT * 1000 + 400));
  });
  return { done, beats: PATTERN.length, stop: () => { stopped = true; timers.forEach(clearTimeout); out?.disconnect(); } };
}
