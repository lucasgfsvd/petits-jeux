// Sentences for fishing, dinosaur dig, rocket and drums, in each language,
// and the ways to play fishing and the rocket (core/modes.js).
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
  // the seal (fishing/seal.js)
  sealAsk: { fr: 'Pêche un poisson pour le phoque !', ja: 'アザラシ に さかな を つって あげよう！' },
  sealWants: { fr: (w) => `Le phoque veut ${w} !`, ja: (w) => `アザラシ、 ${w} が ほしい って！` },
  sealGive: { fr: 'Touche le phoque pour lui donner !', ja: 'アザラシ を タッチ して あげて ね！' },
  sealNo: { fr: (w) => `${cap(w)} ? Non merci ! Hop, dans l’eau !`, ja: (w) => `${w}？ いらない って。 うみ に かえそう。` },
  sealYum: { fr: (n) => `Miam ! ${cap(n)} !`, ja: (n) => `もぐもぐ！ ${n}！` },
  sealFull: { fr: 'Le phoque a bien mangé ! Merci !', ja: 'アザラシ、 おなか いっぱい！ ありがとう！' },
  dig: { fr: 'Creuse avec ton doigt !', ja: 'ゆび で ほって みて！' },
  found: { fr: (w) => `Tu as trouvé ${w} !`, ja: (w) => `${w} を みつけた！` },
  dinoIs: { fr: (w) => `C’est ${w} ! Grrraou !`, ja: (w) => `${w} だ！ がおー！` },
  build: { fr: 'Construis la fusée ! Touche les morceaux.', ja: 'ロケット を つくろう！ ぶひん を タッチ して ね。' },
  board: { fr: 'L’astronaute monte dans la fusée !', ja: 'うちゅうひこうし が のりこむ よ！' },
  fuel: { fr: 'Remplis le réservoir ! Appuie sur la pompe.', ja: 'ねんりょう を いれよう！ ポンプ を おして ね。' },
  ready: { fr: 'Prêt ? Appuie sur le gros bouton rouge !', ja: 'じゅんび オーケー？ あかい ボタン を おして！' },
  liftoff: { fr: 'Décollage !', ja: 'はっしゃ！' },
  space: { fr: 'Touche tout ce que tu vois !', ja: 'みえる もの を タッチ して ね！' },
  goHome: { fr: 'On rentre sur la Terre !', ja: 'ちきゅう に かえろう！' },
  starsAsk: { fr: 'Attrape les étoiles avec la fusée !', ja: 'ロケット で ほし を あつめよう！' },
  starsDone: { fr: 'Toutes les étoiles ! On rentre !', ja: 'ほし、 ぜんぶ あつめた！ かえろう！' },
  landed: { fr: 'Atterrissage réussi ! Bravo, astronaute !', ja: 'ちゃくりく せいこう！ すごい ね！' },
  drums: { fr: 'Tape sur la batterie !', ja: 'ドラム を たたこう！' },
  playAlong: { fr: 'Tape sur le tambour qui brille !', ja: 'ひかって いる ドラム を たたいて！' },
  songDone: { fr: 'Bravo ! Quel beau concert !', ja: 'すごい！ すてき な コンサート！' },
};

export function funPhrase(key, ...args) {
  const p = F[key][lang()];
  return typeof p === 'function' ? p(...args) : p;
}

// The ways to play, drawn as big pictures and named when touched.
export const fishWays = [
  { id: 'bucket', pic: '🎣🪣', name: { fr: 'La pêche', ja: 'さかなつり' } },
  { id: 'seal', pic: '🦭🐟', name: { fr: 'Le repas du phoque', ja: 'アザラシ の ごはん' } },
];
export const rocketWays = [
  { id: 'trip', pic: '🚀🪐', name: { fr: 'Le voyage dans l’espace', ja: 'うちゅう りょこう' } },
  { id: 'stars', pic: '🚀⭐', name: { fr: 'Les étoiles', ja: 'ほし あつめ' } },
];
