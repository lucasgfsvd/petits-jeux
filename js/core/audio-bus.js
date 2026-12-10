// The shared AudioContext and the one bus every sound goes through.
// Closing a game cuts the bus (stopAllSound), which silences at once everything
// that game scheduled, songs and engines included, so nothing leaks into the
// next game. Behind the bus a gentle limiter keeps several sounds at once from
// clipping; it stays in place when the bus is cut.
let ac = null;
let bus = null;
let limiter = null;
let started = 0;

/** The shared AudioContext (null until the first tap unlocks it). */
export const audioContext = () => ac;

/** How many sounds were started so far (core/touch-feedback.js: did a touch get an answer?). */
export const soundCount = () => started;

// A soft limiter: below 0.5 a sound passes untouched; above, peaks bend
// smoothly towards 0.95 instead of clipping. A curve has no state, so (unlike
// a compressor, which ducks the first sound while it settles) the very first
// tap is at full level. The pre-gain lets the curve take inputs up to 2.
const KNEE = 0.5;
const ROOM = 0.45;
function makeLimiter() {
  const pre = ac.createGain();
  pre.gain.value = 0.5;
  const shaper = ac.createWaveShaper();
  const n = 4097;
  shaper.curve = Float32Array.from({ length: n }, (_, i) => {
    const x = ((i / (n - 1)) * 2 - 1) * 2; // the real input level, -2…2
    const a = Math.abs(x);
    return a <= KNEE ? x : Math.sign(x) * (KNEE + ROOM * Math.tanh((a - KNEE) / ROOM));
  });
  pre.connect(shaper).connect(ac.destination);
  return pre;
}

/** Where a sound connects instead of ac.destination. */
export function soundOut() {
  started += 1;
  if (!ac) return null;
  limiter ??= makeLimiter();
  if (!bus) { bus = ac.createGain(); bus.connect(limiter); }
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
