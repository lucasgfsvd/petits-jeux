// Sentences for the kart race, in each language.
// Japanese avoids the particle は so the voice never reads it "ha".
// Colours come in bare (fr "rouge", ja "あか"): "le kart rouge", "あか の カート".
import { lang } from '../core/i18n.js';
import { numbers } from './basics.js';

const n = (k) => numbers[Math.min(k, 20)][lang()];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const FR_RANK = ['premier', 'deuxième', 'troisième', 'quatrième'];
const JA_RANK = ['いちばん', 'にばん', 'さんばん', 'よんばん'];

const K = {
  pickTrack: { fr: 'Choisis ta piste !', ja: 'コース を えらんで ね！' },
  trackIs: { fr: (w) => `${cap(w)} !`, ja: (w) => `${w} の コース！` },
  pickKart: { fr: 'Choisis ton kart !', ja: 'カート を えらんで ね！' },
  kartIs: { fr: (c) => `Le kart ${c} !`, ja: (c) => `${c} の カート！` },
  countdown: { fr: ['Trois', 'Deux', 'Un', 'Partez !'], ja: ['さん', 'に', 'いち', 'スタート！'] },
  steer: {
    fr: 'Appuie à gauche ou à droite pour tourner !',
    ja: 'ひだり か みぎ を おして、まがろう！',
  },
  left: { fr: 'À gauche !', ja: 'ひだり！' },
  right: { fr: 'À droite !', ja: 'みぎ！' },
  lap: { fr: (k) => `Tour ${n(k)} !`, ja: (k) => `${n(k)} しゅうめ！` },
  lastLap: { fr: 'Dernier tour !', ja: 'さいご の いっしゅう！' },
  starCount: { fr: (k) => `${cap(n(k))} !`, ja: (k) => `${n(k)}！` },
  boost: { fr: ['Turbo !', 'Super vite !'], ja: ['ターボ！', 'はやい！'] },
  giftTurbo: { fr: 'Un cadeau ! Turbo arc-en-ciel !', ja: 'プレゼント！ にじいろ ターボ！' },
  giftStars: { fr: 'Un cadeau ! Trois étoiles !', ja: 'プレゼント！ ほし が みっつ！' },
  edge: { fr: ['Boing !', 'Hop, on reste sur la route !'], ja: ['ぽよん！', 'みち に もどろう！'] },
  bumpKart: { fr: (c) => `Oups ! Pardon, kart ${c} !`, ja: (c) => `おっと！ ${c} の カート、ごめん ね！` },
  pass: { fr: (c) => `Tu dépasses le kart ${c} !`, ja: (c) => `${c} の カート を ぬいた！` },
  position: { fr: (p) => `Tu es ${FR_RANK[p]} !`, ja: (p) => `いま ${JA_RANK[p]}！` },
  lapHud: { fr: (k, all) => `Tour ${n(k)} sur ${n(all)}`, ja: (k, all) => `${n(all)} しゅう の ${n(k)} しゅうめ` },
  finish: { fr: 'Arrivée !', ja: 'ゴール！' },
  place: {
    fr: (p) => ['Bravo ! Tu es premier !', 'Bravo ! Tu es deuxième !', 'Bravo ! Tu es troisième !',
      'Bravo ! Tu as fini la course !'][p],
    ja: (p) => ['やったね！ いちばん！', 'すごい！ にばん！', 'すごい！ さんばん！', 'ゴール できた ね！ よく がんばった！'][p],
  },
  podiumStep: {
    fr: (p, c) => `${cap(FR_RANK[p])} : le kart ${c}`,
    ja: (p, c) => `${JA_RANK[p]}、${c} の カート`,
  },
  starsCaught: {
    fr: (k) => (!k ? 'Bravo, pilote !' : k > 20 ? 'Tu as attrapé plein d’étoiles !'
      : `Tu as attrapé ${n(k)} ${k > 1 ? 'étoiles' : 'étoile'} !`),
    ja: (k) => (!k ? 'すごい ドライバー！' : k > 20 ? 'ほし を たくさん あつめた ね！' : `ほし を ${n(k)} こ あつめた ね！`),
  },
  again: { fr: 'Encore une course !', ja: 'もう いっかい！' },
};

/** kartPhrase('lap', 2) — lists give a random variant. */
export function kartPhrase(key, ...args) {
  const p = K[key][lang()];
  if (typeof p === 'function') return p(...args);
  return Array.isArray(p) ? p[Math.floor(Math.random() * p.length)] : p;
}

/** The countdown words, in order. */
export const kartCountdown = () => K.countdown[lang()];
