// The balloon pop: a sharp burst of noise (the rubber tearing) over a low
// thump, synthesised on the shared sound bus. size < 1 = a smaller, higher pop.
import { audioContext, soundOut } from '../../core/sfx.js';

let noise = null;

function noiseBuffer(ac) {
  if (noise) return noise;
  const len = Math.floor(ac.sampleRate * 0.18);
  noise = ac.createBuffer(1, len, ac.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
  return noise;
}

export function popSound(size = 1) {
  const ac = audioContext();
  const out = soundOut();
  if (!ac || !out) return;
  const t = ac.currentTime;
  const src = ac.createBufferSource();
  src.buffer = noiseBuffer(ac);
  src.playbackRate.value = 1 / Math.max(0.5, size);
  const bp = ac.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 1500 / Math.max(0.6, size);
  bp.Q.value = 0.7;
  const ng = ac.createGain();
  ng.gain.value = 0.9 * Math.min(1.3, size);
  src.connect(bp).connect(ng).connect(out);
  src.start(t);

  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(220 / size, t);
  o.frequency.exponentialRampToValueAtTime(55, t + 0.14);
  g.gain.setValueAtTime(0.35 * Math.min(1.3, size), t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + 0.18);
}

/** The rubber squeak of a giant balloon being squeezed (taps 1 and 2). */
export function squeak(n = 1) {
  const ac = audioContext();
  const out = soundOut();
  if (!ac || !out) return;
  const t = ac.currentTime;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(300 + n * 120, t);
  o.frequency.exponentialRampToValueAtTime(700 + n * 200, t + 0.16);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.05, t + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + 0.22);
}
