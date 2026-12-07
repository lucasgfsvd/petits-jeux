// Sticker sheets for the painting studio (about 300 stickers). Every sticker
// has its word, so picking one says its name in the current language.
// The sheets themselves live in js/data/stickers/.
import { allAnimals } from './words-living.js';
import { fruits, food } from './words-food.js';
import { clothes } from './words-things.js';
import { sky } from './words-world.js';
import { party, magic, faces, hearts } from './stickers/magic.js';
import { dinos, space, sea, nature } from './stickers/world.js';
import { sports, music, vehicles, sweets } from './stickers/play.js';

/** Sheets shown as tabs in the sticker drawer: the tab icon + the stickers. */
export const stickerSheets = [
  { icon: '🎈', items: party },
  { icon: '🐶', items: allAnimals },
  { icon: '🦖', items: dinos },
  { icon: '🚀', items: space },
  { icon: '👑', items: magic },
  { icon: '⚽', items: sports },
  { icon: '🐠', items: sea },
  { icon: '🎸', items: music },
  { icon: '🚗', items: vehicles },
  { icon: '🍓', items: [...fruits, ...food] },
  { icon: '🍭', items: sweets },
  { icon: '😀', items: faces },
  { icon: '💖', items: hearts },
  { icon: '🌷', items: nature },
  { icon: '🌈', items: [...sky, ...clothes] },
];
