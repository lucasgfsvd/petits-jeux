// How each world's home screen is arranged: rows of picture cards (Play,
// Stories, Create, Learn — after the Continue row of the last games played,
// home-grid.js), each world leading with its own favourites; the simpler toys
// sit in the 🎲 folder at the end of Play, Learn is four folders. At most
// CARD_BUDGET cards per world. On the rows: game ids (from catalog-small.js /
// catalog-big.js, without the s-/b- prefix) or FOLDERS that open a second grid. A game not listed here
// is not shown. A new game = a catalog entry + its id on a shelf below.

export const SHELVES = [
  { id: 'play', icon: '🎮', name: { fr: 'Jouer', ja: 'あそぼう' } },
  { id: 'stories', icon: '📚', name: { fr: 'Histoires', ja: 'おはなし' } },
  { id: 'create', icon: '🎨', name: { fr: 'Créer', ja: 'つくろう' } },
  { id: 'learn', icon: '🧠', name: { fr: 'Apprendre', ja: 'まなぼう' } },
];

/** The first row: the last games played in this world (filled by home-grid.js). */
export const CONTINUE = { id: 'continue', icon: '⏯️', name: { fr: 'On continue', ja: 'つづき' }, size: 3 };

/** At most this many cards on a world's home (the Continue row included). */
export const CARD_BUDGET = 24;

const F = (id, icon, fr, ja, games) => ({ folder: true, id, icon, name: { fr, ja }, games });

export const LAYOUT = {
  small: {
    play: ['jump', 'cars', 'fishing', 'dino', 'balloons', 'kart', 'football', 'basketball', 'dance', 'memory',
      F('more', '🎲', 'Encore des jeux', 'もっと あそぼう', ['rocket', 'simon-floor', 'simon-music', 'chores', 'farm', 'zoo',
        'xylophone', 'sounds', 'stars', 'hide', 'feed', 'puzzle'])],
    stories: ['stories'],
    create: ['studio', 'kitchen', 'dressup', 'drums'],
    learn: [
      F('words', '💬', 'Les mots', 'ことば', ['animals', 'fruits', 'food', 'vehicles', 'clothes', 'body', 'sea', 'sky',
        'music', 'feelings', 'colors', 'shapes']),
      F('numbers', '🔢', 'Compter', 'かぞえよう', ['count', 'digits', 'more', 'order']),
      F('time', '🕒', 'L’heure', 'じかん', ['myclock', 'days-song', 'day-times', 'seasons']),
      F('think', '🤔', 'Réfléchir', 'かんがえよう', ['same', 'big-small', 'shadows', 'sort-colors', 'balloon-colors']),
    ],
  },
  big: {
    play: ['kart', 'football', 'basketball', 'rocket', 'money', 'jump', 'cars', 'fishing', 'dino', 'dance', 'memory',
      F('more', '🎲', 'Encore des jeux', 'もっと あそぼう', ['simon-floor', 'simon-music', 'chores', 'balloon-numbers', 'balloon-letters',
        'farm', 'zoo', 'puzzle', 'drums'])],
    stories: ['stories'],
    create: ['studio', 'color-in', 'kitchen', 'dressup'],
    learn: [
      F('words', '💬', 'Les mots', 'ことば', ['wild', 'jobs', 'house', 'flags', 'colors', 'shapes', 'odd', 'missing', 'shadows', 'sort']),
      F('numbers', '🔢', 'Les nombres', 'かず', ['count', 'plus', 'minus', 'bigger', 'order', 'numbers-20', 'pattern', 'sizes']),
      F('letters', '📝', 'Lire et écrire', 'よむ・かく', ['letters', 'first-sound', 'read', 'trace-letters', 'trace-numbers']),
      F('time', '🕒', 'Le temps', 'じかん', ['myclock', 'mycalendar', 'days-song', 'months-song', 'week', 'month-season',
        'days-order', 'months-order', 'calendar']),
    ],
  },
};
