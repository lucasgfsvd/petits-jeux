// Offline text-to-speech with the iPad's built-in voices.
import { lang, LANGS } from './i18n.js';
import { get } from './store.js';

const synth = window.speechSynthesis;
let voices = [];

function loadVoices() { voices = synth ? synth.getVoices() : []; }
if (synth) {
  loadVoices();
  synth.addEventListener?.('voiceschanged', loadVoices);
}

const norm = (s) => s.replace('_', '-').toLowerCase();

function voiceFor(tag) {
  const base = tag.slice(0, 2);
  const all = voices.filter((v) => norm(v.lang).startsWith(base));
  const exact = all.filter((v) => norm(v.lang) === norm(tag));
  const pool = exact.length ? exact : all;
  const better = pool.find((v) => /premium|enhanced|amélioré|拡張/i.test(v.name));
  return better || pool.find((v) => v.localService) || pool[0] || null;
}

/** The parent turned the voice off (parent page): games must still show what is asked. */
export const voiceOff = () => get('voice') === false || !synth;

let said = 0;
/** How many sentences were asked for so far (core/touch-feedback.js). */
export const speechCount = () => said;

let talking = 0;
/** Is a sentence being said now? (core/music.js gets quieter under the voice) */
export const isTalking = () => talking > 0;

let token = 0;
let closed = 0; // bumped only when a game is closed (stopSpeech)

/** Speak text in the current language; resolves when done (or on a timeout). */
export function speak(text, { rate } = {}) {
  if (text) said += 1;
  const done = new Promise((resolve) => {
    if (!text || voiceOff()) { setTimeout(resolve, text ? 600 : 0); return; }
    const my = ++token;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const tag = LANGS[lang()].tts;
    u.lang = tag;
    const v = voiceFor(tag);
    if (v) u.voice = v;
    u.rate = rate ?? (lang() === 'ja' ? 0.9 : 0.85);
    // Safari sometimes never fires onend: never wait forever.
    const guard = setTimeout(resolve, 1500 + text.length * 160);
    let over = false;
    u.onend = u.onerror = () => { over = true; clearTimeout(guard); resolve(); };
    // iPad Safari can start an utterance late, after the game that asked for it
    // was closed: such a one silences itself when it starts. Only a CLOSED game
    // counts (a newer sentence already cancelled this one itself), and the late
    // start event of an utterance that already ended/was cancelled is ignored —
    // otherwise it would cancel the sentence that replaced it.
    const myClosed = closed;
    u.onstart = () => { if (!over && myClosed !== closed) synth.cancel(); };
    // A tiny delay after cancel() avoids iOS dropping the new utterance.
    setTimeout(() => { if (my === token) synth.speak(u); }, 40);
  });
  if (text && !voiceOff()) { talking += 1; done.then(() => { talking -= 1; }); }
  return done;
}

export function stopSpeech() {
  closed++;
  const my = ++token;
  if (!synth) return;
  synth.cancel();
  // iOS sometimes ignores one cancel() while an utterance is starting
  // (unless something new was said since).
  setTimeout(() => { if (my === token && (synth.speaking || synth.pending)) synth.cancel(); }, 120);
}
