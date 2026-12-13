// How each world's home screen is arranged: rows of picture cards (after the
// Continue row of the last games played, home-grid.js), one row per kind —
// Play, Animals, Music, Stories, Create, Think, Learn — each world leading
// with its own favourites. EVERY game has its own card (no folders): the
// children must see what there is. Learn holds the find-it tour and the
// surprise bags (catalog entries with mech 'bag', js/mechanics/bag.js), whose
// member quizzes have no card of their own. On the rows: game ids from
// catalog-small.js / catalog-big.js, without the s-/b- prefix. A game not
// listed here (nor in a bag listed here) is not shown. A new game = a catalog
// entry + its id on a row below. A world may leave a row out.

export const SHELVES = [
  { id: 'play', icon: '🎮', name: { fr: 'Jouer', ja: 'あそぼう' } },
  { id: 'animals', icon: '🐾', name: { fr: 'Les animaux', ja: 'どうぶつ' } },
  { id: 'music', icon: '🎵', name: { fr: 'Musique', ja: 'おんがく' } },
  { id: 'stories', icon: '📚', name: { fr: 'Histoires', ja: 'おはなし' } },
  { id: 'create', icon: '🎨', name: { fr: 'Créer', ja: 'つくろう' } },
  { id: 'think', icon: '🧩', name: { fr: 'Réfléchir', ja: 'かんがえよう' } },
  { id: 'learn', icon: '🧠', name: { fr: 'Apprendre', ja: 'まなぼう' } },
];

/** The first row: the last games played in this world (filled by home-grid.js). */
export const CONTINUE = { id: 'continue', icon: '⏯️', name: { fr: 'On continue', ja: 'つづき' }, size: 3 };

/** "Listen, pick the right one" games (and bags of them): under a quarter of a home's cards (smoke checks it). */
export const QUIZ_MECHS = new Set(['bag', 'geo', 'seek', 'pick', 'arith', 'firstsound', 'read', 'pattern', 'missing', 'whenday', 'week',
  'nextitem', 'inorder', 'calendar', 'clock', 'trays', 'order', 'basket', 'bigsmall', 'compare', 'same', 'odd', 'count']);

export const LAYOUT = {
  small: {
    play: ['spiderhero', 'trampoline', 'jump', 'kart', 'cars', 'lava', 'balloons', 'football', 'basketball', 'hotcold', 'rocket', 'train', 'flytrip'],
    animals: ['fishing', 'dino', 'pet', 'farm', 'zoo', 'feed', 'sounds'],
    music: ['dance', 'xylophone', 'drums', 'simon-music', 'simon-floor', 'days-song'],
    stories: ['stories', 'askplease'],
    create: ['studio', 'recipes', 'kitchen', 'dressup', 'blocks', 'chores'],
    think: ['memory', 'puzzle', 'maze', 'stars'],
    learn: ['mybody', 'find', 'bag-numbers', 'bag-think', 'bag-time', 'myclock'],
  },
  big: {
    play: ['spiderhero', 'trampoline', 'kart', 'jump', 'football', 'basketball', 'lava', 'hotcold', 'rocket', 'train', 'cars', 'flytrip'],
    animals: ['fishing', 'dino', 'pet', 'farm', 'zoo'],
    music: ['dance', 'drums', 'simon-music', 'simon-floor', 'days-song', 'months-song'],
    stories: ['stories', 'askplease'],
    create: ['studio', 'recipes', 'kitchen', 'dressup', 'blocks', 'color-in', 'chores'],
    think: ['memory', 'puzzle', 'maze', 'shadows', 'missing', 'balloon-numbers', 'balloon-letters'],
    learn: ['mybody', 'geo', 'find', 'bag-numbers', 'bag-letters', 'bag-time', 'money', 'myclock', 'mycalendar'],
  },
};
