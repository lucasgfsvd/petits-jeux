// Note names and the play-along tunes of the xylophone.
// Notes are indexes into SCALE (0 = do … 7 = high do); beats are note lengths.
// Every tune is a traditional children's song in the public domain.

export const NOTE_NAMES = [
  { fr: 'do', ja: 'ド' }, { fr: 'ré', ja: 'レ' }, { fr: 'mi', ja: 'ミ' }, { fr: 'fa', ja: 'ファ' },
  { fr: 'sol', ja: 'ソ' }, { fr: 'la', ja: 'ラ' }, { fr: 'si', ja: 'シ' }, { fr: 'do', ja: 'ド' },
];

const T = (id, e, fr, ja, notes) => ({ id, e, fr, ja, notes });

export const TUNES = [
  // Au clair de la lune (France, 18th c.)
  T('lune', '🌙', 'Au clair de la lune', 'つき の ひかり に', [
    [0, 1], [0, 1], [0, 1], [1, 1], [2, 2], [1, 2], [0, 1], [2, 1], [1, 1], [1, 1], [0, 3],
  ]),
  // Frère Jacques (France, 18th c.), first half.
  T('jacques', '🔔', 'Frère Jacques', 'かね が なる', [
    [0, 1], [1, 1], [2, 1], [0, 1], [0, 1], [1, 1], [2, 1], [0, 1],
    [2, 1], [3, 1], [4, 2], [2, 1], [3, 1], [4, 2],
  ]),
  // Ah ! vous dirai-je, maman (France, 18th c.) = Twinkle Twinkle = きらきらぼし.
  T('etoile', '⭐', 'Ah ! vous dirai-je, maman', 'きらきら ぼし', [
    [0, 1], [0, 1], [4, 1], [4, 1], [5, 1], [5, 1], [4, 2],
    [3, 1], [3, 1], [2, 1], [2, 1], [1, 1], [1, 1], [0, 2],
  ]),
  // Froschgesang (German folk song) = かえるのうた.
  T('grenouille', '🐸', 'La chanson de la grenouille', 'かえる の うた', [
    [0, 1], [1, 1], [2, 1], [3, 1], [2, 1], [1, 1], [0, 2],
    [2, 1], [3, 1], [4, 1], [5, 1], [4, 1], [3, 1], [2, 2],
    [0, 2], [0, 2], [0, 2], [0, 2],
    [0, 0.5], [0, 0.5], [1, 0.5], [1, 0.5], [2, 0.5], [2, 0.5], [3, 0.5], [3, 0.5], [2, 1], [1, 1], [0, 2],
  ]),
];
