// Words and sentences for "Super Araignée" (スパイダー ヒーロー,
// js/mechanics/spiderhero.js): an original spider-powered hero who catches
// silly little thieves in a web and gives back what they took. Japanese
// avoids the particle は (the iPad voice may read it "ha").
import { lang } from '../core/i18n.js';
import { pickOne } from '../core/ui.js';

export const HERO = { fr: 'Super Araignée', ja: 'スパイダー ヒーロー' };

// What each thief took, and who gets it back (`mine`: "Youpi, mes ballons !").
const LOOT = {
  balloons: { e: '🎈', fr: 'les ballons', ja: 'ふうせん', mine: 'mes ballons', to: '👧' },
  lolly: { e: '🍭', fr: 'la sucette', ja: 'キャンディ', mine: 'ma sucette', to: '🧒' },
  teddy: { e: '🧸', fr: 'le nounours', ja: 'くまちゃん', mine: 'mon nounours', to: '👦' },
  cookies: { e: '🍪', fr: 'les biscuits', ja: 'クッキー', mine: 'mes biscuits', to: '👵' },
  bananas: { e: '🍌', fr: 'les bananes', ja: 'バナナ', mine: 'mes bananes', to: '👴' },
};

// The silly thieves. art: an emoji, or 'slime' (drawn in CSS, spiderhero/villains.js).
export const VILLAINS = [
  { id: 'robber', art: '🦹', fr: 'le voleur masqué', ja: 'マスク の どろぼう', loot: LOOT.balloons },
  { id: 'slime', art: 'slime', fr: 'le slime vert', ja: 'みどり の スライム', loot: LOOT.lolly },
  { id: 'robot', art: '🤖', fr: 'le robot', ja: 'ロボット', loot: LOOT.teddy },
  { id: 'raccoon', art: '🦝', fr: 'le raton laveur', ja: 'アライグマ', loot: LOOT.cookies },
  { id: 'monkey', art: '🐒', fr: 'le singe', ja: 'おさる', loot: LOOT.bananas },
];

// The hats of the "which hat?" rounds (big world): masculine French (le chapeau).
export const HATS = [
  { id: 'red', c: '#e53935', fr: 'rouge', ja: 'あかい' },
  { id: 'blue', c: '#1e88e5', fr: 'bleu', ja: 'あおい' },
  { id: 'yellow', c: '#fdd835', fr: 'jaune', ja: 'きいろい' },
  { id: 'green', c: '#43a047', fr: 'vert', ja: 'みどり の' },
  { id: 'white', c: '#fafafa', fr: 'blanc', ja: 'しろい' },
];

// Who else gets balloons back when several robbers took them.
export const KIDS = ['👧', '🧒', '👦', '👶', '🧑'];

const NUM = {
  fr: ['Un !', 'Deux !', 'Trois !', 'Quatre !', 'Cinq !', 'Six !'],
  ja: ['いち！', 'に！', 'さん！', 'よん！', 'ご！', 'ろく！'],
};

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const P = {
  // first instructions: one action, at most 45 characters in French
  catchAll: { fr: 'Attrape les petits voleurs !', ja: 'どろぼう を つかまえよう！' },
  catchOne: { fr: (v) => `Attrape ${v.fr} !`, ja: (v) => `${v.ja} を つかまえて！` },
  catchHat: { fr: (c) => `Attrape le voleur au chapeau ${c.fr} !`, ja: (c) => `${c.ja} ぼうし の どろぼう を つかまえて！` },
  caught: { fr: ['Attrapé !', 'Hop, dans la toile !', 'Pris dans la toile !'], ja: ['つかまえた！', 'クモ の いと で ぐるぐる！', 'やったね！'] },
  notMe: { fr: ['Hi hi, pas moi !', 'Pas moi !'], ja: ['ぼく じゃ ないよ！', 'ちがう よー！'] },
  thanks: { fr: (l) => `Youpi, ${l.mine} !`, ja: (l) => `わーい、 ${l.ja} が もどった！` },
  allDone: {
    fr: ['Bravo, Super Araignée !', 'La ville est tranquille !', 'Tous en prison ! Bravo !'],
    ja: ['やったね、 スパイダー ヒーロー！', 'まち が へいわ に なった！', 'みんな つかまえた！'],
  },
  van: { fr: 'Pin-pon, à la prison !', ja: 'ピーポー、 けいさつ へ！' },
};

/** shSay('caught') → a random variant; shSay('catchOne', villain) → a sentence. */
export function shSay(key, ...args) {
  const p = P[key][lang()];
  if (typeof p === 'function') return p(...args);
  return Array.isArray(p) ? pickOne(p) : p;
}

/** "Un !", "Deux !"… (いち！, に！…) */
export const countSay = (n) => NUM[lang()][n - 1] || String(n);

/** "Le robot !" — a villain's name said alone. */
export const villainName = (v) => (lang() === 'fr' ? `${cap(v.fr)} !` : `${v.ja}！`);
