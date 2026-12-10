// Sentences of the trip (the plane on the home, its landing spots) and of the
// fox who guides on the home. Japanese avoids the particle は so the voice
// never reads it "ha".
import { lang } from '../core/i18n.js';

const S = {
  // a star landed the plane on a landing spot (trip/store.js SPOTS)
  island: { fr: ['On atterrit sur l’île !'], ja: ['しま に ついた よ！'] },
  city: { fr: ['On atterrit dans la grande ville !'], ja: ['おおきな まち に ついた よ！'] },
  castle: { fr: ['On atterrit au château !'], ja: ['おしろ に ついた よ！'] },
  base: { fr: ['On atterrit à la base des fusées !'], ja: ['ロケット の きち に ついた よ！'] },
  twoGifts: { fr: ['Deux cadeaux !'], ja: ['プレゼント が ふたつ！'] },
  // the fox on the home, when touched
  foxHello: {
    fr: ['Coucou ! Je suis le renard !', 'On joue ensemble ?', 'Regarde l’avion, on part en voyage !', 'Bonjour !'],
    ja: ['やっほー！ きつね だよ！', 'いっしょ に あそぼう！', 'ひこうき を みて！ たび に でよう！', 'やあ！ げんき？'],
  },
};

/** tripPhrase('island') — lists give a random variant. */
export function tripPhrase(key) {
  const p = S[key][lang()];
  return Array.isArray(p) ? p[Math.floor(Math.random() * p.length)] : p;
}
