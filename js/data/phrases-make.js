// Sentences for the kitchen, dress-up and ballet games, in each language.
// Japanese avoids the particle は (the iPad voice may read it "ha").
import { lang } from '../core/i18n.js';
import { pickOne } from '../core/ui.js';

const M = {
  // kitchen
  pickDish: { fr: 'Qu’est-ce qu’on cuisine ?', ja: 'なに を つくる？' },
  cook: { fr: 'Mets les ingrédients sur l’assiette !', ja: 'おさら に のせて ね！' },
  hungry: { fr: ['J’ai faim !', 'Miam, ça sent bon !'], ja: ['おなか ぺこぺこ！', 'いい におい！'] },
  yum: { fr: ['Miam miam ! C’est délicieux !', 'Miam ! Merci, chef !'], ja: ['もぐもぐ… おいしい！', 'おいしい！ ありがとう、シェフ！'] },
  myOrder: { fr: 'Voici ma commande :', ja: 'ちゅうもん です。' },
  orderDone: { fr: 'Exactement ma commande ! Bravo, chef !', ja: 'ちゅうもん どおり！ すごい シェフ！' },
  // the customer's reaction to the plate (mechanics/kitchen/react.js)
  love: { fr: ['Mon plat préféré ! Merci, chef !', 'Waouh ! Le meilleur du monde !'], ja: ['だいすきな りょうり！ ありがとう、シェフ！', 'わあ！ せかいいち おいしい！'] },
  funny: {
    fr: (o) => `Oh ! ${cap(countOf(o, 1))} ? Rigolo ! Miam quand même !`,
    ja: (o) => `えっ、${o.ja}？ おもしろい！ でも おいしい！`,
  },
  more: { fr: ['Miam ! Encore un peu, s’il te plaît ?', 'C’est bon ! Juste un peu plus ?'], ja: ['おいしい！ もう すこし ちょうだい？', 'おいしい！ もっと たべたいな？'] },
  emptyPlate: { fr: 'L’assiette est vide ! Ajoute quelque chose.', ja: 'おさら が からっぽ！ なにか のせて ね。' },
  // dress-up
  dressIntro: { fr: 'Glisse les vêtements sur lui !', ja: 'ふく を きせて あげて ね！' },
  undress: { fr: 'On enlève tout ! On recommence.', ja: 'ぜんぶ ぬいだ よ！ もう いちど きせて ね。' },
  onStage: { fr: 'Sur scène ! Touche l’écran pour applaudir !', ja: 'ステージ だよ！ タッチ して おうえん しよう！' },
  tadam: { fr: 'Tadam !', ja: 'じゃーん！' },
  cheer: { fr: ['Bravo !', 'Super star !', 'Quelle danse !'], ja: ['すてき！', 'かっこいい！', 'じょうず！'] },
  takeOff: { fr: (w) => `On enlève ${w}.`, ja: (w) => `${w}、ぬいだ よ。` },
  // ballet
  balletIntro: { fr: 'Touche le mouvement qui brille !', ja: 'ひかって いる うごき を タッチ！' },
  perfect: { fr: 'Parfait !', ja: 'かんぺき！' },
  good: { fr: 'Bien !', ja: 'いいね！' },
  bow: { fr: 'La révérence ! Bravo !', ja: 'おじぎ！ はくしゅ！' },
};

const cap = (t) => t[0].toUpperCase() + t.slice(1);
const COUNT_JA = ['', 'ひとつ', 'ふたつ', 'みっつ', 'よっつ', 'いつつ'];
const COUNT_FR = ['', 'un', 'deux', 'trois', 'quatre', 'cinq'];

export function makePhrase(key, ...args) {
  const p = M[key][lang()];
  if (typeof p === 'function') return p(...args);
  return Array.isArray(p) ? pickOne(p) : p;
}

/** "deux tomates" / "トマト ふたつ" for an ingredient item {fr, ja, f}. */
export function countOf(item, n) {
  if (lang() === 'ja') return `${item.ja} ${COUNT_JA[n] || n}`;
  const noun = item.fr.replace(/^(le |la |les |l’|l')/, '');
  if (n === 1) return `${item.f || /^la /.test(item.fr) ? 'une' : 'un'} ${noun}`;
  const plural = /[sxz]$/.test(noun) ? noun : `${noun}s`;
  return `${COUNT_FR[n] || n} ${plural}`;
}
