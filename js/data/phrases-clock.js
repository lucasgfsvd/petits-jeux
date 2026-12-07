// What the touchable clock says, in each language: any time to 5 minutes,
// the challenge, and the "what do we do now?" pictures.
// Japanese avoids the particle は so the voice never reads it "ha".
import { lang } from '../core/i18n.js';

const FR_H = ['douze', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze'];
const JA_H = ['じゅうにじ', 'いちじ', 'にじ', 'さんじ', 'よじ', 'ごじ', 'ろくじ', 'しちじ', 'はちじ', 'くじ', 'じゅうじ', 'じゅういちじ', 'じゅうにじ'];
const FR_M = { 5: 'cinq', 10: 'dix', 20: 'vingt', 25: 'vingt-cinq' };
const JA_M = { 5: 'ごふん', 10: 'じゅっぷん', 15: 'じゅうごふん', 20: 'にじゅっぷん', 25: 'にじゅうごふん',
  35: 'さんじゅうごふん', 40: 'よんじゅっぷん', 45: 'よんじゅうごふん', 50: 'ごじゅっぷん', 55: 'ごじゅうごふん' };

const h12 = (h) => ((h % 12) + 12) % 12 || 12;
const frHours = (h) => `${FR_H[h12(h)]} ${h12(h) === 1 ? 'heure' : 'heures'}`;

/** "trois heures et quart", "quatre heures moins vingt" / "さんじ じゅうごふん", "さんじはん" (m: multiple of 5) */
export function timeWords(h, m) {
  if (lang() === 'ja') {
    if (m === 0) return JA_H[h12(h)];
    if (m === 30) return `${JA_H[h12(h)]}はん`;
    return `${JA_H[h12(h)]} ${JA_M[m]}`;
  }
  if (m === 0) return frHours(h);
  if (m === 15) return `${frHours(h)} et quart`;
  if (m === 30) return `${frHours(h)} et demie`;
  if (m === 45) return `${frHours(h + 1)} moins le quart`;
  if (m < 30) return `${frHours(h)} ${FR_M[m]}`;
  return `${frHours(h + 1)} moins ${FR_M[60 - m]}`;
}

/** "Il est trois heures et quart." / "いま、さんじ じゅうごふん。" */
export const sayTime = (h, m) => (lang() === 'ja' ? `いま、${timeWords(h, m)}。` : `Il est ${timeWords(h, m)}.`);

const P = {
  intro: {
    fr: 'Tourne les aiguilles et écoute l’heure !',
    ja: 'とけい の はり を まわして、じかん を きいて ね！',
  },
  introSimple: {
    fr: 'Tourne la petite aiguille et écoute l’heure !',
    ja: 'みじかい はり を まわして、じかん を きいて ね！',
  },
  setTo: { fr: (t) => `Mets l’horloge sur ${t} !`, ja: (t) => `とけい を ${t} に して ね！` },
  notYet: {
    fr: (now, t) => `Là, il est ${now}. Essaie encore : ${t} !`,
    ja: (now, t) => `いま、${now}。 もう いちど、${t} に して ね！`,
  },
  wellDone: { fr: (t) => `Bravo ! Il est ${t} !`, ja: (t) => `やったね！ ${t}！` },
};

export function clockPhrase(key, ...args) {
  const p = P[key][lang()];
  return typeof p === 'function' ? p(...args) : p;
}

// What we do at each hour of the day (24 h), shown next to the clock.
const A = (from, e, fr, ja) => ({ from, e, fr, ja });
const ACTIVITIES = [
  A(0, '🌙', 'Chut… tout le monde dort.', 'しーっ、みんな ねて いる よ。'),
  A(7, '🌅', 'C’est l’heure de se lever !', 'おきる じかん！'),
  A(8, '🥣', 'C’est l’heure du petit-déjeuner !', 'あさごはん の じかん！'),
  A(9, '🏫', 'C’est l’heure de l’école !', 'がっこう の じかん！'),
  A(12, '🍽️', 'C’est l’heure du déjeuner !', 'おひるごはん の じかん！'),
  A(14, '🏫', 'On retourne à l’école.', 'また がっこう だ よ。'),
  A(16, '🛝', 'C’est l’heure du parc !', 'こうえん で あそぶ じかん！'),
  A(18, '🍲', 'C’est l’heure du dîner !', 'ばんごはん の じかん！'),
  A(19, '🛁', 'C’est l’heure du bain !', 'おふろ の じかん！'),
  A(20, '🛌', 'C’est l’heure d’aller au lit !', 'ねる じかん！'),
  A(21, '🌙', 'Chut… tout le monde dort.', 'しーっ、みんな ねて いる よ。'),
];

/** The activity for hour h (0–23). */
export const activityAt = (h) => [...ACTIVITIES].reverse().find((a) => h >= a.from);

/** Morning / afternoon / evening / night for hour h, with its sky colour. */
export function skyAt(h) {
  if (h >= 6 && h < 8) return { e: '🌅', bg: 'linear-gradient(#ffcc80, #ffe0b2)', fr: 'le matin', ja: 'あさ' };
  if (h >= 8 && h < 12) return { e: '☀️', bg: 'linear-gradient(#4fc3f7, #b3e5fc)', fr: 'le matin', ja: 'あさ' };
  if (h >= 12 && h < 18) return { e: '🌞', bg: 'linear-gradient(#29b6f6, #81d4fa)', fr: 'l’après-midi', ja: 'ひる' };
  if (h >= 18 && h < 21) return { e: '🌇', bg: 'linear-gradient(#ff8a65, #7e57c2)', fr: 'le soir', ja: 'ゆうがた' };
  return { e: '🌙', bg: 'linear-gradient(#1a237e, #4a148c)', fr: 'la nuit', ja: 'よる' };
}
