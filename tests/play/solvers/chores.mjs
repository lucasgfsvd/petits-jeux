// La maison / おてつだい (js/mechanics/chores.js): each round is one chore
// (ctx.last). Carry chores (pets, toys, laundry, bed, shopping, table): carry
// the glowing thing onto each candidate place until one keeps it. Tool chores
// (plants, dishes, sweep, fish) are in chores-kit.mjs.
import { placeHint } from './drop-kit.mjs';
import * as tools from './chores-kit.mjs';

export const timeout = 45000;

const PLACES = {
  pets: '.ch-petbowl',
  toys: '.ch-box, .ch-shelf',
  laundry: '.ch-sbasket, .ch-line',
  bed: '.ch-slot2:not(.made)',
  shopping: '.ch-fridge, .ch-cupboard',
  table: '.ch-mat',
};

const chore = (hand) => hand.ctx((c) => c.last?.id || null);

export async function step(hand) {
  const id = await chore(hand);
  if (tools[id]) {
    if (!(await tools[id](hand))) await hand.sleep(200);
    return;
  }
  if (PLACES[id]) await placeHint(hand, PLACES[id]);
}

/** Bed: the blanket onto the pillow's outline must slide back. */
export async function wrong(hand) {
  if ((await chore(hand)) !== 'bed') return false;
  const slots = await hand.all('.ch-slot2');
  const blanket = await hand.hint();
  return !!(blanket && slots[1] && (await hand.drag(blanket, slots[1])));
}
