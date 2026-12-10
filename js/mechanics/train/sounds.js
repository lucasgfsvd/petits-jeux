// Train sounds, synthesised: the whistle, the chug of the engine, a track
// piece clicking in, the brakes, a rider hopping off. Everything goes through
// soundOut() so closing the game silences it.
import { audioContext, soundOut } from '../../core/sfx.js';

function tone(f, at, dur, vol, type = 'sine', slide = 0) {
  const ac = audioContext();
  const out = soundOut();
  if (!ac || !out) return;
  const t = ac.currentTime + at;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function noise(at, dur, vol, freq, type = 'lowpass') {
  const ac = audioContext();
  const out = soundOut();
  if (!ac || !out) return;
  const t = ac.currentTime + at;
  const buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const f = ac.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  const g = ac.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(out);
  src.start(t);
}

export const trainSfx = {
  /** Two toots of a two-note whistle. */
  whistle() {
    for (const at of [0, 0.5]) { tone(740, at, 0.42, 0.09, 'triangle'); tone(932, at, 0.42, 0.07, 'triangle'); }
  },
  chug() { noise(0, 0.12, 0.35, 700); },
  clack() { tone(1200, 0, 0.05, 0.09, 'triangle'); tone(500, 0.04, 0.12, 0.12, 'triangle'); },
  brake() { noise(0, 0.6, 0.25, 3000, 'highpass'); },
  hop() { tone(500, 0, 0.18, 0.12, 'sine', 500); },
};
