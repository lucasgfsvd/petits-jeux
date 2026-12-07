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
  G('studio', '🖼️', 'Atelier', 'アトリエ', 'studio', {}, { toy: true }),
  G('cars', '🚦', 'Les voitures', 'くるま の まち', 'cars', {}, { toy: true }),
  G('farm', '🐄', 'La ferme', 'ぼくじょう', 'playground', { scene: 'farm' }, { toy: true }),
  G('zoo', '🦒', 'Le zoo', 'どうぶつえん', 'playground', { scene: 'zoo' }, { toy: true }),
  G('animals', '🐮', 'Animaux', 'どうぶつ', 'pick', { pool: farm, n: EASY, caption: true }),
  G('colors', '🎨', 'Couleurs', 'いろ', 'pick', { pool: colors.slice(0, 6), kind: 'color', n: EASY }),
  G('shapes', '🔺', 'Formes', 'かたち', 'pick', { pool: basicShapes, kind: 'shape', n: EASY }),
  G('fruits', '🍎', 'Fruits', 'くだもの', 'pick', { pool: fruits.slice(0, 10), n: EASY, caption: true }),
  G('vehicles', '🚗', 'Véhicules', 'のりもの', 'pick', { pool: vehicles.slice(0, 10), n: EASY, caption: true }),
  G('body', '👃', 'Le corps', 'からだ', 'pick', { pool: body, n: EASY }),
  G('clothes', '👕', 'Habits', 'ふく', 'pick', { pool: clothes, n: EASY, caption: true }),
  G('food', '🍞', 'À table', 'たべもの', 'pick', { pool: food, n: EASY, caption: true }),
  G('feelings', '😀', 'Émotions', 'きもち', 'pick', { pool: feelings.slice(0, 5), n: EASY, prompt: 'whoIs', wrongSay: false }),
  G('sky', '🌈', 'Le ciel', 'そら', 'pick', { pool: sky, n: EASY, caption: true }),
  G('music', '🥁', 'Musique', 'がっき', 'pick', { pool: music, n: EASY, caption: true }),
  G('sea', '🐳', 'La mer', 'うみ', 'pick', { pool: sea, n: EASY, caption: true }),
  G('count', '🧮', 'Compter', 'かぞえよう', 'count', { max: [3, 4, 5] }),
  G('digits', '1️⃣', 'Chiffres', 'すうじ', 'pick', { pool: numberRange(1, 5), kind: 'number', n: EASY, prompt: 'popThe' }),
  G('balloons', '🎈', 'Ballons', 'ふうせん', 'pop', { mode: 'free', goal: [8, 10, 12] }),
  G('balloon-colors', '🔴', 'Ballons couleur', 'いろ ふうせん', 'pop', { mode: 'color', pool: basicColors, goal: [3, 4, 5] }),
  G('shadows', '👤', 'Ombres', 'かげ', 'shadow', { pool: [...farm, ...fruits], n: [2, 3, 3] }),
  G('puzzle', '🧩', 'Puzzle', 'パズル', 'puzzle', { pool: [...farm, ...wild], pieces: [2, 4, 4] }),
  G('memory', '🃏', 'Mémoire', 'カード あわせ', 'memory', { pool: farm, pairs: [2, 3, 3] }),
  G('paint', '🖍️', 'Dessin', 'おえかき', 'paint', {}, { toy: true }),
  G('xylophone', '🎹', 'Xylophone', 'もっきん', 'piano', {}, { toy: true }),
  G('sounds', '🐓', 'Cris des animaux', 'なきごえ', 'sounds', { pool: noisy }, { toy: true }),
  G('feed', '🍽️', 'Nourrir', 'ごはん あげて', 'feed', { animals: [...farm, ...wild], foods: allFood, n: [2, 2, 3] }),
  G('big-small', '🐘', 'Grand ou petit', 'おおきい ちいさい', 'bigsmall', { pool: [...farm, ...fruits], n: [2, 3, 3] }),
  G('sort-colors', '🧺', 'Ranger', 'おかたづけ', 'sort', { mode: 'color', pool: basicColors, groups: [2, 2, 3], items: [4, 5, 6] }),
  G('more', '⚖️', 'Le plus', 'おおい', 'compare', { mode: 'groups', max: [4, 5, 6] }),
  G('stars', '🌟', 'Étoiles', 'ほし', 'stars', { max: 10 }, { toy: true }),
  G('hide', '🌳', 'Cache-cache', 'かくれんぼ', 'hide', { pool: farm, spots: [2, 3, 4] }),
  G('same', '👯', 'Pareil', 'おなじ', 'same', { pool: [...allAnimals, ...fruits], n: [2, 3, 4] }),
  G('order', '🪜', 'Dans l’ordre', 'じゅんばん', 'order', { mode: 'numbers', max: [3, 4, 5] }),
  G('day-times', '🌅', 'Matin et soir', 'あさ と よる', 'whenday', { n: [2, 3, 4] }),
  G('seasons', '🌸', 'Les saisons', 'きせつ', 'pick', { pool: seasons, n: [2, 3, 4], caption: true }),
  G('kitchen', '🍳', 'La cuisine', 'おりょうり', 'kitchen', { orders: false }),
  G('dressup', '👗', 'Habillage', 'きせかえ', 'dressup', {}, { toy: true }),
  G('ballet', '🩰', 'Ballet', 'バレエ', 'ballet', { ring: false }),
  G('fishing', '🎣', 'La pêche', 'さかなつり', 'fishing', { mode: 'free', goal: [3, 4, 5] }),
  G('dino', '🦖', 'Les dinosaures', 'きょうりゅう', 'dino', {}),
  G('rocket', '🚀', 'La fusée', 'ロケット', 'rocket', {}),
  G('drums', '🥁', 'La batterie', 'ドラム', 'drums', {}, { toy: true }),
  G('kart', '🏎️', 'Course de karts', 'カート レース', 'kart', {}, { toy: true }),
  G('football', '⚽', 'Football', 'サッカー', 'football', { goalW: [0.75, 0.7, 0.65], keeper: [0.6, 0.8, 1], save: [0.1, 0.2, 0.25] }),
  G('basketball', '🏀', 'Basket', 'バスケット', 'basketball', { tol: [0.17, 0.15, 0.13], move: [0, 0, 0.08] }),
  // Touchable clock and days song
  G('myclock', '⏰', 'Mon horloge', 'とけい', 'myclock', { simple: true }, { toy: true }),
  G('days-song', '🎵', 'La chanson des jours', 'ようび の うた', 'song', { kind: 'days' }, { toy: true }),
];
