// The 30 games of the 5-year-old world (🦁). Each entry: which mechanic
// (js/mechanics/<mech>.js) and its options.
import { farm, wild, sea, bugs, animals, allAnimals } from '../data/words-living.js';
import { fruits, food, allFood } from '../data/words-food.js';
import { vehicles, clothes, house, jobs } from '../data/words-things.js';
import { countries } from '../data/words-world.js';
import { colors, shapes, basicShapes, numberRange } from '../data/basics.js';
import { letters, easyLetters } from '../data/pools.js';
import { phrase } from '../data/phrases.js';
import { days, months } from '../data/calendar.js';

const G = (id, icon, fr, ja, mech, opts = {}, extra = {}) => ({ id: `b-${id}`, icon, name: { fr, ja }, mech, opts, ...extra });
const MID = [3, 4, 4];
const sayLetter = (it) => phrase('letter', it.ch);

export const bigGames = [
  G('stories', '📚', 'Histoires', 'おはなし', 'stories', { world: 'big' }, { toy: true }),
  // The bags: one find-it tour and surprise mixes (js/mechanics/bag.js), each leading its topic row.
  G('find', '🔍', 'Cherche et trouve', 'さがして みよう', 'bag', { tour: true, mix: ['wild', 'house', 'jobs', 'flags', 'colors',
    'shapes', 'odd'] }),
  G('bag-numbers', '🔢', 'Les nombres', 'かず', 'bag', { mix: ['count', 'plus', 'minus', 'bigger', 'order', 'numbers-20', 'pattern',
    'sizes', 'sort'] }),
  G('bag-letters', '📝', 'Lire et écrire', 'よむ・かく', 'bag', { mix: ['letters', 'first-sound', 'read', 'trace-letters', 'trace-numbers'] }),
  G('bag-time', '📅', 'Le temps', 'じかん', 'bag', { mix: ['week', 'month-season', 'days-order', 'months-order', 'calendar'] }),
  G('studio', '🖼️', 'Atelier', 'アトリエ', 'studio', {}, { toy: true }),
  G('cars', '🚗', 'Les voitures', 'くるま の まち', 'cars', {}, { toy: true }),
  G('farm', '🐄', 'La ferme', 'ぼくじょう', 'playground', { scene: 'farm' }, { toy: true }),
  G('zoo', '🦒', 'Le zoo', 'どうぶつえん', 'playground', { scene: 'zoo' }, { toy: true }),
  G('wild', '🦁', 'Animaux sauvages', 'やせい の どうぶつ', 'seek', { scene: 'savanna', pool: wild, count: [8, 10, 12, 12, 13, 13] }),
  G('colors', '🎨', 'Toutes les couleurs', 'いろいろ な いろ', 'seek', { scene: 'paint', mode: 'color', colors, count: [8, 10, 12, 12, 13, 13] }),
  G('shapes', '🔷', 'Formes', 'かたち', 'seek', { scene: 'paint', pool: shapes, kind: 'shape', count: [6, 8, 8, 8, 9, 10] }),
  G('count', '🧮', 'Compter jusqu’à 10', '10 まで かぞえよう', 'basket', { max: [6, 8, 10] }),
  G('plus', '➕', 'Additions', 'たしざん', 'arith', { op: '+', max: [5, 7, 10, 10, 10, 12] }),
  G('minus', '➖', 'Soustractions', 'ひきざん', 'arith', { op: '-', max: [5, 6, 8, 9, 10, 10] }),
  G('memory', '🃏', 'Mémoire', 'カード あわせ', 'memory', { pool: allAnimals, pairs: [4, 5, 6, 6, 7, 8] }),
  G('balloon-numbers', '🎈', 'Ballons nombres', 'すうじ ふうせん', 'pop', { mode: 'number', pool: numberRange(1, 10), goal: [3, 4, 5, 5, 6, 6] }),
  G('balloon-letters', '🅰️', 'Ballons lettres', 'もじ ふうせん', 'pop', { mode: 'letter', pool: easyLetters, goal: [3, 4, 5, 5, 6, 6] }),
  G('letters', '🔤', 'Lettres', 'もじ', 'seek', { scene: 'fridge', pool: letters(), kind: 'letter', say: sayLetter, prompt: 'popThe', count: [8, 10, 12, 12, 13, 13] }),
  G('first-sound', '🗣️', 'Première lettre', 'さいしょ の もじ', 'firstsound', { pool: [...animals, ...allFood, ...vehicles, ...clothes], n: [2, 3, 3, 3, 4, 4] }),
  G('read', '📖', 'Lire', 'よもう', 'read', { pool: [...farm, ...fruits, ...vehicles.slice(0, 8)], n: [2, 3, 4, 4, 4, 4] }),
  G('trace-letters', '✍️', 'Écrire les lettres', 'もじ を かこう', 'trace', { pool: letters(), kind: 'letter' }),
  G('trace-numbers', '✏️', 'Écrire les chiffres', 'すうじ を かこう', 'trace', { pool: numberRange(0, 9), kind: 'number' }),
  G('clock', '🕒', 'L’heure', 'とけい', 'clock', { half: [false, false, true], n: [2, 3, 3] }),
  G('flags', '🎌', 'Drapeaux', 'こっき', 'seek', { scene: 'map', pool: countries, count: [8, 10, 12, 12, 13, 13] }),
  G('pattern', '🔁', 'Suites', 'つぎ、なにかな？', 'pattern', { pool: [...fruits, ...farm, ...vehicles] }),
  G('odd', '🙃', 'L’intrus', 'なかま はずれ', 'seek', { scene: 'playroom', mode: 'odd', groups: [farm, fruits, vehicles, clothes, sea, food, bugs], count: [5, 6, 7, 7, 8, 8] }),
  G('order', '🔟', 'Compter dans l’ordre', 'じゅんばん', 'order', { mode: 'numbers', max: [6, 8, 10] }),
  G('sizes', '📏', 'Du petit au grand', 'ちいさい じゅん', 'order', { mode: 'sizes', max: [3, 4, 5] }),
  G('bigger', '⚖️', 'Le plus grand nombre', 'おおきい かず', 'trays', { max: [10, 10, 20, 20, 20, 20], digits: true }),
  G('money', '🏪', 'Le magasin', 'おみせ', 'money', { pool: [...fruits, ...food], max: [5, 8, 10] }),
  G('puzzle', '🧩', 'Grand puzzle', 'パズル', 'puzzle', { pool: allAnimals, pieces: [4, 6, 9, 9, 9, 9] }),
  G('shadows', '👥', 'Ombres', 'かげ', 'shadow', { pool: [...allAnimals, ...vehicles], n: [3, 4, 4, 4, 5, 5] }),
  G('sort', '🗂️', 'Trier', 'なかま わけ', 'sort', { mode: 'category', sets: [animals, allFood, vehicles], groups: [2, 3, 3, 3, 3, 3], items: [5, 6, 7, 7, 8, 9] }),
  G('missing', '🔍', 'Qui est parti ?', 'だれ が いない？', 'missing', { pool: allAnimals, n: [3, 4, 5, 5, 6, 6] }),
  G('jobs', '🧑‍🚒', 'Métiers', 'しごと', 'seek', { scene: 'town', pool: jobs, count: [8, 10, 12, 12, 13, 13] }),
  G('house', '🛋️', 'Dans la maison', 'いえ の もの', 'seek', { scene: 'bedroom', pool: house, count: [8, 10, 12, 12, 13, 13] }),
  G('numbers-20', '🔢', 'Nombres jusqu’à 20', '20 まで の かず', 'seek', { scene: 'bubbles', pool: numberRange(10, 20), kind: 'number', prompt: 'popThe', count: [8, 10, 11] }),
  G('color-in', '🖌️', 'Coloriage', 'ぬりえ', 'colorin', { shapes: basicShapes, colors: colors.slice(0, 6) }),
  // Calendar and time
  G('days-order', '☀️', 'Les jours', 'ようび', 'inorder', { pool: days, n: [3, 4, 5, 5, 6, 7], prompt: 'daysInOrder' }),
  G('day-next', '⏭️', 'Le jour d’après', 'つぎ の ようび', 'nextitem', { pool: days, n: [3, 3, 3] }),
  G('week', '↔️', 'Hier et demain', 'きのう と あした', 'week', { n: [3, 3, 3], kinds: [1, 2, 2, 3, 4, 4] }),
  G('months-order', '🌙', 'Les mois', 'つき', 'inorder', { pool: months, n: [3, 4, 5, 6, 7, 8], prompt: 'monthsInOrder' }),
  G('month-season', '🍂', 'Mois et saisons', 'つき と きせつ', 'seasonsort', { items: [2, 3, 4, 4, 5, 6] }),
  G('calendar', '🗓️', 'Le calendrier', 'カレンダー', 'calendar', { levels: [0, 0, 1, 1, 2, 2] }),
  G('clock-2', '⏰', 'Les quarts d’heure', 'じかん', 'clock', { half: [true], quarter: [false, true, true], digital: [false, false, true], n: [3, 3, 4] }),
  G('year', '🎡', 'L’année', 'いちねん', 'yearwheel', {}),
  G('kitchen', '🍳', 'La cuisine', 'おりょうり', 'kitchen', { orders: true }),
  G('recipes', '🧑‍🍳', 'Les recettes', 'レシピ', 'recipe', { big: true }),
  G('chores', '🏠', 'La maison', 'おてつだい', 'chores', { big: true }),
  G('askplease', '🙏', 'Les mots magiques', 'おねがい できるかな', 'askplease', { big: true }),
  G('dressup', '👗', 'Habillage', 'きせかえ', 'dressup', {}, { toy: true }),
  G('ballet', '🩰', 'Ballet', 'バレエ', 'ballet', { ring: true }),
  G('fishing', '🎣', 'La pêche', 'さかなつり', 'fishing', { mode: 'order' }),
  G('dino', '🦖', 'Les dinosaures', 'きょうりゅう', 'dino', {}),
  G('rocket', '🚀', 'La fusée', 'ロケット', 'rocket', {}),
  G('drums', '🥁', 'La batterie', 'ドラム', 'drums', {}, { toy: true }),
  G('jump', '🦊', 'Le petit renard', 'こぎつね ジャンプ', 'jump', { auto: false, len: [48, 60, 74, 80, 86, 92], gap: [2, 3, 4, 4, 4, 4], foes: [2, 3, 5, 5, 6, 6] }),
  G('kart', '🏎️', 'Course de karts', 'カート レース', 'kart', { world: 'big' }, { toy: true }),
  G('football', '⚽', 'Football', 'サッカー', 'football', { goalW: [0.62, 0.56, 0.5, 0.48, 0.46, 0.44], keeper: [1, 1.3, 1.6, 1.7, 1.8, 1.9], save: [0.25, 0.35, 0.45, 0.48, 0.5, 0.52] }),
  G('basketball', '🏀', 'Basket', 'バスケット', 'basketball', { tol: [0.12, 0.1, 0.08, 0.08, 0.075, 0.07], move: [0, 0.08, 0.14, 0.16, 0.18, 0.2] }),
  // Touchable clock, calendar and songs
  G('myclock', '⏰', 'Mon horloge', 'とけい', 'myclock', {}, { toy: true }),
  G('mycalendar', '📆', 'Mon calendrier', 'カレンダー', 'mycalendar', {}, { toy: true }),
  G('days-song', '🎵', 'La chanson des jours', 'ようび の うた', 'song', { kind: 'days' }, { toy: true }),
  G('months-song', '🎶', 'La chanson des mois', 'つき の うた', 'song', { kind: 'months' }, { toy: true }),
  // Dance: move the dancer as the voice says
  G('dance', '💃', 'La danse', 'ダンス', 'dance', {}),
  // Repeat after me: a little tune, or colours on a light-up dance mat
  G('simon-music', '🎼', 'Répète la musique', 'おと の まね', 'simon', { mode: 'music', pads: [4, 5, 6, 6, 6, 6], len: [3, 4, 5, 5, 6, 6] }),
  G('simon-floor', '🕺', 'Le tapis de danse', 'ダンス マット', 'simon', { mode: 'floor', pads: [4, 6, 8, 8, 8, 8], len: [3, 4, 5, 6, 6, 7] }),
  // A pet to look after (feed, wash, bed) and a train set (lay the track, the train runs)
  G('pet', '🐶', 'Mon animal', 'ペット', 'pet', { big: true }),
  G('train', '🚂', 'Le train', 'きしゃ', 'train', { big: true }),
  // Build a tower up to the star; lead an animal through a maze
  G('blocks', '🧱', 'Les cubes', 'つみき', 'blocks', { goal: [5, 5, 6, 6, 7, 7] }),
  G('maze', '🐭', 'Le labyrinthe', 'めいろ', 'maze', { world: 'big' }),
  G('lava', '🌋', 'Le sol est de la lave', 'ゆか が マグマ', 'lava', { big: true, hops: [2, 3, 3, 4, 4, 5], sink: [6, 5.5, 5, 4.5, 4, 3.5], drift: [0, 0, 1, 1, 1, 2] }),
  G('trampoline', '🤸', 'Les trampolines', 'トランポリン', 'trampoline', { numbered: true, swayFrom: 2, tramps: [4, 5, 5, 6, 6, 6], stars: [3, 4, 5, 5, 6, 6] }),
  G('mybody', '🧍', 'Mon corps', 'からだ', 'bodyparts', { big: true, n: [4, 5, 6, 6, 7, 8] }),
  G('spiderhero', '🕷️', 'Super Araignée', 'スパイダー ヒーロー', 'spiderhero', { big: true, n: [4, 5, 5, 5, 5, 5], speed: [4.5, 5, 6, 7, 8, 9], reach: [14, 14, 13, 13, 12, 12], hatsFrom: 2 }),
  G('hotcold', '🌡️', 'Chaud ou froid', 'あつい？ つめたい？', 'hotcold', { world: 'big', places: [5, 6, 6, 7, 8, 8], decoys: [1, 1, 2, 2, 2, 2], scenes: [2, 3, 3, 3, 3, 3] }),
  // My trip by plane: fly to a place on the map, a stamp in the passport
  G('flytrip', '🧳', 'Mon voyage en avion', 'ひこうき の たび', 'flytrip', { big: true }),
  G('geo', '🗺️', 'Les pays', 'せかい の くに', 'geo', {}),
];
