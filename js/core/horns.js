// Vehicle sounds synthesised with WebAudio: horns, sirens, a bell, a whistle,
// engines and whooshes. hornFor(vehicleId) returns the sound for a vehicle.
import { audioContext } from './sfx.js';

function osc(freq, { at = 0, dur = 0.3, type = 'square', vol = 0.12, to = null } = {}) {
  const ac = audioContext();
  if (!ac) return;
  const t = ac.currentTime + at;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.linearRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.setValueAtTime(vol, t + dur - 0.05);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ac.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise({ at = 0, dur = 1, vol = 0.25, from = 400, to = 2000, wobble = 0 } = {}) {
  const ac = audioContext();
  if (!ac) return;
  const t = ac.currentTime + at;
  const buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buf;
  const f = ac.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = 1.2;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  if (wobble) { // helicopter blades: chop the noise on and off
    const lfo = ac.createOscillator();
    const depth = ac.createGain();
    lfo.frequency.value = wobble;
    depth.gain.value = vol;
    lfo.connect(depth).connect(g.gain);
    lfo.start(t);
    lfo.stop(t + dur);
  }
  src.connect(f).connect(g).connect(ac.destination);
  src.start(t);
}

const two = (f1, f2) => { osc(f1, { dur: 0.22 }); osc(f2, { dur: 0.22, vol: 0.08 }); };

const SOUNDS = {
  beep: () => { two(420, 525); osc(420, { at: 0.3, dur: 0.35 }); osc(525, { at: 0.3, dur: 0.35, vol: 0.08 }); },
  honk: () => { osc(220, { dur: 0.6, type: 'sawtooth', vol: 0.1 }); osc(277, { dur: 0.6, type: 'sawtooth', vol: 0.08 }); },
  siren: () => { for (let i = 0; i < 4; i++) osc(i % 2 ? 660 : 880, { at: i * 0.4, dur: 0.4, type: 'triangle', vol: 0.14 }); },
  wail: () => { osc(600, { dur: 0.8, type: 'triangle', to: 1200, vol: 0.14 }); osc(1200, { at: 0.8, dur: 0.8, type: 'triangle', to: 600, vol: 0.14 }); },
  bell: () => { [0, 0.25].forEach((at) => { osc(1760, { at, dur: 0.4, type: 'sine', vol: 0.15 }); osc(2637, { at, dur: 0.3, type: 'sine', vol: 0.05 }); }); },
  whistle: () => { noise({ dur: 0.3, from: 300, to: 600, vol: 0.3 }); noise({ at: 0.35, dur: 0.3, from: 300, to: 600, vol: 0.3 }); osc(740, { at: 0.75, dur: 0.7, type: 'sine', vol: 0.12 }); osc(932, { at: 0.75, dur: 0.7, type: 'sine', vol: 0.08 }); },
  vroom: () => { osc(70, { dur: 0.9, type: 'sawtooth', to: 220, vol: 0.12 }); osc(140, { dur: 0.9, type: 'square', to: 330, vol: 0.05 }); },
  putt: () => { for (let i = 0; i < 6; i++) osc(65, { at: i * 0.14, dur: 0.09, type: 'square', vol: 0.15 }); },
  foghorn: () => { osc(110, { dur: 1.2, type: 'sawtooth', vol: 0.12 }); osc(112, { dur: 1.2, type: 'sawtooth', vol: 0.1 }); },
  whoosh: () => noise({ dur: 1.4, from: 300, to: 3000, vol: 0.35 }),
  rocket: () => { noise({ dur: 1.8, from: 150, to: 900, vol: 0.4 }); osc(90, { dur: 1.6, type: 'sawtooth', to: 400, vol: 0.06 }); },
  chop: () => noise({ dur: 1.4, from: 500, to: 500, vol: 0.3, wobble: 12 }),
  ring: () => { osc(988, { dur: 0.12, type: 'square', vol: 0.06 }); osc(988, { at: 0.18, dur: 0.12, type: 'square', vol: 0.06 }); },
};

const BY_VEHICLE = {
  car: 'beep', taxi: 'beep', bus: 'honk', truck: 'honk', firetruck: 'siren', police: 'wail', ambulance: 'siren',
  tractor: 'putt', motorbike: 'vroom', bike: 'bell', scooter: 'ring', train: 'whistle', plane: 'whoosh',
  helicopter: 'chop', rocket: 'rocket', boat: 'foghorn',
};

// How long each sound lasts (s), so the name is said after it.
const DURATION = { beep: 0.65, honk: 0.6, siren: 1.6, wail: 1.6, bell: 0.65, whistle: 1.45, vroom: 0.9,
  putt: 0.85, foghorn: 1.2, whoosh: 1.4, rocket: 1.8, chop: 1.4, ring: 0.3 };

/** Play the vehicle's own sound (a plain beep for anything unknown); returns its length in ms. */
export function honk(vehicleId) {
  const name = SOUNDS[BY_VEHICLE[vehicleId]] ? BY_VEHICLE[vehicleId] : 'beep';
  SOUNDS[name]();
  return DURATION[name] * 1000;
}
