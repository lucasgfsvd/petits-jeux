// Shadows: carry each picture onto its silhouette (the same picture, in black).
import { placeHint, dropWrong } from './drop-kit.mjs';

const same = (p, slot) => !slot.classList.contains('filled') && p.innerHTML === slot.innerHTML;

export const step = (hand) => placeHint(hand, '.sh-slot:not(.filled)', same);
export const wrong = (hand) => dropWrong(hand, '.sh-piece', '.sh-slot', same);
