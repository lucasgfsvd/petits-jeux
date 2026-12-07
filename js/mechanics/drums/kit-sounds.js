// Drum kit sounds synthesised with WebAudio (no recordings, works offline).
import { audioContext, soundOut } from '../../core/sfx.js';

function noise(ac, dur) {
  const buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buf;
  return src;
}

function env(ac, t, vol, dur) {
  const g = ac.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  g.connect(soundOut());
  return g;
}

function tone(ac, t, { type = 'sine', from, to, dur, vol }) {
  const o = ac.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  o.connect(env(ac, t, vol, dur));
  o.start(t);
  o.stop(t + dur + 0.02);
}

function hiss(ac, t, { type, freq, dur, vol, q = 1 }) {
  const n = noise(ac, dur);
  const f = ac.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  n.connect(f).connect(env(ac, t, vol, dur));
  n.start(t);
}

const KIT = {
  kick: (ac, t) => tone(ac, t, { from: 150, to: 45, dur: 0.45, vol: 0.9 }),
  snare: (ac, t) => { hiss(ac, t, { type: 'bandpass', freq: 1800, dur: 0.22, vol: 0.6 }); tone(ac, t, { type: 'triangle', from: 210, to: 160, dur: 0.12, vol: 0.4 }); },
  tom1: (ac, t) => tone(ac, t, { from: 280, to: 190, dur: 0.35, vol: 0.7 }),
  tom2: (ac, t) => tone(ac, t, { from: 170, to: 105, dur: 0.45, vol: 0.8 }),
  hihat: (ac, t) => hiss(ac, t, { type: 'highpass', freq: 7000, dur: 0.07, vol: 0.4 }),
  cymbal: (ac, t) => hiss(ac, t, { type: 'highpass', freq: 5000, dur: 1.3, vol: 0.35 }),
  cowbell: (ac, t) => { tone(ac, t, { type: 'square', from: 540, dur: 0.25, vol: 0.12 }); tone(ac, t, { type: 'square', from: 800, dur: 0.25, vol: 0.1 }); },
  clap: (ac, t) => [0, 0.012, 0.026].forEach((d) => hiss(ac, t + d, { type: 'bandpass', freq: 1400, dur: d === 0.026 ? 0.2 : 0.03, vol: 0.6, q: 2 })),
};

/** Play a pad's sound now (or `at` seconds from now). */
export function playPad(id, at = 0) {
  const ac = audioContext();
  if (!ac || !KIT[id]) return;
  KIT[id](ac, ac.currentTime + at);
}
