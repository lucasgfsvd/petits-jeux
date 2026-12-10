// Building blocks for soft, round synthesised sounds (picture book, not arcade):
// a voice (sine or low-passed triangle, gentle attack, smooth decay, optional
// pitch glide), a small bell, and a filtered noise sweep. All go to soundOut().
import { audioContext, soundOut } from './audio-bus.js';

const SILENT = 0.0001;

/** Rise to vol in `attack` seconds, then fade away by `dur`. */
function envelope(g, t, attack, dur, vol) {
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(SILENT, t + dur);
}

function lowpass(ac, freq) {
  const f = ac.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = freq;
  f.Q.value = 0.5; // no resonant peak
  return f;
}

/**
 * One soft note. `to` glides the pitch there over `glide` seconds (whole note
 * by default); a triangle is low-passed at `cut` (3 × its pitch unless given).
 */
export function voice(freq, { at = 0, dur = 0.2, type = 'sine', vol = 0.12, attack = 0.01, to = 0, glide = dur, cut = 0 } = {}) {
  const out = soundOut();
  if (!out) return;
  const ac = audioContext();
  const t = ac.currentTime + at;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + glide);
  envelope(g, t, attack, dur, vol);
  const filter = cut || (type === 'sine' ? 0 : Math.min(6000, freq * 3));
  (filter ? o.connect(lowpass(ac, filter)) : o).connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.03);
}

/** A soft bell: the note, plus a quiet octave and a bell partial that fade first. */
export function bell(freq, { at = 0, dur = 1.2, vol = 0.1 } = {}) {
  voice(freq, { at, dur, vol, attack: 0.004 });
  voice(freq * 2, { at, dur: dur * 0.55, vol: vol * 0.22, attack: 0.004 });
  voice(freq * 2.76, { at, dur: dur * 0.3, vol: vol * 0.1, attack: 0.004 });
}

let noiseBuf = null;
function noiseBuffer(ac) {
  if (noiseBuf?.sampleRate === ac.sampleRate) return noiseBuf;
  noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noiseBuf;
}

/**
 * Filtered noise whose band sweeps from `from` to `to` Hz; it swells for
 * `swell` of its length, then fades. A low-pass at `cut` keeps it soft.
 */
export function noiseSweep({ at = 0, dur = 0.4, vol = 0.12, from = 400, to = 1600, q = 1, swell = 0.4, cut = 3500 } = {}) {
  const out = soundOut();
  if (!out) return;
  const ac = audioContext();
  const t = ac.currentTime + at;
  const src = ac.createBufferSource();
  src.buffer = noiseBuffer(ac);
  src.loop = true;
  const band = ac.createBiquadFilter();
  band.type = 'bandpass';
  band.Q.value = q;
  band.frequency.setValueAtTime(from, t);
  band.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = ac.createGain();
  envelope(g, t, dur * swell, dur, vol);
  src.connect(band).connect(lowpass(ac, cut)).connect(g).connect(out);
  src.start(t, Math.random() * 0.5);
  src.stop(t + dur + 0.03);
}
