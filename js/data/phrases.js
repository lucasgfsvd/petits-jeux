// Every sentence the games say, in each language.
// Japanese avoids the particle は so the voice never reads it "ha".
import { lang } from '../core/i18n.js';
import { pickOne } from '../core/ui.js';

const P = {
  bravo: {
    fr: ['Bravo !', 'Super !', 'Génial !', 'Très bien !', 'Oui !', 'Champion !'],
    ja: ['すごい！', 'やったね！', 'じょうず！', 'せいかい！', 'できた！', 'いいね！'],
  },
  again: {
    fr: ['Essaie encore !', 'Encore une fois !', 'Presque !'],
    ja: ['もういちど！', 'おしい！', 'もういっかい！'],
  },
  bigWin: { fr: ['Tu as gagné une étoile !'], ja: ['ほし を ゲット！'] },
  whereIs: {
    fr: (w) => `${w.startsWith('les ') ? 'Où sont' : 'Où est'} ${w} ?`,
    ja: (w) => `${w}、どこかな？`,
  },
  whoIs: { fr: (w) => `Qui est ${w} ?`, ja: (w) => `${w} かお、どれかな？` },
  findSame: { fr: ['Trouve le même !'], ja: ['おなじ の、どれかな？'] },
  howMany: { fr: ['Combien ?', 'Compte !'], ja: ['いくつ かな？', 'かぞえて みて！'] },
  more: { fr: ['Où il y en a le plus ?'], ja: ['どっち が おおい？'] },
  biggerNumber: { fr: ['Quel est le plus grand nombre ?'], ja: ['おおきい かず、どっち？'] },
  biggest: { fr: ['Touche le plus grand !'], ja: ['いちばん おおきい の、どれ？'] },
  smallest: { fr: ['Touche le plus petit !'], ja: ['いちばん ちいさい の、どれ？'] },
  popColor: { fr: (c) => `Les ballons ${c} !`, ja: (c) => `${c} の ふうせん を わって！` },
  popThe: { fr: (w) => `Touche ${w} !`, ja: (w) => `${w} を タッチ！` },
  popAll: { fr: ['Éclate les ballons !'], ja: ['ふうせん を わって！'] },
  popWord: { fr: ['POP !', 'PAF !', 'BOUM !'], ja: ['パン！', 'パーン！', 'ポン！'] },
  giantBalloon: { fr: ['Un ballon géant ! Tape trois fois !'], ja: ['おおきい ふうせん！ 3かい たたいて！'] },
  dragShadow: { fr: ['Mets chaque image sur son ombre !'], ja: ['かげ に あわせて ね！'] },
  sortIt: { fr: ['Range dans le bon panier !'], ja: ['ただしい かご に いれて ね！'] },
  memory: { fr: ['Trouve les paires !'], ja: ['おなじ カード を さがそう！'] },
  whatNext: { fr: ['Qu’est-ce qui vient après ?'], ja: ['つぎ、なにかな？'] },
  oddOne: { fr: ['Lequel est différent ?'], ja: ['なかま はずれ、どれかな？'] },
  inOrder: { fr: ['Touche dans l’ordre !'], ja: ['じゅんばん に タッチ！'] },
  smallToBig: { fr: ['Du plus petit au plus grand !'], ja: ['ちいさい じゅん に タッチ！'] },
  trace: { fr: ['Suis la lettre avec ton doigt !'], ja: ['ゆび で なぞって ね！'] },
  readIt: { fr: ['Lis le mot !'], ja: ['よんで みて！'] },
  startsWith: {
    fr: (l) => `Qu’est-ce qui commence par ${l} ?`,
    ja: (l) => `「${l}」 から はじまる の、どれ？`,
  },
  letter: { fr: (l) => `La lettre ${l}`, ja: (l) => `「${l}」` },
  plus: { fr: (a, b) => `${a} plus ${b} ?`, ja: (a, b) => `${a} たす ${b}、いくつ？` },
  minus: { fr: (a, b) => `${a} moins ${b} ?`, ja: (a, b) => `${a} ひく ${b}、いくつ？` },
  hungry: { fr: (w) => `J’ai faim ! Je veux ${w} !`, ja: (w) => `おなか すいた！ ${w} が たべたい！` },
  yum: { fr: ['Miam miam !', 'C’est bon !'], ja: ['もぐもぐ！', 'おいしい！'] },
  itIs: { fr: (w) => `C’est ${w} !`, ja: (w) => `${w} だよ！` },
  whatsMissing: { fr: ['Qui est parti ?'], ja: ['だれ が いなくなった？'] },
  lookCarefully: { fr: ['Regarde bien !'], ja: ['よく みて ね！'] },
  puzzle: { fr: ['Fais le puzzle !'], ja: ['パズル を つくろう！'] },
  costs: {
    fr: (n) => `Ça coûte ${n} ${n === 1 ? 'euro' : 'euros'}. Paie avec les pièces !`,
    ja: (n) => `${n} ユーロ です。 おかね を いれて ね！`,
  },
  euros: { fr: (n) => `${n} ${n === 1 ? 'euro' : 'euros'}`, ja: (n) => `${n} ユーロ` },
  colorIn: { fr: (s, c) => `Colorie ${s} en ${c} !`, ja: (s, c) => `${s} を ${c} で ぬって ね！` },
  paint: { fr: ['Dessine avec ton doigt !'], ja: ['ゆび で おえかき しよう！'] },
  playMusic: { fr: ['Joue de la musique !'], ja: ['おんがく を ならそう！'] },
  touchAnimals: { fr: ['Touche les animaux !'], ja: ['どうぶつ を タッチ して ね！'] },
  touchSky: { fr: ['Touche le ciel pour compter les étoiles !'], ja: ['そら を タッチ して、ほし を かぞえよう！'] },
};

/** say('whereIs', 'le chat') → "Où est le chat ?" (random variant for lists). */
export function phrase(key, ...args) {
  const p = P[key][lang()];
  return typeof p === 'function' ? p(...args) : pickOne(p);
}
