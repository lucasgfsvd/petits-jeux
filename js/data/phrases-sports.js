// Sentences for the sports games (kart race, football, basketball).
// Japanese avoids the particle は so the voice never reads it "ha".
import { lang } from '../core/i18n.js';
import { numbers } from './basics.js';

const n = (k) => numbers[Math.min(k, 20)][lang()];

const S = {
  pickDriver: { fr: 'Choisis ton pilote !', ja: 'ドライバー を えらんで ね！' },
  countdown: { fr: ['Trois', 'Deux', 'Un', 'Partez !'], ja: ['さん', 'に', 'いち', 'スタート！'] },
  steer: { fr: 'Pose ton doigt pour tourner. Attrape les étoiles !', ja: 'ゆび で ハンドル を きって ね。 ほし を あつめよう！' },
  lap: { fr: (k) => `Tour ${n(k)} !`, ja: (k) => `${n(k)} しゅうめ！` },
  lastLap: { fr: 'Dernier tour !', ja: 'さいご の いっしゅう！' },
  splash: { fr: ['Splash !', 'Oh, une flaque !'], ja: ['ばしゃっ！', 'みずたまり！'] },
  boost: { fr: ['Turbo !', 'Super vite !'], ja: ['ターボ！', 'はやい！'] },
  finish: { fr: 'Arrivée !', ja: 'ゴール！' },
  place: {
    fr: (p) => ['Bravo, tu es premier !', 'Bravo, tu es deuxième !', 'Bravo, tu es troisième !'][p],
    ja: (p) => ['やったね！ いちばん！', 'すごい！ にばん！', 'がんばった！ さんばん！'][p],
  },
  starsCaught: {
    fr: (k) => `Tu as attrapé ${n(k)} ${k > 1 ? 'étoiles' : 'étoile'} !`,
    ja: (k) => `ほし を ${n(k)} こ あつめた ね！`,
  },
  lapHud: { fr: (k) => `Tour ${n(k)} sur trois`, ja: (k) => `${n(k)} しゅうめ`, },
  kickIt: { fr: 'Glisse ton doigt sur le ballon pour tirer !', ja: 'ボール を ゆび で シュッ！ と けって ね！' },
  goal: { fr: (k) => `But ! Ça fait ${n(k)} !`, ja: (k) => `ゴール！ ${n(k)}！` },
  saved: { fr: ['Arrêté par le gardien !', 'Le gardien l’a attrapé !'], ja: ['キーパー が とめた！', 'おしい！ キーパー が キャッチ！'] },
  wide: { fr: ['Oh, à côté !', 'Presque !'], ja: ['あっ、はずれ！', 'おしい！'] },
  goalsTotal: { fr: (k) => `Tu as marqué ${n(k)} ${k > 1 ? 'buts' : 'but'} !`, ja: (k) => `ゴール ${n(k)} こ！ すごい！` },
  throwIt: { fr: 'Lance le ballon vers le panier !', ja: 'ボール を ゴール に なげて ね！' },
  basket: { fr: (k) => `Panier ! Ça fait ${n(k)} !`, ja: (k) => `はいった！ ${n(k)}！` },
  rim: { fr: ['Ouh, presque !', 'Encore !'], ja: ['おしい！', 'もう いっかい！'] },
};

/** sportsPhrase('lap', 2) — lists give a random variant. */
export function sportsPhrase(key, ...args) {
  const p = S[key][lang()];
  if (typeof p === 'function') return p(...args);
  return Array.isArray(p) ? p[Math.floor(Math.random() * p.length)] : p;
}

/** The countdown words, in order. */
export const countdownWords = () => S.countdown[lang()];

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
