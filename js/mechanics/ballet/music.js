// A tiny synthesised step sequencer (WebAudio): a looping melody, bass,
// chords and drums, no audio files. Used by the ballet and the dress-up stage.
// startMusic(ctx, song) → stop(). It also stops by itself when the game exits.
import { audioContext, soundOut } from '../../core/sfx.js';

const freq = (m) => 440 * 2 ** ((m - 69) / 12);

function voice(ac, out, m, t, dur, type, vol) {
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq(m), t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function noiseHit(ac, out, t, dur, vol, hp) {
  const buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buf;
  const f = ac.createBiquadFilter();
  f.type = 'highpass';
  f.frequency.value = hp;
  const g = ac.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(out);
  src.start(t);
}

function kick(ac, out, t) {
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.frequency.setValueAtTime(150, t);
  o.frequency.exponentialRampToValueAtTime(45, t + 0.15);
  g.gain.setValueAtTime(0.5, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + 0.25);
}

/**
 * song: { bpm, stepsPerBeat, lead: [midi|null…], bass: [midi|null…],
 *   chords?: [[midi…]|null…], drums?: { kick: 'x...', snare: '....', hat: 'x.x.' },
 *   leadType, leadVol }
 * All arrays loop independently (step = one note slot).
 */
export function startMusic(ctx, song) {
  const ac = audioContext();
  if (!ac) return () => {};
  const out = ac.createGain();
  out.gain.value = song.volume ?? 0.8;
  out.connect(soundOut());
  const stepDur = 60 / song.bpm / (song.stepsPerBeat || 2);
  let step = 0;
  let next = ac.currentTime + 0.1;
  let stopped = false;

  const at = (arr, i) => (arr && arr.length ? arr[i % arr.length] : null);
  const hit = (pattern, i) => !!pattern && pattern[i % pattern.length] === 'x';

  function schedule() {
    while (next < ac.currentTime + 0.25) {
      const lead = at(song.lead, step);
      if (lead) voice(ac, out, lead, next, stepDur * (song.leadLen || 1.6), song.leadType || 'triangle', song.leadVol || 0.12);
      const bass = at(song.bass, step);
      if (bass) voice(ac, out, bass, next, stepDur * 1.8, song.bassType || 'sine', song.bassVol || 0.18);
      const chord = at(song.chords, step);
      if (chord) chord.forEach((m) => voice(ac, out, m, next, stepDur * 1.5, 'sine', 0.05));
      const d = song.drums;
      if (d) {
        if (hit(d.kick, step)) kick(ac, out, next);
        if (hit(d.snare, step)) noiseHit(ac, out, next, 0.14, 0.25, 1500);
        if (hit(d.hat, step)) noiseHit(ac, out, next, 0.04, 0.08, 7000);
      }
      next += stepDur;
      step += 1;
    }
  }

  const timer = setInterval(() => {
    if (stopped || !ctx.alive) { clearInterval(timer); out.disconnect(); return; }
    schedule();
  }, 60);
  schedule();

  return () => {
    stopped = true;
    clearInterval(timer);
    out.gain.setTargetAtTime(0.0001, ac.currentTime, 0.05);
    setTimeout(() => out.disconnect(), 300);
  };
}

/** Seconds per step of a song (to sync moves with the beat). */
export const stepSeconds = (song) => 60 / song.bpm / (song.stepsPerBeat || 2);

/** An upbeat pop loop (original): 4 bars of eighth notes, four-on-the-floor. */
export const POP_SONG = {
  bpm: 118,
  stepsPerBeat: 2,
  lead: [72, null, 72, 74, 76, null, 74, 72, 69, null, 69, 72, 74, null, 72, null,
    72, null, 72, 74, 76, 79, 76, 74, 72, null, 74, null, 72, null, null, null],
  bass: [48, 48, 48, 48, 48, 48, 48, 48, 45, 45, 45, 45, 45, 45, 45, 45,
    41, 41, 41, 41, 41, 41, 41, 41, 43, 43, 43, 43, 43, 43, 43, 43],
  bassType: 'square',
  bassVol: 0.06,
  leadType: 'square',
  leadVol: 0.05,
  drums: { kick: 'x.x.x.x.', snare: '..x...x.', hat: 'xxxxxxxx' },
};

/** A gentle music-box waltz (original), three beats per bar. */
export const WALTZ = {
  bpm: 96,
  stepsPerBeat: 2,
  lead: [79, null, null, null, 78, 76, 74, null, null, null, 76, 78, 79, null, 83, null, 81, 79, 78, null, null, null, null, null,
    76, null, null, null, 74, 72, 71, null, null, null, 72, 74, 76, null, 74, null, 72, 71, 67, null, null, null, null, null],
  bass: [43, null, null, null, null, null, 38, null, null, null, null, null, 43, null, null, null, null, null, 38, null, null, null, null, null,
    36, null, null, null, null, null, 43, null, null, null, null, null, 36, null, null, null, null, null, 43, null, null, null, null, null],
  chords: [null, null, [59, 62], null, [59, 62], null, null, null, [57, 62], null, [57, 62], null],
  leadType: 'sine',
  leadVol: 0.14,
  leadLen: 2.4,
};

/** Applause: a crowd of short claps over ~1.5 s. */
export function applause() {
  const ac = audioContext();
  if (!ac) return;
  for (let i = 0; i < 26; i++) noiseHit(ac, soundOut(), ac.currentTime + Math.random() * 1.5, 0.05, 0.12 + Math.random() * 0.1, 1200);
}
