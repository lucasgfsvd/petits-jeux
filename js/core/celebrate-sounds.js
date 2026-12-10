// The celebrations' own sounds (js/core/celebrations/), made in code — no
// audio files — and sent through soundOut() like every other sound, so
// closing a game cuts them. Each takes `at`: seconds from now.
import { audioContext, soundOut } from './sfx.js';

let noiseBuf = null;

function out() {
  const bus = soundOut();
  const ac = audioContext();
  return bus && ac ? { ac, bus } : null;
}

function noise(ac) {
  if (!noiseBuf || noiseBuf.sampleRate !== ac.sampleRate) {
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return noiseBuf;
}

function envelope(g, t, dur, vol, attack) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
}

/** A tone, gliding from `freq` to `to` when given. */
function tone(freq, { at = 0, dur = 0.2, type = 'sine', vol = 0.1, to = 0, attack = 0.01 } = {}) {
  const o = out();
  if (!o) return;
  const { ac, bus } = o;
  const t = ac.currentTime + at;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  envelope(g, t, dur, vol, attack);
  osc.connect(g).connect(bus);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

/** Filtered noise: pops, booms, crackles, a rocket's roar. */
function hiss({ at = 0, dur = 0.2, vol = 0.1, kind = 'lowpass', f = 800, to = 0, attack = 0.005 } = {}) {
  const o = out();
  if (!o) return;
  const { ac, bus } = o;
  const t = ac.currentTime + at;
  const src = ac.createBufferSource();
  src.buffer = noise(ac);
  src.loop = true;
  const filt = ac.createBiquadFilter();
  filt.type = kind;
  filt.frequency.setValueAtTime(f, t);
  if (to) filt.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = ac.createGain();
  envelope(g, t, dur, vol, attack);
  src.connect(filt).connect(g).connect(bus);
  src.start(t, Math.random() * 0.5);
  src.stop(t + dur + 0.05);
}

const PENTA = [784, 880, 1047, 1175, 1319, 1568, 1760];

export const cheer = {
  /** A balloon let go: a soft rising hum. */
  rise: (at = 0) => tone(300, { at, dur: 0.9, vol: 0.05, to: 620, attack: 0.15 }),
  /** A balloon bursting on its own. */
  pop(at = 0) {
    hiss({ at, dur: 0.08, vol: 0.28, kind: 'highpass', f: 1200 });
    tone(520, { at, dur: 0.07, type: 'triangle', vol: 0.08, to: 180 });
  },
  /** A firework going up. */
  whistle: (at = 0) => tone(650, { at, dur: 0.5, vol: 0.04, to: 1500, attack: 0.05 }),
  /** A firework bursting, then crackling. */
  boom(at = 0, soft = false) {
    hiss({ at, dur: soft ? 0.5 : 0.7, vol: soft ? 0.12 : 0.3, f: 700, to: 90 });
    const n = soft ? 2 : 6;
    for (let i = 0; i < n; i++) hiss({ at: at + 0.15 + Math.random() * 0.5, dur: 0.03, vol: 0.08, kind: 'highpass', f: 3000 });
  },
  /** The fox's little dance tune, `beat` seconds a step (8 steps). */
  dance(beat = 0.32) {
    const tune = [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1047, 784, 1047, 1047, 1047];
    const bass = [131, 196, 147, 196, 131, 196, 175, 131];
    tune.forEach((f, i) => tone(f, { at: i * beat * 0.5 + 0.02, dur: beat * 0.42, type: 'square', vol: 0.03 }));
    bass.forEach((f, i) => tone(f, { at: i * beat, dur: beat * 0.8, type: 'triangle', vol: 0.12 }));
    for (let i = 0; i < 8; i++) hiss({ at: i * beat + beat / 2, dur: 0.05, vol: 0.05, kind: 'highpass', f: 5000 });
  },
  /** A sticker landing: a little bell, higher or lower. */
  plink(at = 0) {
    const f = PENTA[Math.floor(Math.random() * PENTA.length)];
    tone(f, { at, dur: 0.3, vol: 0.06 });
    tone(f * 2, { at, dur: 0.15, vol: 0.02 });
  },
  /** The rocket: engines rumble, then the roar climbs away. */
  rocket(dur = 2.2, soft = false) {
    hiss({ dur: 0.5, vol: soft ? 0.05 : 0.1, f: 160, attack: 0.2 });
    hiss({ at: 0.45, dur, vol: soft ? 0.08 : 0.2, f: 300, to: 1400, attack: 0.15 });
    tone(140, { at: 0.45, dur: dur * 0.8, type: 'sawtooth', vol: soft ? 0.015 : 0.03, to: 520, attack: 0.2 });
  },
};
