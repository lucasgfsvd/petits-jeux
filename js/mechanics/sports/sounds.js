// Sounds for the sports games, synthesised with WebAudio (offline):
// a kart engine that follows the speed, splashes, turbo, kicks, crowd cheers,
// a whistle, ball bounces, a swish and a rim clank.
import { audioContext, soundOut } from '../../core/sfx.js';

export function tone(freq, { at = 0, dur = 0.2, type = 'sine', vol = 0.12, to = null } = {}) {
  const ac = audioContext();
  if (!ac) return;
  const t = ac.currentTime + at;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(soundOut());
  o.start(t);
  o.stop(t + dur + 0.02);
}

let noiseBuf = null;
export function noise({ at = 0, dur = 0.4, vol = 0.2, type = 'bandpass', from = 800, to = 800, q = 1 } = {}) {
  const ac = audioContext();
  if (!ac) return;
  if (!noiseBuf) {
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = ac.currentTime + at;
  const src = ac.createBufferSource();
  src.buffer = noiseBuf;
  const f = ac.createBiquadFilter();
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.05, dur / 3));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(soundOut());
  src.start(t, Math.random());
  src.stop(t + dur + 0.05);
}

export const sports = {
  splash: () => noise({ dur: 0.5, vol: 0.35, from: 2500, to: 400, q: 0.8 }),
  boost: () => { tone(200, { dur: 0.6, type: 'sawtooth', to: 1200, vol: 0.08 }); noise({ dur: 0.6, from: 500, to: 4000, vol: 0.15 }); },
  ding: () => { tone(1318, { dur: 0.15, type: 'triangle' }); tone(1760, { at: 0.08, dur: 0.2, type: 'triangle' }); },
  bump: () => { tone(120, { dur: 0.18, type: 'triangle', vol: 0.11, to: 60 }); },
  beep: (go = false) => tone(go ? 880 : 440, { dur: go ? 0.6 : 0.25, type: 'triangle', vol: 0.09 }),
  kick: () => { tone(150, { dur: 0.12, type: 'sine', vol: 0.3, to: 50 }); noise({ dur: 0.08, vol: 0.15, from: 1500, to: 600 }); },
  cheer: () => {
    noise({ dur: 2.2, vol: 0.25, from: 600, to: 1400, q: 0.5 });
    for (let i = 0; i < 6; i++) tone(500 + Math.random() * 500, { at: 0.1 + i * 0.2, dur: 0.25, type: 'triangle', vol: 0.04 });
  },
  aww: () => tone(420, { dur: 0.7, type: 'triangle', vol: 0.08, to: 260 }),
  whistle: () => { tone(2100, { dur: 0.25, vol: 0.08 }); tone(2100, { at: 0.3, dur: 0.5, vol: 0.08 }); },
  bounce: () => tone(110, { dur: 0.15, type: 'sine', vol: 0.3, to: 70 }),
  swish: () => noise({ dur: 0.35, vol: 0.25, type: 'highpass', from: 2000, to: 6000 }),
  clank: () => { tone(620, { dur: 0.3, type: 'triangle', vol: 0.07 }); tone(910, { dur: 0.25, type: 'triangle', vol: 0.045 }); },
};

/** A continuous kart engine. set(speed 0…1.5) changes its pitch; stop() ends it. */
export function engine() {
  const ac = audioContext();
  if (!ac) return { set() {}, stop() {} };
  const o = ac.createOscillator();
  const lp = ac.createBiquadFilter();
  const g = ac.createGain();
  o.type = 'sawtooth';
  lp.type = 'lowpass';
  lp.frequency.value = 700;
  g.gain.value = 0.0001;
  g.gain.exponentialRampToValueAtTime(0.035, ac.currentTime + 0.3);
  o.connect(lp).connect(g).connect(soundOut());
  o.start();
  let on = true;
  return {
    set(speed) {
      if (on) o.frequency.setTargetAtTime(55 + speed * 110, ac.currentTime, 0.08);
    },
    stop() {
      if (!on) return;
      on = false;
      g.gain.setTargetAtTime(0.0001, ac.currentTime, 0.1);
      o.stop(ac.currentTime + 0.5);
    },
  };
}
