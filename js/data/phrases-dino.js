// Sentences and words for the dinosaur games (eggs, meals, stomping race,
// surprises), in each language. The dig itself uses phrases-fun.js.
// Japanese avoids the particle は so the voice never reads it "ha".
import { lang } from '../core/i18n.js';
import { numbers } from './basics.js';

const n = (k) => numbers[Math.min(k, 20)][lang()];
const bare = (s) => s.replace(/^(le |la |l’)/, '');
const JA_HIKI = ['', 'いっぴき', 'にひき', 'さんびき', 'よんひき', 'ごひき'];

const D = {
  pickGame: { fr: 'Qu’est-ce qu’on fait avec les dinosaures ? Touche une image !', ja: 'きょうりゅう と なに して あそぶ？ え を タッチ して ね！' },
  // eggs
  eggsAsk: { fr: 'Tape sur les œufs pour les faire éclore !', ja: 'たまご を トントン して、 あかちゃん を だして あげよう！' },
  hatched: { fr: (c, w) => `L’œuf ${c} : un bébé ${bare(w)} !`, ja: (c, w) => `${c} の たまご から、 あかちゃん ${w}！` },
  chick: { fr: 'Oh ! Ce n’est pas un dinosaure, c’est un poussin ! Piou piou !', ja: 'あれ？ きょうりゅう じゃなくて ひよこ！ ぴよぴよ！' },
  babies: { fr: (k) => `${k > 1 ? `${n(k)} bébés` : 'Un bébé'} ! Bravo !`, ja: (k) => `あかちゃん ${JA_HIKI[k] || n(k)}！ やったね！` },
  // meals
  feedAsk: { fr: (w) => `Qu’est-ce que mange ${w} ? Donne-lui son repas !`, ja: (w) => `${w}、 なに を たべる かな？ ごはん を あげて！` },
  plants: { fr: (w) => `Oui ! ${w} mange des plantes. C’est un herbivore !`, ja: (w) => `そう！ ${w}、 しょくぶつ を たべる よ。 そうしょく きょうりゅう！` },
  meat: { fr: (w) => `Oui ! ${w} mange de la viande. C’est un carnivore !`, ja: (w) => `そう！ ${w}、 おにく を たべる よ。 にくしょく きょうりゅう！` },
  fish: { fr: (w) => `Oui ! ${w} attrape des poissons !`, ja: (w) => `そう！ ${w}、 さかな を つかまえて たべる よ！` },
  yuck: { fr: ['Beurk ! Pas ça !', 'Non merci ! Bleuh !'], ja: ['うえー！ それ じゃない！', 'いらない！ べー！'] },
  // stomping race
  stompAsk: { fr: 'Tape vite sur les pieds pour faire courir ton dinosaure !', ja: 'あし を はやく タッチ して、 きょうりゅう を はしらせよう！' },
  stompWin: { fr: (w) => `Arrivé ! Bravo ${w} !`, ja: (w) => `ゴール！ ${w}、 やったね！` },
  trip: { fr: 'Oh ! L’autre dinosaure a trébuché ! Badaboum !', ja: 'あっ！ もう いっぴき、 ころんだ！ どてーん！' },
  // surprises
  sneeze: { fr: 'Atchoum ! Le dinosaure a éternué !', ja: 'はっくしょん！ きょうりゅう が くしゃみ した！' },
  ptero: { fr: 'Un ptérodactyle passe ! Coucou !', ja: 'プテラノドン が とんできた！ やっほー！' },
  volcano: { fr: 'Boum ! Le volcan fait des bulles !', ja: 'どかーん！ かざん が ぽこぽこ！' },
  burp: { fr: 'Rôôôt ! Oh, pardon !', ja: 'げーっぷ！ あ、 ごめんね！' },
};

/** dinoPhrase('hatched', 'bleu', 'le tricératops') — lists give a random variant. */
export function dinoPhrase(key, ...args) {
  const p = D[key][lang()];
  if (typeof p === 'function') return p(...args);
  return Array.isArray(p) ? p[Math.floor(Math.random() * p.length)] : p;
}

// The meals, and who eats what.
export const dinoFoods = [
  { id: 'plants', e: '🌿', fr: 'les feuilles', ja: 'はっぱ' },
  { id: 'meat', e: '🍖', fr: 'la viande', ja: 'おにく' },
  { id: 'fish', e: '🐟', fr: 'le poisson', ja: 'さかな' },
];
export const DIET = { trex: 'meat', diplo: 'plants', trike: 'plants', stego: 'plants', ptero: 'fish' };

export const dinoWords = {
  foot: { fr: 'le pied', ja: 'あし' },
  volcano: { fr: 'le volcan', ja: 'かざん' },
  flag: { fr: 'l’arrivée', ja: 'ゴール' },
  chick: { fr: 'le poussin', ja: 'ひよこ' },
};

// The ways to play, drawn as big pictures and named when touched.
export const dinoModes = [
  { id: 'dig', pic: '🦴⛏️', name: { fr: 'Les fossiles', ja: 'かせき ほり' } },
  { id: 'eggs', pic: '🥚🐣', name: { fr: 'Les œufs', ja: 'たまご' } },
  { id: 'feed', pic: '🦕🌿', name: { fr: 'Le repas des dinosaures', ja: 'きょうりゅう の ごはん' } },
  { id: 'stomp', pic: '🦖🏁', name: { fr: 'La course des dinosaures', ja: 'きょうりゅう レース' } },
];
