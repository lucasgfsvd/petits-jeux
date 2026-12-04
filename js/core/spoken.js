// "Everything on screen says itself when touched."
// - spokenOf(item): the word for a data item (a word, a number, a letter…) or null.
// - speakable(el, text): mark a non-button element so touching it says `text`
//   (the game shell listens for [data-say] on every screen).
// Answer cards don't need it: choose() names a wrong card by itself, and a
// mechanic says the right answer after a right tap.
import { word } from './i18n.js';

export function spokenOf(item) {
  if (item == null) return null;
  if (typeof item === 'string' || typeof item === 'number') return String(item);
  if (typeof item.fr === 'string' && typeof item.ja === 'string') return word(item);
  return null;
}

/** Make el say `text` (a string, or a function evaluated at touch time) when touched. */
export function speakable(el, text) {
  if (text == null || text === '') return el;
  if (typeof text === 'function') {
    el.dataset.say = '';
    el._say = text;
  } else {
    el.dataset.say = text;
  }
  el.classList.add('speakable');
  return el;
}

/** The text a [data-say] element should say right now. */
export const sayTextOf = (el) => (el._say ? el._say() : el.dataset.say);
