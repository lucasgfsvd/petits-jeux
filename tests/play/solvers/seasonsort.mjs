// Months into season baskets: try the baskets until the right one takes it.
import { placeHint } from './drop-kit.mjs';

export const step = (hand) => placeHint(hand, '.ss-basket');
