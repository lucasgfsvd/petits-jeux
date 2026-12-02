// Colours, shapes, numbers, letters and kana.

export const colors = [
  { id: 'red', hex: '#e53935', fr: 'le rouge', frPl: 'rouges', ja: 'あか', things: ['🍎', '🍓', '🍒', '🚒', '🍅', '❤️', '🌹', '🐞'] },
  { id: 'blue', hex: '#1e88e5', fr: 'le bleu', frPl: 'bleus', ja: 'あお', things: ['🐳', '🫐', '💙', '🧢', '🐬', '👖', '🦋', '💧'] },
  { id: 'yellow', hex: '#fdd835', fr: 'le jaune', frPl: 'jaunes', ja: 'きいろ', things: ['🍌', '🌻', '🐤', '🍋', '⭐', '🧀', '🌽', '🚕'] },
  { id: 'green', hex: '#43a047', fr: 'le vert', frPl: 'verts', ja: 'みどり', things: ['🐸', '🥦', '🥝', '🌲', '🍏', '🦖', '🐢', '🍀'] },
  { id: 'orange', hex: '#fb8c00', fr: 'l’orange', frPl: 'orange', ja: 'オレンジ', things: ['🍊', '🥕', '🎃', '🦊', '🏀', '🦁'] },
  { id: 'purple', hex: '#8e24aa', fr: 'le violet', frPl: 'violets', ja: 'むらさき', things: ['🍇', '🍆', '☂️', '💜', '🔮', '🟣'] },
  { id: 'pink', hex: '#ec407a', fr: 'le rose', frPl: 'roses', ja: 'ピンク', things: ['🐷', '🌸', '🩷', '🦩', '🍑', '🎀'] },
  { id: 'brown', hex: '#795548', fr: 'le marron', frPl: 'marron', ja: 'ちゃいろ', things: ['🐻', '🍫', '🥔', '🌰', '🪵', '🍪'] },
  { id: 'black', hex: '#212121', fr: 'le noir', frPl: 'noirs', ja: 'くろ', things: ['🐈‍⬛', '🎩', '🕷️', '🎱', '🖤', '🐜'] },
  { id: 'white', hex: '#ffffff', fr: 'le blanc', frPl: 'blancs', ja: 'しろ', things: ['🐑', '☁️', '⛄', '🥚', '🤍', '🦢'] },
];
export const basicColors = colors.slice(0, 4);

// SVG paths in a 100×100 box.
export const shapes = [
  { id: 'circle', fr: 'le rond', ja: 'まる', svg: '<circle cx="50" cy="50" r="42"/>' },
  { id: 'square', fr: 'le carré', ja: 'しかく', svg: '<rect x="12" y="12" width="76" height="76" rx="4"/>' },
  { id: 'triangle', fr: 'le triangle', ja: 'さんかく', svg: '<polygon points="50,8 94,90 6,90"/>' },
  { id: 'star', fr: 'l’étoile', ja: 'ほし', svg: '<polygon points="50,5 61,38 96,38 68,59 79,93 50,72 21,93 32,59 4,38 39,38"/>' },
  { id: 'heart', fr: 'le cœur', ja: 'ハート', svg: '<path d="M50 90 C10 62 4 38 18 22 C30 9 46 14 50 28 C54 14 70 9 82 22 C96 38 90 62 50 90Z"/>' },
  { id: 'rectangle', fr: 'le rectangle', ja: 'ながしかく', svg: '<rect x="4" y="26" width="92" height="48" rx="4"/>' },
  { id: 'diamond', fr: 'le losange', ja: 'ひしがた', svg: '<polygon points="50,4 92,50 50,96 8,50"/>' },
  { id: 'oval', fr: 'l’ovale', ja: 'だえん', svg: '<ellipse cx="50" cy="50" rx="46" ry="30"/>' },
];
export const basicShapes = shapes.slice(0, 4);

const FR_NUM = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix',
  'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf', 'vingt'];
const JA_NUM = ['ぜろ', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう', 'じゅう',
  'じゅういち', 'じゅうに', 'じゅうさん', 'じゅうよん', 'じゅうご', 'じゅうろく', 'じゅうなな',
  'じゅうはち', 'じゅうきゅう', 'にじゅう'];

/** numbers[n] = { id, n, fr, ja } for 0…20 */
export const numbers = FR_NUM.map((fr, n) => ({ id: `n${n}`, n, fr, ja: JA_NUM[n] }));
export const numberRange = (a, b) => numbers.slice(a, b + 1);

export const latinLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
  .map((c) => ({ id: `L${c}`, ch: c, fr: c, ja: c }));

export const kana = ('あいうえお かきくけこ さしすせそ たちつてと なにぬねの '
  + 'はひふへほ まみむめも やゆよ らりるれろ わをん').replace(/ /g, '').split('')
  .map((c) => ({ id: `K${c}`, ch: c, fr: c, ja: c }));
