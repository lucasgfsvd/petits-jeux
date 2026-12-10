// Quiet background music made in code: one loop per kind of game (the loops
// and which mechanic gets which: js/data/music-loops.js). The game shell
// starts it (playMusic, core/shell.js). It goes through soundOut(), so closing
// the game cuts it at once, and its scheduler stops itself as soon as that bus
// is gone: nothing carries into the next game. Notes are scheduled a little
// ahead on the WebAudio clock by a slow timer (no per-frame work). It gets
// quieter while the voice speaks (speech.js isTalking) and silent while a game
// plays its own music (holdMusic, e.g. the dress-up show). Parents switch it
// off on the parent page (store 'music').
import { audioContext, soundOut, soundBus } from './sfx.js';
import { isTalking } from './speech.js';
import { get } from './store.js';
import { voice, noiseHit, kick } from './music-synth.js';
import { LOOPS, kindOf } from '../data/music-loops.js';

const LEVEL = 0.4; // the whole loop: a note peaks near 0.03, an effect at 0.1–0.2
const UNDER_VOICE = 0.3; // share of LEVEL kept while the voice speaks
const AHEAD = 0.3; // seconds of notes scheduled ahead
const TICK_MS = 100; // how often the scheduler looks (it is not tied to frames)
const RISE = 0.5; // seconds (time constant): the music comes back softly; it ducks 5x faster

const SEMI = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };

/** 'f#4' → 66; 'g3+b3' → [55, 59]; '.' → null (see the notation in music-loops.js). */
function note(tok) {
  if (tok === '.') return null;
  const one = (n) => {
    const [, l, acc, oct] = /^([a-g])([#b]?)(\d)$/.exec(n);
    return 12 * (Number(oct) + 1) + SEMI[l] + (acc === '#' ? 1 : acc === 'b' ? -1 : 0);
  };
  return tok.includes('+') ? tok.split('+').map(one) : one(tok);
}
const parse = (s) => (s ? s.trim().split(/\s+/).map(note) : []);
const parsed = new Map();
function partsOf(kind) {
  if (!parsed.has(kind)) {
    const l = LOOPS[kind];
    parsed.set(kind, { ...l, lead: parse(l.lead), bass: parse(l.bass), chords: parse(l.chords) });
  }
  return parsed.get(kind);
}

let current = null; // { id, kind, notes, stop }
let total = 0; // notes scheduled by any loop (tests read it)
const holds = new Set();

/** The parent's switch (parent page): on unless switched off. */
export const musicOn = () => get('music') !== false;

/** What plays now, for tests: { id, kind, notes, total } or null. */
export const musicNow = () => current && { id: current.id, kind: current.kind, notes: current.notes, total };

/** A game plays its own music: the background music is silent until release(). */
export function holdMusic() {
  const token = {};
  holds.add(token);
  return () => holds.delete(token);
}

export function stopMusic() {
  current?.stop();
}

/** Start the loop of this game's kind (none when switched off or the game has its own music). */
export function playMusic(game) {
  stopMusic();
  holds.clear(); // a hold belongs to the game that asked for it
  const kind = kindOf(game.mech);
  const ac = audioContext();
  if (!kind || !musicOn() || !ac) return;
  const loop = partsOf(kind);
  const bus = soundOut();
  const out = ac.createGain();
  out.gain.value = 0.0001; // rises softly on the first tick
  out.connect(bus);
  const stepDur = 60 / loop.bpm / 2;
  const at = (arr, i) => (arr.length ? arr[i % arr.length] : null);
  const hit = (p, i) => !!p && p[i % p.length] === 'x';
  let step = 0;
  let next = ac.currentTime + 0.1;
  let target = 0;
  const me = { id: game.id, kind, notes: 0 };

  function play(t) {
    const lead = at(loop.lead, step);
    if (lead) voice(ac, out, lead, t, stepDur * loop.leadLen, loop.leadType, loop.leadVol);
    const bass = at(loop.bass, step);
    if (bass) voice(ac, out, bass, t, stepDur * loop.bassLen, 'sine', loop.bassVol);
    const chord = at(loop.chords, step);
    if (chord) chord.forEach((m) => voice(ac, out, m, t, stepDur * 4, 'sine', loop.chordVol));
    if (hit(loop.drums?.kick, step)) kick(ac, out, t, 0.12);
    if (hit(loop.drums?.hat, step)) noiseHit(ac, out, t, 0.03, 0.02, 7000);
    const n = (lead ? 1 : 0) + (bass ? 1 : 0) + (chord ? chord.length : 0);
    me.notes += n;
    total += n;
  }

  function tick() {
    if (soundBus() !== bus) { me.stop(); return; } // the game was closed: its bus is gone
    const now = ac.currentTime;
    const want = holds.size ? 0.0001 : isTalking() ? LEVEL * UNDER_VOICE : LEVEL;
    if (want !== target) { out.gain.cancelScheduledValues(now); out.gain.setTargetAtTime(want, now, want > target ? RISE : RISE / 5); target = want; }
    if (next < now) next = now + 0.05; // back from a pause (screen off): no burst of late notes
    while (next < now + AHEAD) {
      if (!holds.size) play(next);
      next += stepDur;
      step += 1;
    }
  }

  const timer = setInterval(tick, TICK_MS);
  me.stop = () => {
    clearInterval(timer);
    try { out.disconnect(); } catch { /* already gone */ }
    if (current === me) current = null;
  };
  current = me;
  tick();
}
