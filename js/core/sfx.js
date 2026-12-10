// Sound effects synthesised with WebAudio: no audio files, works offline.
let ac = null;

/** The shared AudioContext (null until the first tap unlocks it). */
export const audioContext = () => ac;

// Every sound goes through one bus. Closing a game cuts the bus (stopAllSound),
// which silences at once everything that game scheduled, songs and engines
// included, so nothing leaks into the next game.
let bus = null;

let started = 0;
/** How many sounds were started so far (core/touch-feedback.js: did a touch get an answer?). */
export const soundCount = () => started;

/** Where a sound connects instead of ac.destination. */
export function soundOut() {
  started += 1;
  if (!ac) return null;
  if (!bus) { bus = ac.createGain(); bus.connect(ac.destination); }
  return bus;
}

/** The bus now in use (null after stopAllSound), without counting a sound (core/music.js). */
export const soundBus = () => bus;

/** Silence everything playing or scheduled now (a game was closed). */
export function stopAllSound() {
  if (!bus) return;
  try { bus.disconnect(); } catch { /* already gone */ }
  bus = null;
}

export function unlockAudio() {
  try {
    ac ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
  } catch { ac = null; }
}

function tone(freq, { dur = 0.15, type = 'sine', at = 0, vol = 0.18, slide = 0 } = {}) {
  const out = soundOut();
  if (!out) return;
  const t = ac.currentTime + at;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(out);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  tap: () => tone(660, { dur: 0.06, type: 'triangle', vol: 0.12 }),
  pop: () => tone(900, { dur: 0.12, type: 'square', vol: 0.08, slide: -600 }),
  flip: () => tone(440, { dur: 0.08, type: 'triangle', vol: 0.1, slide: 200 }),
  drop: () => tone(330, { dur: 0.1, type: 'sine', vol: 0.15, slide: 160 }),
  good() {
    [523, 659, 784].forEach((f, i) => tone(f, { dur: 0.16, type: 'triangle', at: i * 0.09 }));
  },
  bad() {
    tone(260, { dur: 0.16, type: 'sine', vol: 0.12, slide: -60 });
    tone(200, { dur: 0.2, type: 'sine', vol: 0.12, at: 0.14, slide: -40 });
  },
  fanfare() {
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) =>
      tone(f, { dur: i === 5 ? 0.5 : 0.14, type: 'triangle', at: i * 0.12, vol: 0.16 }));
  },
  note: (freq, dur = 0.5) => tone(freq, { dur, type: 'triangle', vol: 0.2 }),
  /** The answer to a touch nothing else answered: a soft, low drop. */
  soft: () => tone(520, { dur: 0.09, type: 'sine', vol: 0.07, slide: -140 }),
};

/** Do-re-mi… frequencies for the xylophone. */
export const SCALE = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5];
