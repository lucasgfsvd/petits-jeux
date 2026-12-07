// Kitchen sounds: the service bell, munching, a sizzle.
import { audioContext, soundOut } from '../../core/sfx.js';

function tone(f, at, dur, vol, type = 'sine') {
  const ac = audioContext();
  if (!ac) return;
  const t = ac.currentTime + at;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(soundOut());
  o.start(t);
  o.stop(t + dur + 0.05);
}

function noise(at, dur, vol, lp) {
  const ac = audioContext();
  if (!ac) return;
  const t = ac.currentTime + at;
  const buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const f = ac.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = lp;
  const g = ac.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(soundOut());
  src.start(t);
}

export const kitchenSfx = {
  bell() { tone(1568, 0, 1.2, 0.18); tone(2349, 0, 0.9, 0.06); tone(1568, 0.25, 1.0, 0.12); },
  munch(at = 0) { noise(at, 0.12, 0.5, 900); noise(at + 0.15, 0.1, 0.4, 700); },
  plop() { tone(380, 0, 0.12, 0.15, 'triangle'); tone(560, 0.04, 0.1, 0.08, 'triangle'); },
};
