// Sounds of the jump-and-run, synthesised with WebAudio (offline), all on
// the shared bus (soundOut) so closing the game silences them.
import { audioContext, soundOut } from '../../core/sfx.js';

function tone(freq, { at = 0, dur = 0.15, type = 'triangle', vol = 0.12, to = null } = {}) {
  const ac = audioContext();
  const out = soundOut();
  if (!ac || !out) return;
  const t = ac.currentTime + at;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const jumpSfx = {
  jump: () => tone(330, { dur: 0.16, type: 'triangle', vol: 0.07, to: 700 }),
  star: () => { tone(1175, { dur: 0.08 }); tone(1568, { at: 0.06, dur: 0.16 }); },
  box: () => tone(150, { dur: 0.12, type: 'triangle', vol: 0.09, to: 90 }),
  pop: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, { at: i * 0.06, dur: 0.14, vol: 0.1 })),
  boing: () => { tone(260, { dur: 0.12, type: 'sine', vol: 0.25, to: 520 }); tone(520, { at: 0.11, dur: 0.22, type: 'sine', vol: 0.2, to: 200 }); },
  bump: () => tone(300, { dur: 0.25, type: 'sine', vol: 0.15, to: 180 }),
  spring: () => tone(200, { dur: 0.4, type: 'sine', vol: 0.2, to: 1100 }),
  cloud: () => tone(600, { dur: 0.6, type: 'sine', vol: 0.08, to: 1200 }),
};
