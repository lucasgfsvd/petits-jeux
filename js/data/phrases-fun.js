// Sentences for fishing, dinosaur dig, rocket and drums, in each language.
// Japanese avoids the particle は (the iPad voice may read it "ha").
import { lang } from '../core/i18n.js';
import { numbers } from './basics.js';

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// Japanese counter for fish and small animals: いっぴき, にひき…
const JA_HIKI = ['', 'いっぴき', 'にひき', 'さんびき', 'よんひき', 'ごひき', 'ろっぴき'];

const F = {
  fishGo: { fr: 'Fais descendre l’hameçon dans l’eau !', ja: 'つりばり を みず に いれて ね！' },
  fishCount: { fr: (n) => `Attrape ${numbers[n].fr} ${n > 1 ? 'poissons' : 'poisson'} !`, ja: (n) => `さかな を ${JA_HIKI[n]} つって ね！` },
  fishThing: { fr: (w) => `Attrape ${w} !`, ja: (w) => `${w} を つって ね！` },
  num: { fr: (n) => `${n} !`, ja: (n) => `${n}！` },
  caught: { fr: (w) => `${cap(w)} !`, ja: (w) => `${w}！` },
  putBack: { fr: (w) => `${cap(w)} ! Hop, retour dans l’eau !`, ja: (w) => `${w}！ うみ に かえそう。` },
  dig: { fr: 'Creuse avec ton doigt pour trouver le dinosaure !', ja: 'ゆび で ほって、きょうりゅう を さがそう！' },
  found: { fr: (w) => `Tu as trouvé ${w} !`, ja: (w) => `${w} を みつけた！` },
  dinoIs: { fr: (w) => `C’est ${w} ! Grrraou !`, ja: (w) => `${w} だ！ がおー！` },
  build: { fr: 'Construis la fusée ! Touche les morceaux.', ja: 'ロケット を つくろう！ ぶひん を タッチ して ね。' },
  board: { fr: 'L’astronaute monte dans la fusée !', ja: 'うちゅうひこうし が のりこむ よ！' },
  fuel: { fr: 'Remplis le réservoir ! Appuie sur la pompe.', ja: 'ねんりょう を いれよう！ ポンプ を おして ね。' },
  ready: { fr: 'Prêt ? Appuie sur le gros bouton rouge !', ja: 'じゅんび オーケー？ あかい ボタン を おして！' },
  liftoff: { fr: 'Décollage !', ja: 'はっしゃ！' },
  space: { fr: 'Nous sommes dans l’espace ! Touche tout ce que tu vois.', ja: 'うちゅう に ついた よ！ いろいろ タッチ して みて。' },
  goHome: { fr: 'On rentre sur la Terre !', ja: 'ちきゅう に かえろう！' },
  landed: { fr: 'Atterrissage réussi ! Bravo, astronaute !', ja: 'ちゃくりく せいこう！ すごい ね！' },
  drums: { fr: 'Joue de la batterie ! Appuie sur ▶ pour jouer avec la musique.', ja: 'ドラム を たたこう！ ▶ で いっしょ に えんそう しよう。' },
  playAlong: { fr: 'Tape sur le tambour qui brille !', ja: 'ひかって いる ドラム を たたいて！' },
  songDone: { fr: 'Bravo ! Quel beau concert !', ja: 'すごい！ すてき な コンサート！' },
};

export function funPhrase(key, ...args) {
  const p = F[key][lang()];
  return typeof p === 'function' ? p(...args) : p;
}
