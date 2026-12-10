// The train set (js/mechanics/train.js): carry the glowing track piece into a
// gap of the same shape (tap-to-carry first, then a drag), and once the track
// is whole touch the glowing engine. Wrong: a piece into a gap of another shape.
import { placeHint, dropWrong } from './drop-kit.mjs';

const fits = (piece, gap) => piece.dataset.shape === gap.dataset.shape;

export async function step(hand) {
  const hint = await hand.hint();
  if (!hint) return hand.sleep(200);
  if (await hint.evaluate((el) => el.classList.contains('tn-piece'))) return placeHint(hand, '.tn-gap:not(.filled)', fits);
  await hand.tap(hint);
  return hand.sleep(500);
}

export const wrong = (hand) => dropWrong(hand, '.tn-piece:not(.done)', '.tn-gap:not(.filled)', fits);
