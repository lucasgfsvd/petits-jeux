// Sentences and hidden things for "Chaud ou froid" (js/mechanics/hotcold.js),
// in each language. Japanese avoids the particle は (the iPad voice may read it "ha").
import { lang } from '../core/i18n.js';
import { pickOne } from '../core/ui.js';

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const H = {
  askSmall: { fr: ['Trouve ce qui est caché !'], ja: ['かくれて いる もの、 どこ かな？'] },
  askBig: { fr: ['Promène la loupe pour chercher !'], ja: ['むしめがね で さがして みよう！'] },
  // the four readings, from cold to burning (hotcold/react.js)
  band0: { fr: ['Froid… brrr !', 'Brrr, c’est froid !', 'Gla-gla, tout froid !'], ja: ['つめたい… ブルブル！', 'さむい さむい！', 'ひえひえ！'] },
  band1: { fr: ['Tiède…', 'Tiède… cherche encore !'], ja: ['ぬるい…', 'ちょっと あったかい！'] },
  band2: { fr: ['Chaud !', 'Ça chauffe !', 'Chaud, chaud !'], ja: ['あつい！', 'あったかい！ ちかい よ！', 'ぽかぽか！'] },
  band3: { fr: ['Brûlant !!', 'Ouille, ça brûle !', 'Tout chaud ! C’est là !'], ja: ['あちちち！', 'アッチッチ！ ここ だ！', 'やけど しそう！'] },
  penguin: { fr: ['Le pingouin adore le froid !', 'Youpi, dit le pingouin !'], ja: ['ペンギン、 さむい の だいすき！', 'ペンギン、 おおよろこび！'] },
  empty: { fr: ['Rien ici !', 'Pas là !', 'C’est vide !'], ja: ['なにも ない！', 'ここ じゃ ない！', 'からっぽ！'] },
  sock: { fr: ['Une vieille chaussette ! Pouah !'], ja: ['ふるい くつした！ くさーい！'] },
  frog: { fr: ['Une grenouille ! Burp !'], ja: ['カエル だ！ ゲップ！'] },
  animal: { fr: (w) => `Hi hi hi ! ${cap(w)} ! Tu m’as trouvé !`, ja: (w) => `${w}！ えへへ、 みつかっちゃった！` },
  toy: { fr: (w) => `Youpi ! ${cap(w)} !`, ja: (w) => `やった！ ${w}！` },
  sweet: { fr: (w) => `Miam ! ${cap(w)} !`, ja: (w) => `わあい！ ${w}！ おいしそう！` },
};

/** hcSay('band0') → a random variant; hcSay('toy', 'le ballon') → a sentence. */
export function hcSay(key, ...args) {
  const p = H[key][lang()];
  return typeof p === 'function' ? p(...args) : pickOne(p);
}

// What can be hidden: animals that laugh, toys, sweets.
export const TREASURES = [
  { e: '🐰', fr: 'le lapin', ja: 'うさぎ', kind: 'animal' },
  { e: '🐱', fr: 'le chat', ja: 'ねこ', kind: 'animal' },
  { e: '🐥', fr: 'le poussin', ja: 'ひよこ', kind: 'animal' },
  { e: '🐭', fr: 'la souris', ja: 'ねずみ', kind: 'animal' },
  { e: '🐹', fr: 'le hamster', ja: 'ハムスター', kind: 'animal' },
  { e: '🧸', fr: 'l’ourson', ja: 'くま の ぬいぐるみ', kind: 'toy' },
  { e: '🚗', fr: 'la petite voiture', ja: 'ミニカー', kind: 'toy' },
  { e: '⚽', fr: 'le ballon', ja: 'ボール', kind: 'toy' },
  { e: '🪀', fr: 'le yoyo', ja: 'ヨーヨー', kind: 'toy' },
  { e: '🍭', fr: 'la sucette', ja: 'ぺろぺろキャンディ', kind: 'sweet' },
  { e: '🍪', fr: 'le biscuit', ja: 'クッキー', kind: 'sweet' },
  { e: '🧁', fr: 'le petit gâteau', ja: 'カップケーキ', kind: 'sweet' },
  { e: '🍩', fr: 'le beignet', ja: 'ドーナツ', kind: 'sweet' },
];

// The funny wrong finds of the big world: they make a joke, not a mistake.
export const DECOYS = [
  { e: '🧦', say: 'sock' },
  { e: '🐸', say: 'frog' },
];
