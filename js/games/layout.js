// How each world's home screen is arranged: picture-labelled shelves (the
// interactive games and memory first, simpler toys on 'more'),
// and on them game ids (from catalog-small.js / catalog-big.js, without the
// s-/b- prefix) or FOLDERS that open a second grid. A game not listed here
// is not shown. A new game = a catalog entry + its id on a shelf below.

export const SHELVES = [
  { id: 'play', icon: '🎮', name: { fr: 'Jouer', ja: 'あそぼう' } },
  { id: 'stories', icon: '📚', name: { fr: 'Histoires', ja: 'おはなし' } },
  { id: 'create', icon: '🎨', name: { fr: 'Créer', ja: 'つくろう' } },
  { id: 'more', icon: '🎈', name: { fr: 'Encore des jeux', ja: 'もっと あそぼう' } },
  { id: 'learn', icon: '🧠', name: { fr: 'Apprendre', ja: 'まなぼう' } },
];

const F = (id, icon, fr, ja, games) => ({ folder: true, id, icon, name: { fr, ja }, games });

export const LAYOUT = {
  small: {
    stories: ['stories'],
    play: ['jump', 'kart', 'football', 'basketball', 'cars', 'dance', 'simon-floor', 'simon-music', 'chores', 'dino', 'fishing', 'rocket', 'drums', 'memory'],
    more: ['balloons', 'farm', 'zoo', 'xylophone', 'stars', 'sounds', 'hide', 'feed', 'puzzle'],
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
    play: ['jump', 'kart', 'football', 'basketball', 'cars', 'dance', 'simon-floor', 'simon-music', 'chores', 'dino', 'fishing', 'rocket', 'drums', 'memory'],
    more: ['balloon-numbers', 'balloon-letters', 'farm', 'zoo', 'money', 'puzzle'],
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
