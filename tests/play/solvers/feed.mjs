// Feeding: carry the asked food into the animal's mouth; another food is refused.
import { placeHint, dropWrong } from './drop-kit.mjs';

export const step = (hand) => placeHint(hand, '.fd-animal');
export const wrong = (hand) => dropWrong(hand, '.fd-food', '.fd-animal');
