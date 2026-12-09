// Sorting: carry each thing into the baskets until the right one takes it.
import { placeHint } from './drop-kit.mjs';

export const step = (hand) => placeHint(hand, '.so-basket');
