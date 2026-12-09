// Jigsaw: carry the glowing piece onto the empty places until one takes it.
import { placeHint } from './drop-kit.mjs';

export const step = (hand) => placeHint(hand, '.pz-slot:empty');
