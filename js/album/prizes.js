// The prizes won by filling album pages, kept on the iPad (store key
// 'prizes': ids, oldest first). Page p gives PRIZES[p] (data/prizes.js); the
// games read what was won: the kart race (kart/prize-karts.js), the fox's hat
// (jump/fox-hat.js), dress-up (dressup/prizes.js).
import { get, set } from '../core/store.js';
import { PRIZES } from '../data/prizes.js';

/** The prize a page gives when it is full (null past the last prize). */
export const prizeOfPage = (p) => PRIZES[p] || null;

/** Prize ids won so far. */
export const wonPrizeIds = () => get('prizes') || [];

/** Prizes won of one kind ('kart' | 'hat' | 'outfit'), oldest first. */
export const wonPrizes = (kind) => PRIZES.filter((p) => p.kind === kind && wonPrizeIds().includes(p.id))
  .sort((a, b) => wonPrizeIds().indexOf(a.id) - wonPrizeIds().indexOf(b.id));

/** Page p is full: keep its prize (once) → the prize, or null. */
export function givePrize(p) {
  const prize = prizeOfPage(p);
  if (!prize) return null;
  if (!wonPrizeIds().includes(prize.id)) set('prizes', [...wonPrizeIds(), prize.id]);
  return prize;
}
