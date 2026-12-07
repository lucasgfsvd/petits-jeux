// Sentences for football and basketball (the kart race has phrases-kart.js).
// Japanese avoids the particle は so the voice never reads it "ha".
import { lang } from '../core/i18n.js';
import { numbers } from './basics.js';

const n = (k) => numbers[Math.min(k, 20)][lang()];

const S = {
  kickIt: { fr: 'Glisse ton doigt sur le ballon pour tirer !', ja: 'ボール を ゆび で シュッ！ と けって ね！' },
  goal: { fr: (k) => `But ! Ça fait ${n(k)} !`, ja: (k) => `ゴール！ ${n(k)}！` },
  saved: { fr: ['Arrêté par le gardien !', 'Le gardien l’a attrapé !'], ja: ['キーパー が とめた！', 'おしい！ キーパー が キャッチ！'] },
  wide: { fr: ['Oh, à côté !', 'Presque !'], ja: ['あっ、はずれ！', 'おしい！'] },
  goalsTotal: { fr: (k) => `Tu as marqué ${n(k)} ${k > 1 ? 'buts' : 'but'} !`, ja: (k) => `ゴール ${n(k)} こ！ すごい！` },
  throwIt: { fr: 'Lance le ballon vers le panier !', ja: 'ボール を ゴール に なげて ね！' },
  basket: { fr: (k) => `Panier ! Ça fait ${n(k)} !`, ja: (k) => `はいった！ ${n(k)}！` },
  rim: { fr: ['Ouh, presque !', 'Encore !'], ja: ['おしい！', 'もう いっかい！'] },
};

/** sportsPhrase('goal', 2) — lists give a random variant. */
export function sportsPhrase(key, ...args) {
  const p = S[key][lang()];
  if (typeof p === 'function') return p(...args);
  return Array.isArray(p) ? p[Math.floor(Math.random() * p.length)] : p;
}

// Things that say their name when touched.
export const sportsWords = {
  ball: { fr: 'le ballon', ja: 'ボール' },
  goal: { fr: 'le but', ja: 'ゴール' },
  keeper: { fr: 'le gardien de but', ja: 'ゴールキーパー' },
  hoop: { fr: 'le panier', ja: 'バスケット ゴール' },
  basketball: { fr: 'le ballon de basket', ja: 'バスケット ボール' },
  kart: { fr: 'le kart', ja: 'カート' },
  star: { fr: 'l’étoile', ja: 'ほし' },
  flag: { fr: 'le drapeau', ja: 'はた' },
};
