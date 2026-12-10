// Sentences for the household chores game (おてつだい), in each language.
// Japanese avoids the particle は (the iPad voice may read it "ha").
import { lang } from '../core/i18n.js';
import { pickOne } from '../core/ui.js';

const JA_PEOPLE = ['', 'ひとり', 'ふたり', 'さんにん', 'よにん', 'ごにん', 'ろくにん'];
const JA_FLAT = ['', 'いちまい', 'にまい', 'さんまい', 'よんまい', 'ごまい', 'ろくまい'];
const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
const FR_N = ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six'];

const C = {
  // watering the plants
  plants: { fr: 'Arrose les plantes !', ja: 'おはな に みず を あげよう！' },
  grow: { fr: ['Elle pousse !', 'Encore un peu d’eau !'], ja: ['のびて きた！', 'もう すこし おみず！'] },
  bloom: { fr: ['Une fleur ! Qu’elle est belle !', 'Elle a fleuri !'], ja: ['おはな が さいた！ きれい！', 'さいた よ！'] },
  // feeding the pets
  pets: { fr: 'Donne à manger aux animaux !', ja: 'どうぶつ に ごはん を あげよう！' },
  petsBig: { fr: 'Deux choses dans chaque gamelle !', ja: 'ごはん を ふたつ ずつ いれて ね！' },
  wants: { fr: (a, f) => `${cap(a)} veut ${f} !`, ja: (a, f) => `${a}、 ${f} が すき だよ！` },
  yumPet: { fr: (a) => `Miam miam ! ${cap(a)} mange.`, ja: (a) => `もぐもぐ！ ${a}、 おいしそう！` },
  // fish tank
  fish: { fr: 'Donne à manger aux poissons !', ja: 'さかな に えさ を あげよう！' },
  pinches: {
    fr: (n) => `Donne ${FR_N[n]} pincées aux poissons ! Touche la boîte ${FR_N[n]} fois.`,
    ja: (n) => `えさ を ${n}かい あげて ね！`,
  },
  // dishes
  dishes: { fr: 'Frotte l’assiette avec l’éponge !', ja: 'スポンジ で おさら を ごしごし！' },
  rinse: { fr: 'Et maintenant on rince ! Touche le robinet.', ja: 'つぎ、 じゃぐち を タッチ して ながそう！' },
  scrubFirst: { fr: 'D’abord on frotte avec l’éponge !', ja: 'さき に スポンジ で ごしごし！' },
  shiny: { fr: ['Toute propre !', 'Elle brille !'], ja: ['ぴかぴか！', 'きれい に なった！'] },
  // toys
  toys: { fr: 'Range les jouets dans le coffre !', ja: 'おもちゃ を おもちゃばこ に かたづけよう！' },
  toysBig: { fr: 'Range les jouets et les livres !', ja: 'おもちゃ と ほん を かたづけよう！' },
  bookShelf: { fr: 'Les livres vont sur l’étagère !', ja: 'ほん を ほんだな に いれて ね！' },
  toyBox: { fr: 'Les jouets vont dans le coffre !', ja: 'おもちゃ を おもちゃばこ に いれて ね！' },
  // laundry
  laundry: { fr: 'Accroche les vêtements sur le fil !', ja: 'ふく を ものほし に かけて ね！' },
  socks: { fr: 'Chaque chaussette dans son panier !', ja: 'くつした を おなじ いろ の かご に！' },
  sockIs: { fr: (c) => `Cette chaussette est ${c} !`, ja: (c) => `この くつした、 ${c} だよ！` },
  colorBasket: { fr: (c) => `Le panier ${c}`, ja: (c) => `${c} の かご` },
  // bed
  bed: { fr: 'Fais le lit !', ja: 'ベッド を ととのえよう！' },
  bedBig: { fr: 'Fais le lit, puis mets le nounours !', ja: 'ベッド を ととのえて、ぬいぐるみ も！' },
  bedDone: { fr: 'Le lit est fait !', ja: 'ベッド、 きれい に なった！' },
  // sweeping
  sweep: { fr: 'Passe le balai sur la poussière !', ja: 'ほうき で ほこり を とって ね！' },
  clean: { fr: ['Tout propre !', 'Ça brille !'], ja: ['ぴかぴか！', 'きれい に なった！'] },
  // shopping
  shopping: { fr: 'Le froid va dans le frigo !', ja: 'つめたい もの を れいぞうこ に！' },
  shoppingBig: { fr: 'Range les courses !', ja: 'かいもの を しまおう！' },
  notCold: { fr: (w) => `${cap(w)}, ça va dans le placard !`, ja: (w) => `${w}、 とだな に しまおう！` },
  isCold: { fr: (w) => `${cap(w)}, ça va au frigo, au froid !`, ja: (w) => `${w}、 れいぞうこ に いれよう！` },
  // table
  table: { fr: 'Mets la table ! Une assiette pour chacun.', ja: 'テーブル の じゅんび を しよう！ ひとり に ひとつ ずつ おさら を おいて ね。' },
  tableBig: {
    fr: (n) => `Mets la table ! Nous sommes ${FR_N[n]} : ${FR_N[n]} assiettes, puis ${FR_N[n]} fourchettes.`,
    ja: (n) => `テーブル の じゅんび を しよう！ ${JA_PEOPLE[n]} だから、 おさら ${JA_FLAT[n]} と フォーク を おいて ね。`,
  },
  forks: { fr: 'Une fourchette près de chaque assiette !', ja: 'おさら の よこ に フォーク を おいて ね！' },
  tableDone: { fr: 'À table ! Tout le monde a sa place.', ja: 'いただきます！ みんな の ぶん、 ばっちり！' },
  // thanks + the helper chart
  thanks: {
    fr: (who) => pickOne([`Merci ! Tu m’aides beaucoup ! dit ${who}.`, `Merci, super assistant ! dit ${who}.`, `Quelle aide ! Merci ! dit ${who}.`]),
    ja: (who) => pickOne([`${who}「ありがとう！ たすかった よ！」`, `${who}「おてつだい ありがとう！」`, `${who}「ありがとう！ えらい ね！」`]),
  },
  dogThanks: { fr: ['Ouaf ouaf ! Merci !'], ja: ['ワンワン！ ありがとう！'] },
  catThanks: { fr: ['Miaou ! Merci !'], ja: ['ニャーン！ ありがとう！'] },
  fishThanks: { fr: ['Blop blop ! Merci !'], ja: ['ぷくぷく！ ありがとう！'] },
  sticker: { fr: ['Un autocollant pour ton tableau !', 'Encore un autocollant !'], ja: ['シール を ゲット！', 'シール、 もう ひとつ！'] },
  chartFull: { fr: ['Le tableau est plein ! Tu es un super assistant !'], ja: ['シール が いっぱい！ おてつだい の めいじん だね！'] },
  chartLabel: { fr: ['Mon tableau des petits services'], ja: ['おてつだい シール'] },
};

export function chorePhrase(key, ...args) {
  const p = C[key][lang()];
  if (typeof p === 'function') return p(...args);
  return Array.isArray(p) ? pickOne(p) : p;
}

/** "trois" / "さん" for counting aloud as things are done. */
export const countWord = (n) => (lang() === 'ja' ? ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち'][n] : ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit'][n]) || String(n);
