// Offline text-to-speech with the iPad's built-in voices.
import { lang, LANGS } from './i18n.js';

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

let token = 0;

/** Speak text in the current language; resolves when done (or on a timeout). */
export function speak(text, { rate } = {}) {
  return new Promise((resolve) => {
    if (!synth || !text) { resolve(); return; }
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
    u.onend = u.onerror = () => { clearTimeout(guard); resolve(); };
    // iPad Safari can start an utterance late, after the game that asked for it
    // was closed: a stale one silences itself the moment it starts.
    u.onstart = () => { if (my !== token) synth.cancel(); };
    // A tiny delay after cancel() avoids iOS dropping the new utterance.
    setTimeout(() => { if (my === token) synth.speak(u); }, 40);
  });
}

export function stopSpeech() {
  const my = ++token;
  if (!synth) return;
  synth.cancel();
  // iOS sometimes ignores one cancel() while an utterance is starting
  // (unless something new was said since).
  setTimeout(() => { if (my === token && (synth.speaking || synth.pending)) synth.cancel(); }, 120);
}
