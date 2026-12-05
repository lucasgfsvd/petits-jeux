// Sentences used by the toys (sound board, tracing…), in each language.
// Japanese avoids the particle は so the voice never reads it "ha".
import { lang } from '../core/i18n.js';

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const T = {
  animalSays: { fr: (w, snd) => `${cap(w)} fait ${snd} !`, ja: (w, snd) => `${w}、${snd}！` },
  studio: { fr: 'Dessine et colle des autocollants !', ja: 'おえかき して、シール を はろう！' },
  cars: { fr: 'Conduis les véhicules ! Touche-les pour klaxonner !', ja: 'のりもの を うごかそう！ タッチ すると おと が なるよ！' },
  farm: { fr: 'Bienvenue à la ferme ! Touche les animaux !', ja: 'ぼくじょう へ ようこそ！ どうぶつ を タッチ して ね！' },
  zoo: { fr: 'Bienvenue au zoo ! Touche les animaux !', ja: 'どうぶつえん へ ようこそ！ どうぶつ を タッチ して ね！' },
  traceNumber: { fr: 'Suis le chiffre avec ton doigt !', ja: 'ゆび で なぞって ね！' },
};

export function toyPhrase(key, ...args) {
  const p = T[key][lang()];
  return typeof p === 'function' ? p(...args) : p;
}
