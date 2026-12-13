// How each world's home screen is arranged: rows of picture cards (Play,
// Stories, Create, Learn — after the Continue row of the last games played,
// home-grid.js), each world leading with its own favourites; the simpler toys
// sit in the 🎲 folder at the end of Play; Learn is the find-it tour and three
// surprise bags (catalog entries with mech 'bag', js/mechanics/bag.js). At most
// CARD_BUDGET cards per world. On the rows: game ids (from catalog-small.js /
// catalog-big.js, without the s-/b- prefix) or FOLDERS that open a second
// grid. A game not listed here (nor in a bag listed here) is not shown. A new game = a catalog entry + its id on a shelf below.

export const SHELVES = [
  { id: 'play', icon: '🎮', name: { fr: 'Jouer', ja: 'あそぼう' } },
  { id: 'stories', icon: '📚', name: { fr: 'Histoires', ja: 'おはなし' } },
  { id: 'create', icon: '🎨', name: { fr: 'Créer', ja: 'つくろう' } },
  { id: 'learn', icon: '🧠', name: { fr: 'Apprendre', ja: 'まなぼう' } },
];

/** The first row: the last games played in this world (filled by home-grid.js). */
export const CONTINUE = { id: 'continue', icon: '⏯️', name: { fr: 'On continue', ja: 'つづき' }, size: 3 };

/** "Listen, pick the right one" games (and bags of them): under a quarter of a home's cards (smoke checks it). */
export const QUIZ_MECHS = new Set(['bag', 'geo', 'seek', 'pick', 'arith', 'firstsound', 'read', 'pattern', 'missing', 'whenday', 'week',
  'nextitem', 'inorder', 'calendar', 'clock', 'trays', 'order', 'basket', 'bigsmall', 'compare', 'same', 'odd', 'count']);

/** At most this many cards on a world's home (the Continue row included). */
export const CARD_BUDGET = 24;

const F = (id, icon, fr, ja, games) => ({ folder: true, id, icon, name: { fr, ja }, games });

export const LAYOUT = {
  small: {
    play: ['spiderhero', 'trampoline', 'jump', 'cars', 'fishing', 'dino', 'lava', 'flytrip', 'kart',
      F('more', '🎲', 'Encore des jeux', 'もっと あそぼう', ['balloons', 'hotcold', 'pet', 'football', 'basketball', 'dance', 'memory', 'train', 'maze', 'rocket', 'simon-floor',
        'simon-music', 'chores', 'farm', 'zoo', 'xylophone', 'drums', 'sounds', 'stars', 'feed', 'puzzle', 'myclock', 'days-song'])],
    stories: ['stories', 'askplease'],
    create: ['studio', F('cooking', '🍳', 'Cuisiner', 'りょうり', ['recipes', 'kitchen']), 'dressup', 'blocks'],
    learn: ['mybody', 'find', 'bag-numbers', 'bag-think', 'bag-time'],
  },
  big: {
    play: ['spiderhero', 'trampoline', 'kart', 'football', 'basketball', 'rocket', 'lava', 'flytrip', 'jump',
      F('more', '🎲', 'Encore des jeux', 'もっと あそぼう', ['money', 'hotcold', 'train', 'cars', 'dance', 'fishing', 'dino', 'dressup', 'pet', 'maze', 'memory', 'simon-floor',
        'simon-music', 'chores', 'balloon-numbers', 'balloon-letters', 'farm', 'zoo', 'puzzle', 'drums', 'color-in', 'shadows',
        'missing', 'myclock', 'mycalendar', 'days-song', 'months-song'])],
    stories: ['stories', 'askplease'],
    create: ['studio', F('cooking', '🍳', 'Cuisiner', 'りょうり', ['recipes', 'kitchen']), 'blocks'],
    learn: ['mybody', 'geo', 'find', 'bag-numbers', 'bag-letters', 'bag-time'],
  },
};
