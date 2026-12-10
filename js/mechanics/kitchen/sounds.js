// Kitchen sounds: the service bell, munching, a plop, and the customer's
// boing (a silly plate) and hmm? (a bit more, please).
import { audioContext, soundOut } from '../../core/sfx.js';

function tone(f, at, dur, vol, type = 'sine') {
  const ac = audioContext();
  if (!ac) return;
  const t = ac.currentTime + at;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.005); // a soft start, no click
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(soundOut());
  o.start(t);
  o.stop(t + dur + 0.05);
}

function slide(f1, f2, at, dur, vol) {
  const ac = audioContext();
  if (!ac) return;
  const t = ac.currentTime + at;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(f1, t);
  o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.005); // a soft start, no click
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.05);
  o.connect(g).connect(soundOut());
  o.start(t);
  o.stop(t + dur + 0.1);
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
  boing() { slide(300, 900, 0, 0.25, 0.16); slide(900, 220, 0.27, 0.4, 0.14); slide(220, 660, 0.7, 0.3, 0.1); },
  hmm() { tone(392, 0, 0.3, 0.12, 'triangle'); tone(523, 0.3, 0.45, 0.12, 'triangle'); },
  plop() { tone(380, 0, 0.12, 0.15, 'triangle'); tone(560, 0.04, 0.1, 0.08, 'triangle'); },
};
