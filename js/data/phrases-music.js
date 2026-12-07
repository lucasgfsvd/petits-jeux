// Sentences of the music toys (xylophone play-along), in each language.
// Japanese avoids the particle は so the voice never reads it "ha".
import { lang } from '../core/i18n.js';

const T = {
  xylophone: {
    fr: 'Joue de la musique ! Ou choisis une chanson !',
    ja: 'おんがく を ならそう！ うた も えらべる よ！',
  },
  listen: { fr: 'Écoute bien…', ja: 'よく きいて ね…' },
  yourTurn: { fr: 'À toi ! Tape la barre qui brille !', ja: 'きみ の ばん！ ひかる ところ を たたいて ね！' },
  songDone: { fr: (s) => `Bravo ! Tu as joué ${s} !`, ja: (s) => `${s}、じょうず に えんそう できた ね！` },
};

export function musicPhrase(key, ...args) {
  const p = T[key][lang()];
  return typeof p === 'function' ? p(...args) : p;
}
