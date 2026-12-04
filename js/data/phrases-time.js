// Telling the time (clock game), in each language.
import { lang } from '../core/i18n.js';

const FR_H = ['', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze'];
const JA_H = ['', 'いちじ', 'にじ', 'さんじ', 'よじ', 'ごじ', 'ろくじ', 'しちじ', 'はちじ', 'くじ', 'じゅうじ', 'じゅういちじ', 'じゅうにじ'];

const next = (h) => (h % 12) + 1;
const FR_FMT = (h) => `${FR_H[h]} ${h === 1 ? 'heure' : 'heures'}`;

/** "Il est trois heures et quart / et demie / moins le quart" — "さんじじゅうごふん" (m: 0, 15, 30, 45) */
export function timeText(h, m) {
  if (lang() === 'ja') {
    if (m === 30) return `${JA_H[h]}はん`;
    if (m === 15) return `${JA_H[h]}じゅうごふん`;
    if (m === 45) return `${JA_H[h]}よんじゅうごふん`;
    return JA_H[h];
  }
  if (m === 45) return `Il est ${FR_FMT(next(h))} moins le quart`;
  const base = `Il est ${FR_FMT(h)}`;
  if (m === 15) return `${base} et quart`;
  return m ? `${base} et demie` : base;
}

/** Digital-clock round: find the clock face showing the same time. */
export const sameClock = () => (lang() === 'ja' ? 'おなじ じかん の とけい、どれ？' : 'Quelle horloge montre la même heure ?');

/** The instruction: find the clock showing that time. */
export function findClock(h, m) {
  const t = timeText(h, m);
  return lang() === 'ja' ? `${t}、どの とけい かな？` : `${t}. Trouve la bonne horloge !`;
}
