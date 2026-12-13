// How each world's home screen is arranged: rows of picture cards (after the
// Continue row of the last games played, home-grid.js), one row per kind,
// play first. EVERY game has its own card (no folders, no hidden quizzes):
// the children must see what there is. The bags (mech 'bag',
// js/mechanics/bag.js: the find-it tour and the surprise 🎁 mixes) lead the
// rows of their topic, their member games follow as cards of their own.
// On the rows: game ids from catalog-small.js / catalog-big.js, without the
// s-/b- prefix. A game not listed here (nor in a bag listed here) is not
// shown. A new game = a catalog entry + its id on a row below. A world may
// leave a row out.

export const SHELVES = [
  { id: 'play', icon: '🎮', name: { fr: 'Jouer', ja: 'あそぼう' } },
  { id: 'animals', icon: '🐾', name: { fr: 'Les animaux', ja: 'どうぶつ' } },
  { id: 'music', icon: '🎵', name: { fr: 'Musique', ja: 'おんがく' } },
  { id: 'stories', icon: '📚', name: { fr: 'Histoires', ja: 'おはなし' } },
  { id: 'create', icon: '🎨', name: { fr: 'Créer', ja: 'つくろう' } },
  { id: 'think', icon: '🧩', name: { fr: 'Réfléchir', ja: 'かんがえよう' } },
  { id: 'find', icon: '🔍', name: { fr: 'Cherche et trouve', ja: 'さがして みよう' } },
  { id: 'learn', icon: '🧠', name: { fr: 'Apprendre', ja: 'まなぼう' } },
  { id: 'numbers', icon: '🔢', name: { fr: 'Les nombres', ja: 'かず' } },
  { id: 'letters', icon: '🔤', name: { fr: 'Les lettres', ja: 'もじ' } },
  { id: 'time', icon: '🕒', name: { fr: 'Le temps', ja: 'じかん' } },
];

/** The first row: the last games played in this world (filled by home-grid.js). */
export const CONTINUE = { id: 'continue', icon: '⏯️', name: { fr: 'On continue', ja: 'つづき' }, size: 3 };

export const LAYOUT = {
  small: {
    play: ['spiderhero', 'trampoline', 'jump', 'kart', 'cars', 'lava', 'balloons', 'football', 'basketball', 'hotcold', 'rocket', 'train', 'flytrip'],
    animals: ['fishing', 'dino', 'pet', 'farm', 'zoo', 'feed', 'sounds'],
    music: ['dance', 'xylophone', 'drums', 'simon-music', 'simon-floor', 'days-song'],
    stories: ['stories', 'askplease'],
    create: ['studio', 'recipes', 'kitchen', 'dressup', 'blocks', 'chores'],
    think: ['memory', 'puzzle', 'maze', 'stars', 'bag-think', 'shadows', 'sort-colors', 'balloon-colors', 'hide'],
    find: ['find', 'animals', 'fruits', 'food', 'vehicles', 'clothes', 'sea', 'sky', 'music', 'body', 'feelings', 'colors', 'shapes', 'same', 'big-small'],
    learn: ['mybody'],
    numbers: ['bag-numbers', 'count', 'digits', 'more', 'order'],
    time: ['bag-time', 'day-times', 'seasons', 'myclock'],
  },
  big: {
    play: ['spiderhero', 'trampoline', 'kart', 'jump', 'football', 'basketball', 'lava', 'hotcold', 'rocket', 'train', 'cars', 'flytrip'],
    animals: ['fishing', 'dino', 'pet', 'farm', 'zoo'],
    music: ['dance', 'drums', 'simon-music', 'simon-floor', 'days-song', 'months-song'],
    stories: ['stories', 'askplease'],
    create: ['studio', 'recipes', 'kitchen', 'dressup', 'blocks', 'color-in', 'chores'],
    think: ['memory', 'puzzle', 'maze', 'shadows', 'missing', 'pattern', 'sort', 'sizes', 'balloon-numbers', 'balloon-letters'],
    find: ['find', 'wild', 'house', 'jobs', 'flags', 'colors', 'shapes', 'odd'],
    learn: ['mybody', 'geo'],
    numbers: ['bag-numbers', 'count', 'plus', 'minus', 'bigger', 'order', 'numbers-20', 'money'],
    letters: ['bag-letters', 'letters', 'first-sound', 'read', 'trace-letters', 'trace-numbers'],
    time: ['bag-time', 'myclock', 'mycalendar', 'week', 'days-order', 'months-order', 'month-season', 'calendar'],
  },
};
