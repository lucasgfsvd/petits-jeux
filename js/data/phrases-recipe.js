// Sentences for the recipe game (mechanics/recipe.js), in each language.
// First instructions: one action, at most 45 characters in French.
// Japanese avoids the particle は (the iPad voice may read it "ha").
import { lang } from '../core/i18n.js';
import { pickOne } from '../core/ui.js';

const P = {
  letsMake: { fr: (d) => `On prépare ${d} !`, ja: (d) => `${d} を つくろう！` },
  // one per step (and per pot where it changes the words)
  add: { fr: 'Mets tout dans le bol !', ja: 'ボウル に いれて ね！' },
  addPot: { fr: 'Mets les légumes dans la marmite !', ja: 'おなべ に いれて ね！' },
  addBlender: { fr: 'Mets les fruits dans le mixeur !', ja: 'ミキサー に いれて ね！' },
  stir: { fr: 'Mélange avec la cuillère !', ja: 'スプーン で ぐるぐる まぜて ね！' },
  knead: { fr: 'Tape sur la pâte !', ja: 'きじ を トントン して ね！' },
  roll: { fr: 'Étale la pâte avec le rouleau !', ja: 'めんぼう で のばして ね！' },
  spread: { fr: 'Étale la sauce avec la cuillère !', ja: 'ソース を ぬって ね！' },
  top: { fr: 'Pose-les dessus !', ja: 'うえ に のせて ね！' },
  topTray: { fr: 'Pose-les sur la plaque !', ja: 'てんぱん に のせて ね！' },
  cut: { fr: 'Coupe avec le couteau !', ja: 'ほうちょう で きって ね！' },
  wash: { fr: 'Frotte pour laver !', ja: 'ゴシゴシ あらって ね！' },
  pour: { fr: 'Verse dans la poêle !', ja: 'フライパン に いれて ね！' },
  pourBowl: { fr: 'Verse la soupe dans l’assiette !', ja: 'スープ を おさら に いれて ね！' },
  pourGlass: { fr: 'Verse dans le verre !', ja: 'コップ に いれて ね！' },
  flipWait: { fr: 'Ça cuit… Regarde les bulles !', ja: 'やけて いる よ… あわ を みて ね！' },
  flip: { fr: 'Touche la poêle pour retourner !', ja: 'フライパン を タッチ して ひっくりかえそう！' },
  bake: { fr: 'Mets-le dans le four !', ja: 'オーブン に いれて ね！' },
  ding: { fr: 'Ding ! Ouvre le four !', ja: 'チン！ オーブン を あけて ね！' },
  blend: { fr: 'Appuie sur le bouton !', ja: 'ボタン を おして ね！' },
  // reactions
  wait: { fr: ['Pas encore… ça cuit !', 'Attends un peu !'], ja: ['まだ だよ… やけて いる よ！', 'もう すこし まって ね！'] },
  smooth: { fr: ['C’est bien mélangé !', 'Tout lisse !'], ja: ['よく まざった！', 'なめらか！'] },
  clean: { fr: ['Tout propre !', 'Ça brille !'], ja: ['ピカピカ！', 'きれい に なった！'] },
  flat: { fr: 'Bien plat et tout rond !', ja: 'まるく ひらたく なった！' },
  flipped: { fr: ['Hop ! Retournée !', 'Youpi, elle vole !'], ja: ['えいっ！ ひっくりかえった！', 'くるりん！'] },
  baked: { fr: ['C’est doré !', 'Ça sent bon !'], ja: ['こんがり やけた！', 'いい におい！'] },
  good: { fr: ['Bien !', 'Super !', 'Bravo !'], ja: ['いいね！', 'じょうず！', 'すごい！'] },
  ready: { fr: (d) => `${cap(d)}, c’est prêt ! Donne à goûter !`, ja: (d) => `${d} が できた！ たべて もらおう！` },
  yum: { fr: ['Miam ! Délicieux, petit chef !', 'Miam miam ! Merci, chef !'], ja: ['おいしい！ すごい シェフ！', 'もぐもぐ… ありがとう、シェフ！'] },
};

const cap = (t) => t[0].toUpperCase() + t.slice(1);

export function recipePhrase(key, ...args) {
  const p = P[key][lang()];
  if (typeof p === 'function') return p(...args);
  return Array.isArray(p) ? pickOne(p) : p;
}
