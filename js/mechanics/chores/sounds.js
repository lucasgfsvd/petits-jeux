// Chore sounds: water, scrubbing, sweeping, a sticker ding, munching.
// Everything goes through soundOut() so closing the game silences it.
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
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.005); // a soft start, no click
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
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / d.length);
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

export const choreSfx = {
  drip() { tone(900 + Math.random() * 500, 0, 0.08, 0.06, 'sine', -500); },
  pour() { noise(0, 0.25, 0.25, 2200, 'bandpass'); },
  splash() { noise(0, 0.9, 0.35, 1800, 'bandpass'); noise(0.1, 0.7, 0.2, 900); },
  scrub() { noise(0, 0.1, 0.25, 3500, 'highpass'); },
  sweep() { noise(0, 0.18, 0.3, 1500, 'bandpass'); },
  poof() { noise(0, 0.3, 0.3, 600); tone(700, 0.05, 0.2, 0.08, 'triangle', 400); },
  plop() { tone(380, 0, 0.12, 0.15, 'triangle'); tone(560, 0.04, 0.1, 0.08, 'triangle'); },
  munch() { noise(0, 0.12, 0.5, 900); noise(0.15, 0.1, 0.4, 700); noise(0.32, 0.1, 0.4, 800); },
  shake() { noise(0, 0.08, 0.3, 4000, 'highpass'); noise(0.1, 0.08, 0.3, 4000, 'highpass'); },
  bloom() { [784, 988, 1175].forEach((f, i) => tone(f, i * 0.07, 0.25, 0.1, 'triangle')); },
  ding() { tone(1568, 0, 0.9, 0.14); tone(2093, 0.12, 0.8, 0.1); },
  door() { tone(220, 0, 0.12, 0.1, 'triangle', -80); },
};
