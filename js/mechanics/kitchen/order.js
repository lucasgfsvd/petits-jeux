// The 5-year-old's order ticket: "2 🍅  1 🧀" — counting hidden in cooking.
import { h, sample, randInt } from '../../core/ui.js';
import { speakable } from '../../core/spoken.js';
import { countOf } from '../../data/phrases-make.js';
import { iconOf } from './icon.js';

/** 2 order lines for a dish: [{ ing, n }]. */
export function makeOrder(dish) {
  const max = dish.mode === 'stack' ? 2 : 3;
  return sample(dish.ingredients.filter((i) => i.order), 2).map((ing) => ({ ing, n: randInt(1, max) }));
}

export const orderText = (order) => order.map(({ ing, n }) => countOf(ing, n)).join(', ');

/** Exactly the asked amount of each ordered ingredient. */
export const orderMatches = (order, counts) => order.every(({ ing, n }) => (counts.get(ing.id) || 0) === n);

/** The ticket drawn in the customer's speech bubble; each line says itself. */
export function ticket(order) {
  return h('div', { class: 'k-ticket' }, ...order.map(({ ing, n }) =>
    speakable(h('div', { class: 'k-line' }, h('b', {}, String(n)), iconOf(ing)), () => countOf(ing, n))));
}
