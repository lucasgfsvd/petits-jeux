// Dinosaur voices synthesised with WebAudio: a deep roar, a grunt, a hum, a screech.
import { audioContext, soundOut } from '../../core/sfx.js';

function voice({ type = 'sawtooth', from, to, dur, vol = 0.2, at = 0, wobble = 0 }) {
  const ac = audioContext();
  if (!ac) return;
  const t = ac.currentTime + at;
  const o = ac.createOscillator();
  const f = ac.createBiquadFilter();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + dur);
  if (wobble) {
    const lfo = ac.createOscillator();
    const d = ac.createGain();
    lfo.frequency.value = wobble;
    d.gain.value = from * 0.08;
    lfo.connect(d).connect(o.frequency);
    lfo.start(t);
    lfo.stop(t + dur);
  }
  f.type = 'lowpass';
  f.frequency.value = Math.max(600, from * 4);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.08);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(f).connect(g).connect(soundOut());
  o.start(t);
  o.stop(t + dur + 0.05);
}

const ROARS = {
  deep: () => { voice({ from: 140, to: 55, dur: 1.3, wobble: 18 }); voice({ type: 'square', from: 90, to: 40, dur: 1.3, vol: 0.08 }); },
  grunt: () => { voice({ from: 160, to: 90, dur: 0.35 }); voice({ from: 150, to: 80, dur: 0.4, at: 0.45 }); },
  hum: () => voice({ type: 'triangle', from: 110, to: 70, dur: 1.4, vol: 0.25, wobble: 6 }),
  screech: () => { voice({ type: 'square', from: 900, to: 1600, dur: 0.4, vol: 0.08 }); voice({ type: 'square', from: 1500, to: 700, dur: 0.6, at: 0.4, vol: 0.08 }); },
};

export const roar = (kind) => (ROARS[kind] || ROARS.deep)();
