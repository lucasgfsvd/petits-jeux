// The 30 games of the 3-year-old world (🐥). Each entry: which mechanic
// (js/mechanics/<mech>.js) and its options. toy: true = no rounds/stars.
import { farm, wild, sea, allAnimals, noisy } from '../data/words-living.js';
import { fruits, food, allFood } from '../data/words-food.js';
import { vehicles, clothes, body, music } from '../data/words-things.js';
import { sky, feelings } from '../data/words-world.js';
import { seasons } from '../data/calendar.js';
import { colors, basicColors, basicShapes, numberRange } from '../data/basics.js';

const G = (id, icon, fr, ja, mech, opts = {}, extra = {}) => ({ id: `s-${id}`, icon, name: { fr, ja }, mech, opts, ...extra });
const EASY = [2, 3, 3];

export const smallGames = [
  G('stories', '📚', 'Histoires', 'おはなし', 'stories', { world: 'small' }, { toy: true }),
  // The Learn row: one find-it tour (a new scene each round) and surprise
  // bags of quizzes on one topic (js/mechanics/bag.js). Their members stay
  // games of their own (play-tested one by one).
  G('find', '🔍', 'Cherche et trouve', 'さがして みよう', 'bag', { tour: true, mix: ['animals', 'fruits', 'vehicles', 'food', 'clothes',
    'sea', 'body', 'sky', 'music', 'feelings', 'colors', 'shapes', 'same', 'big-small'] }),
  G('bag-numbers', '🔢', 'Les nombres', 'かず', 'bag', { mix: ['count', 'digits', 'more', 'order'] }),
  G('bag-think', '🤔', 'Réfléchir', 'かんがえよう', 'bag', { mix: ['shadows', 'sort-colors', 'balloon-colors', 'hide'] }),
  G('bag-time', '🕒', 'Le temps', 'じかん', 'bag', { mix: ['day-times', 'seasons'] }),
  G('studio', '🖼️', 'Atelier', 'アトリエ', 'studio', {}, { toy: true }),
  G('cars', '🚗', 'Les voitures', 'くるま の まち', 'cars', {}, { toy: true }),
  G('farm', '🐄', 'La ferme', 'ぼくじょう', 'playground', { scene: 'farm' }, { toy: true }),
  G('zoo', '🦒', 'Le zoo', 'どうぶつえん', 'playground', { scene: 'zoo' }, { toy: true }),
  G('animals', '🐮', 'Animaux', 'どうぶつ', 'seek', { scene: 'meadow', pool: farm, count: [6, 8, 10, 10, 11, 11] }),
  G('colors', '🎨', 'Couleurs', 'いろ', 'seek', { scene: 'paint', mode: 'color', colors: colors.slice(0, 6), count: [6, 8, 10, 10, 11, 11] }),
  G('shapes', '🔺', 'Formes', 'かたち', 'seek', { scene: 'paint', pool: basicShapes, kind: 'shape', count: [4, 4, 4, 5, 5, 6] }),
  G('fruits', '🍎', 'Fruits', 'くだもの', 'seek', { scene: 'market', pool: fruits.slice(0, 10), count: [6, 8, 10, 10, 11, 11] }),
  G('vehicles', '🚌', 'Véhicules', 'のりもの', 'seek', { scene: 'street', pool: vehicles.slice(0, 10), count: [6, 8, 10, 10, 11, 11] }),
  G('body', '👃', 'Le corps', 'からだ', 'seek', { scene: 'body', pool: body, count: [5, 7, 9, 9, 10, 10] }),
  G('clothes', '👕', 'Habits', 'ふく', 'seek', { scene: 'bedroom', pool: clothes, count: [6, 8, 10, 10, 11, 11] }),
  G('food', '🍽️', 'À table', 'たべもの', 'seek', { scene: 'kitchen', pool: food, count: [6, 8, 10, 10, 11, 11] }),
  G('feelings', '😀', 'Émotions', 'きもち', 'seek', { scene: 'playroom', pool: feelings.slice(0, 5), count: [4, 5, 5], prompt: 'whoIs' }),
  G('sky', '🌈', 'Le ciel', 'そら', 'seek', { scene: 'sky', pool: sky, count: [6, 8, 10, 10, 11, 11] }),
  G('music', '🎸', 'Musique', 'がっき', 'seek', { scene: 'stage', pool: music, count: [6, 8, 10, 10, 11, 11] }),
  G('sea', '🐳', 'La mer', 'うみ', 'seek', { scene: 'sea', pool: sea, count: [6, 8, 10, 10, 11, 11] }),
  G('count', '🧮', 'Compter', 'かぞえよう', 'basket', { max: [3, 4, 5, 5, 6, 6] }),
  G('digits', '1️⃣', 'Chiffres', 'すうじ', 'seek', { scene: 'bubbles', pool: numberRange(1, 5), kind: 'number', prompt: 'popThe', count: [5, 5, 5] }),
  G('balloons', '🎈', 'Ballons', 'ふうせん', 'pop', { mode: 'free', goal: [8, 10, 12, 13, 14, 15] }),
  G('balloon-colors', '🔴', 'Ballons couleur', 'いろ ふうせん', 'pop', { mode: 'color', pool: basicColors, goal: [3, 4, 5, 5, 6, 6] }),
  G('shadows', '👤', 'Ombres', 'かげ', 'shadow', { pool: [...farm, ...fruits], n: [2, 3, 3, 3, 4, 4] }),
  G('puzzle', '🧩', 'Puzzle', 'パズル', 'puzzle', { pool: [...farm, ...wild], pieces: [2, 4, 4, 4, 6, 6] }),
  G('memory', '🃏', 'Mémoire', 'カード あわせ', 'memory', { pool: farm, pairs: [2, 3, 3, 4, 4, 5] }),
  G('paint', '🖍️', 'Dessin', 'おえかき', 'paint', {}, { toy: true }),
  G('xylophone', '🎹', 'Xylophone', 'もっきん', 'piano', {}, { toy: true }),
  G('sounds', '🐓', 'Cris des animaux', 'なきごえ', 'sounds', { pool: noisy }, { toy: true }),
  G('feed', '🥕', 'Nourrir', 'ごはん あげて', 'feed', { animals: [...farm, ...wild], foods: allFood, n: [2, 2, 3, 3, 3, 4] }),
  G('big-small', '🐘', 'Grand ou petit', 'おおきい ちいさい', 'seek', { scene: 'meadow', mode: 'size', pool: [...farm, ...fruits], count: [3, 4, 5] }),
  G('sort-colors', '🧺', 'Ranger', 'おかたづけ', 'sort', { mode: 'color', pool: basicColors, groups: [2, 2, 3, 3, 3, 3], items: [4, 5, 6, 6, 7, 8] }),
  G('more', '⚖️', 'Le plus', 'おおい', 'trays', { max: [4, 5, 6, 6, 7, 8] }),
  G('stars', '🌟', 'Étoiles', 'ほし', 'stars', { max: 10 }, { toy: true }),
  G('hide', '🙈', 'Cache-cache', 'かくれんぼ', 'hide', { pool: farm, spots: [2, 3, 4, 4, 5, 5] }),
  G('same', '👯', 'Pareil', 'おなじ', 'seek', { scene: 'playroom', mode: 'twin', pool: [...allAnimals, ...fruits], count: [4, 6, 8, 8, 9, 10] }),
  G('order', '🪜', 'Dans l’ordre', 'じゅんばん', 'order', { mode: 'numbers', max: [3, 4, 5, 5, 6, 6] }),
  G('day-times', '🌅', 'Matin et soir', 'あさ と よる', 'whenday', { n: [2, 3, 4, 4, 4, 4] }),
  G('seasons', '🌸', 'Les saisons', 'きせつ', 'pick', { pool: seasons, n: [2, 3, 4, 4, 4, 4], caption: true }),
  G('kitchen', '🍳', 'La cuisine', 'おりょうり', 'kitchen', { orders: false }),
  G('recipes', '🧑‍🍳', 'Les recettes', 'レシピ', 'recipe', { big: false }),
  G('chores', '🏠', 'La maison', 'おてつだい', 'chores', { big: false }),
  G('askplease', '🙏', 'Les mots magiques', 'おねがい できるかな', 'askplease', { big: false }),
  G('dressup', '👗', 'Habillage', 'きせかえ', 'dressup', {}, { toy: true }),
  G('ballet', '🩰', 'Ballet', 'バレエ', 'ballet', { ring: false }),
  G('fishing', '🎣', 'La pêche', 'さかなつり', 'fishing', { mode: 'free', goal: [3, 4, 5, 5, 6, 6] }),
  G('dino', '🦖', 'Les dinosaures', 'きょうりゅう', 'dino', {}),
  G('rocket', '🚀', 'La fusée', 'ロケット', 'rocket', {}),
  G('drums', '🥁', 'La batterie', 'ドラム', 'drums', {}, { toy: true }),
  G('jump', '🦊', 'Le petit renard', 'こぎつね ジャンプ', 'jump', { auto: true, len: [34, 42, 50, 54, 58, 62], gap: [2, 2, 3, 3, 3, 3], foes: [1, 2, 3, 3, 4, 4] }),
  G('kart', '🏎️', 'Course de karts', 'カート レース', 'kart', { world: 'small' }, { toy: true }),
  G('football', '⚽', 'Football', 'サッカー', 'football', { goalW: [0.75, 0.7, 0.65, 0.63, 0.61, 0.6], keeper: [0.6, 0.8, 1, 1, 1.1, 1.2], save: [0.1, 0.2, 0.25, 0.27, 0.29, 0.3] }),
  G('basketball', '🏀', 'Basket', 'バスケット', 'basketball', { tol: [0.17, 0.15, 0.13, 0.12, 0.12, 0.11], move: [0, 0, 0.08, 0.08, 0.1, 0.12] }),
  // Touchable clock and days song
  G('myclock', '⏰', 'Mon horloge', 'とけい', 'myclock', { simple: true }, { toy: true }),
  G('days-song', '🎵', 'La chanson des jours', 'ようび の うた', 'song', { kind: 'days' }, { toy: true }),
  // Dance: move the dancer as the voice says
  G('dance', '💃', 'La danse', 'ダンス', 'dance', {}),
  // Repeat after me: a little tune, or colours on a light-up dance mat
  G('simon-music', '🎼', 'Répète la musique', 'おと の まね', 'simon', { mode: 'music', pads: [3, 4, 4, 4, 4, 4], len: [2, 2, 3, 3, 4, 4] }),
  G('simon-floor', '🕺', 'Le tapis de danse', 'ダンス マット', 'simon', { mode: 'floor', pads: [4, 4, 4, 4, 4, 4], len: [2, 3, 3, 4, 4, 5] }),
  // A pet to look after (feed, wash, bed) and a train set (lay the track, the train runs)
  G('pet', '🐶', 'Mon animal', 'ペット', 'pet', { big: false }),
  G('train', '🚂', 'Le train', 'きしゃ', 'train', { big: false }),
  // Build a tower up to the star; lead an animal through a maze
  G('blocks', '🧱', 'Les cubes', 'つみき', 'blocks', { goal: [3, 3, 4, 4, 5, 5] }),
  G('maze', '🐭', 'Le labyrinthe', 'めいろ', 'maze', { world: 'small' }),
  G('lava', '🌋', 'Le sol est de la lave', 'ゆか が マグマ', 'lava', { big: false, n: [1, 1, 2, 2, 2, 3] }),
  G('trampoline', '🤸', 'Les trampolines', 'トランポリン', 'trampoline', { tramps: [3, 3, 4, 4, 5, 5], stars: [2, 3, 3, 4, 4, 5] }),
  G('mybody', '🧍', 'Mon corps', 'からだ', 'bodyparts', { n: [3, 4, 4, 5, 5, 6] }),
  G('spiderhero', '🕷️', 'Super Araignée', 'スパイダー ヒーロー', 'spiderhero', { big: false, n: [3, 3, 3, 3, 4, 4], speed: [3, 3, 3.5, 3.5, 4, 4], reach: [17] }),
  G('hotcold', '🌡️', 'Chaud ou froid', 'あつい？ つめたい？', 'hotcold', { world: 'small', places: [3, 3, 4, 4, 4, 4], decoys: [0], scenes: [1, 2, 3, 3, 3, 3] }),
  // My trip by plane: fly to a place on the map, a stamp in the passport
  G('flytrip', '🧳', 'Mon voyage en avion', 'ひこうき の たび', 'flytrip', {}),
];
