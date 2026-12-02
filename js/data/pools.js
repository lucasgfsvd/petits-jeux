// Pools that change with the language (letters: A–Z in French, kana in Japanese).
import { lang } from '../core/i18n.js';
import { latinLetters, kana } from './basics.js';

const VOWELS = new Set('AEIOU'.split(''));

/** Letters for a level: easy ones first. */
export const letters = (count = 99) => () => (lang() === 'ja' ? kana : latinLetters).slice(0, count);

/** Capital vowels first, then all — used by the 5-year-old letter games. */
export const easyLetters = () => (lang() === 'ja'
  ? kana.slice(0, 10)
  : latinLetters.filter((l) => VOWELS.has(l.ch) || 'BDLMPST'.includes(l.ch)));
