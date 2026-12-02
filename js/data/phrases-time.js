// Telling the time (clock game), in each language.
import { lang } from '../core/i18n.js';

const FR_H = ['', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze'];
const JA_H = ['', 'いちじ', 'にじ', 'さんじ', 'よじ', 'ごじ', 'ろくじ', 'しちじ', 'はちじ', 'くじ', 'じゅうじ', 'じゅういちじ', 'じゅうにじ'];

/** "Il est trois heures et demie" / "さんじはん" */
export function timeText(h, m) {
  if (lang() === 'ja') return `${JA_H[h]}${m ? 'はん' : ''}`;
  const base = `Il est ${FR_H[h]} ${h === 1 ? 'heure' : 'heures'}`;
  return m ? `${base} et demie` : base;
}

/** The instruction: find the clock showing that time. */
export function findClock(h, m) {
  const t = timeText(h, m);
  return lang() === 'ja' ? `${t}、どの とけい かな？` : `${t}. Trouve la bonne horloge !`;
}
