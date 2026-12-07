// How each world's home screen is arranged: four picture-labelled shelves,
// and on them game ids (from catalog-small.js / catalog-big.js, without the
// s-/b- prefix) or FOLDERS that open a second grid. A game not listed here
// is not shown. A new game = a catalog entry + its id on a shelf below.

export const SHELVES = [
  { id: 'stories', icon: '📚', name: { fr: 'Histoires', ja: 'おはなし' } },
  { id: 'play', icon: '🎮', name: { fr: 'Jouer', ja: 'あそぼう' } },
  { id: 'create', icon: '🎨', name: { fr: 'Créer', ja: 'つくろう' } },
  { id: 'learn', icon: '🧠', name: { fr: 'Apprendre', ja: 'まなぼう' } },
];

const F = (id, icon, fr, ja, games) => ({ folder: true, id, icon, name: { fr, ja }, games });

export const LAYOUT = {
  small: {
    stories: ['stories'],
    play: ['cars', 'jump', 'kart', 'football', 'basketball', 'dance', 'chores', 'fishing', 'dino', 'rocket', 'farm', 'zoo', 'drums',
      'balloons', 'stars', 'sounds', 'xylophone', 'hide', 'feed', 'puzzle', 'memory'],
    create: ['studio', 'kitchen', 'dressup'],
    learn: [
      F('words', '🔤', 'Les mots', 'ことば', ['animals', 'fruits', 'food', 'vehicles', 'clothes', 'body', 'sea', 'sky',
        'music', 'feelings', 'colors', 'shapes']),
      F('time', '🕒', 'L’heure', 'じかん', ['myclock', 'days-song', 'day-times', 'seasons']),
      F('numbers', '🔢', 'Compter', 'かぞえよう', ['count', 'digits', 'more', 'order']),
      F('think', '🧩', 'Réfléchir', 'かんがえよう', ['same', 'big-small', 'shadows', 'sort-colors', 'balloon-colors']),
    ],
  },
  big: {
    stories: ['stories'],
    play: ['cars', 'jump', 'kart', 'football', 'basketball', 'dance', 'chores', 'fishing', 'dino', 'rocket', 'farm', 'zoo', 'drums',
      'money', 'puzzle', 'memory', 'balloon-numbers', 'balloon-letters'],
    create: ['studio', 'color-in', 'kitchen', 'dressup'],
    learn: [
      F('words', '🔤', 'Les mots', 'ことば', ['wild', 'jobs', 'house', 'flags', 'colors', 'shapes']),
      F('numbers', '🔢', 'Les nombres', 'かず', ['count', 'plus', 'minus', 'bigger', 'order', 'numbers-20']),
      F('letters', '✍️', 'Lire et écrire', 'よむ・かく', ['letters', 'first-sound', 'read', 'trace-letters', 'trace-numbers']),
      F('time', '🕒', 'Le temps', 'じかん', ['myclock', 'mycalendar', 'days-song', 'months-song', 'week', 'month-season',
        'days-order', 'months-order', 'calendar']),
      F('think', '🧩', 'Réfléchir', 'かんがえよう', ['pattern', 'odd', 'missing', 'sizes', 'shadows', 'sort']),
    ],
  },
};
