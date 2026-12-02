// Sentences used by the toys (sound board, tracing…), in each language.
// Japanese avoids the particle は so the voice never reads it "ha".
import { lang } from '../core/i18n.js';

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const T = {
  animalSays: { fr: (w, snd) => `${cap(w)} fait ${snd} !`, ja: (w, snd) => `${w}、${snd}！` },
  traceNumber: { fr: 'Suis le chiffre avec ton doigt !', ja: 'ゆび で なぞって ね！' },
};

export function toyPhrase(key, ...args) {
  const p = T[key][lang()];
  return typeof p === 'function' ? p(...args) : p;
}
