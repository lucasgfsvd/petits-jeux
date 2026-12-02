// Sticker sheets for the painting studio. Every sticker has its word, so
// picking one says its name in the current language.
import { allAnimals } from './words-living.js';
import { fruits, food } from './words-food.js';
import { vehicles, music, clothes } from './words-things.js';
import { sky } from './words-world.js';

const S = (id, e, fr, ja) => ({ id, e, fr, ja });

const fun = [
  S('heart', '❤️', 'le cœur', 'ハート'),
  S('sparkles', '✨', 'les étincelles', 'キラキラ'),
  S('flower', '🌸', 'la fleur', 'はな'),
  S('sunflower', '🌻', 'le tournesol', 'ひまわり'),
  S('tree', '🌳', 'l’arbre', 'き'),
  S('mushroom', '🍄', 'le champignon', 'きのこ'),
  S('balloon', '🎈', 'le ballon', 'ふうせん'),
  S('gift', '🎁', 'le cadeau', 'プレゼント'),
  S('crown', '👑', 'la couronne', 'おうかん'),
  S('gem', '💎', 'le diamant', 'ほうせき'),
  S('house', '🏠', 'la maison', 'いえ'),
  S('castle', '🏰', 'le château', 'おしろ'),
  S('ghost', '👻', 'le fantôme', 'おばけ'),
  S('robot', '🤖', 'le robot', 'ロボット'),
  S('alien', '👽', 'l’extraterrestre', 'うちゅうじん'),
  S('fairy', '🧚', 'la fée', 'ようせい'),
  S('princess', '👸', 'la princesse', 'おひめさま'),
  S('superhero', '🦸', 'le super-héros', 'ヒーロー'),
  S('smile', '😀', 'le sourire', 'えがお'),
  S('cool', '😎', 'les lunettes de soleil', 'サングラス'),
  S('party', '🥳', 'la fête', 'パーティー'),
  S('kiss', '😘', 'le bisou', 'チュー'),
  S('snowman', '⛄', 'le bonhomme de neige', 'ゆきだるま'),
  S('fire', '🔥', 'le feu', 'ひ'),
];

/** Sheets shown as tabs in the sticker drawer: the tab icon + the stickers. */
export const stickerSheets = [
  { icon: '❤️', items: fun },
  { icon: '🐶', items: allAnimals },
  { icon: '🚗', items: vehicles },
  { icon: '🍓', items: [...fruits, ...food] },
  { icon: '🌈', items: [...sky, ...music, ...clothes] },
];
