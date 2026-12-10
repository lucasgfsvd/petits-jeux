// The pet (js/mechanics/pet.js): carry the glowing thing (food, teddy,
// blanket) onto the pet, rub the sponge over the next mud spot, or touch the
// glowing button (the shower, the lamp). Wrong: another food (big world).
import { placeHint } from './drop-kit.mjs';

export const timeout = 40000;

export async function step(hand) {
  const hint = await hand.hint();
  if (!hint) return hand.sleep(200);
  const what = await hint.evaluate((el) => (el.matches('.pet-food, .pet-blanket, .pet-teddy') ? 'carry' : el.hasAttribute('data-grab') ? 'rub' : 'tap'));
  if (what === 'carry') return placeHint(hand, '.pet-body');
  if (what === 'tap') { await hand.tap(hint); return hand.sleep(400); }
  const spot = await hand.one('.pet-spot:not(.clean)');
  if (spot) await hand.drag(hint, spot, { steps: 10 });
  return hand.sleep(250);
}

/** Big world: a food the pet does not want, onto the pet, must slide back. */
export async function wrong(hand) {
  const hint = await hand.hint();
  if (!hint || !(await hint.evaluate((el) => el.matches('.pet-food')))) return false;
  const want = await hint.evaluate((el) => el.textContent);
  const pet = await hand.one('.pet-body');
  for (const food of await hand.all('.pet-food')) {
    if ((await food.evaluate((el) => el.textContent)) !== want) return hand.drag(food, pet);
  }
  return false;
}
