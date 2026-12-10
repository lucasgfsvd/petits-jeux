// Words and sentences for "Le sol est de la lave !" (ゆか が マグマ): the
// animals that hop to safety, the things in the room, the treats at the end
// of the path. Japanese avoids the topic particle (the iPad voice may read
// it "ha"), and that kana altogether, so a checker never doubts it.
import { lang } from '../core/i18n.js';
import { pickOne } from '../core/ui.js';

const W = (id, e, fr, ja, extra = {}) => ({ id, e, fr, ja, ...extra });
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// fx: the funny touch when its feet get hot (drawn at `fxAt`: x, y in % of the animal)
export const lavaAnimals = [
  W('cat', '🐱', 'le chat', 'ねこ', { fx: '💨', fxAt: [92, 62] }), // its tail smokes
  W('dog', '🐶', 'le chien', 'いぬ', { fx: '🌬️', fxAt: [8, 88] }), // it blows on its paws
  W('rabbit', '🐰', 'le lapin', 'うさぎ', { fx: '💦', fxAt: [80, 8] }),
  W('frog', '🐸', 'la grenouille', 'かえる', { fx: '💦', fxAt: [16, 10] }),
  W('pig', '🐷', 'le cochon', 'ぶた', { fx: '💨', fxAt: [90, 70] }),
  W('panda', '🐼', 'le panda', 'パンダ', { fx: '💦', fxAt: [82, 10] }),
  W('chick', '🐥', 'le poussin', 'ひよこ', { fx: '🪶', fxAt: [86, 30] }),
];

export const lavaThings = {
  sofa: W('sofa', '🛋️', 'le canapé', 'ソファ'),
  chair: W('chair', '🪑', 'la chaise', 'いす'),
  cushion: W('cushion', '', 'le coussin', 'クッション'),
  stool: W('stool', '', 'le tabouret', 'こしかけ'),
  books: W('books', '📚', 'les livres', 'ほん'),
  toybox: W('toybox', '🧸', 'le coffre à jouets', 'おもちゃばこ'),
  rug: W('rug', '', 'le tapis', 'じゅうたん'),
  duck: W('duck', '🦆', 'le canard', 'あひる'),
};

// to: "jusqu’au gâteau" / "jusqu’à la glace"
export const lavaTreats = [
  W('cookie', '🍪', 'le biscuit', 'クッキー', { to: 'au biscuit' }),
  W('cake', '🍰', 'le gâteau', 'ケーキ', { to: 'au gâteau' }),
  W('icecream', '🍦', 'la glace', 'アイス', { to: 'à la glace' }),
  W('banana', '🍌', 'la banane', 'バナナ', { to: 'à la banane' }),
  W('lolly', '🍭', 'la sucette', 'キャンディ', { to: 'à la sucette' }),
];

const P = {
  // first instructions: one action, at most 45 characters in French
  save: { fr: (a) => `Vite, sauve ${a.fr} de la lave !`, ja: (a) => `いそいで！ ${a.ja} を たすけて！` },
  saveAll: { fr: 'Vite, sauve les animaux !', ja: 'いそいで！ みんな を たすけて！' },
  path: { fr: (a, t) => `Emmène ${a.fr} jusqu’${t.to} !`, ja: (a, t) => `${a.ja} を ${t.ja} まで つれて いこう！` },
  lava: { fr: ['Le sol est de la lave !', 'C’est de la lave !'], ja: ['ゆか が マグマ だ！', 'マグマ だ！'] },
  safe: { fr: ['Ouf ! Sauvé !', 'Ouf !', 'Pile à temps !'], ja: ['セーフ！', 'ふう！', 'まにあった！'] },
  allSafe: { fr: ['Tout le monde est à l’abri !', 'Ouf, tout le monde est sauvé !'], ja: ['みんな セーフ！', 'みんな たすかった！'] },
  ouch: { fr: 'Aïe aïe aïe ! Ça chauffe !', ja: 'あちちち！ あつい あつい！' },
  back: { fr: ['Hop, on remonte !', 'Allez, on remonte !'], ja: ['よいしょ！', 'もう いっかい！'] },
  tooFar: { fr: 'Oups, trop loin !', ja: 'あっ、 とおすぎた！' },
  goal: { fr: (a, t) => `Miam ! ${cap(a.fr)} a trouvé ${t.fr} !`, ja: (a, t) => `${a.ja}、 ${t.ja} に とうちゃく！` },
  quack: { fr: 'Coin coin !', ja: 'ガー ガー！' },
  burp: { fr: ['Burp !', 'Blop !'], ja: ['げっぷ！', 'ぼこっ！'] },
  // the funny line of an animal caught a second time
  hot: {
    fr: { cat: 'Oh ! Ma queue fume !', dog: 'Fff… je souffle sur mes pattes !', other: 'Ouille, mes pieds !' },
    ja: { cat: 'しっぽ から けむり！', dog: 'ふー ふー、 あし が あつい！', other: 'あし が あちち！' },
  },
};

export function lavaPhrase(key, ...args) {
  const p = P[key][lang()];
  if (typeof p === 'function') return p(...args);
  if (key === 'hot') return p[args[0]?.id] || p.other;
  return Array.isArray(p) ? pickOne(p) : p;
}
