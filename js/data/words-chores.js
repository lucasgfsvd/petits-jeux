// Words for the household chores game (おてつだい): rooms, tools, pets, family,
// things to put away. French keeps its article (le/la/l’), like every word list.
import { food } from './words-food.js';
import { clothes, house } from './words-things.js';

const W = (id, e, fr, ja, extra = {}) => ({ id, e, fr, ja, ...extra });
const pick = (list, id) => list.find((x) => x.id === id);

export const rooms = {
  garden: W('garden', '🌳', 'le jardin', 'にわ'),
  kitchen: W('kitchen', '🫖', 'la cuisine', 'だいどころ'),
  living: W('living', '🛋️', 'le salon', 'リビング'),
  bedroom: W('bedroom', '🛏️', 'la chambre', 'しんしつ'),
};

export const cw = {
  can: W('can', '', 'l’arrosoir', 'じょうろ'),
  flower: W('flower', '🌷', 'la fleur', 'おはな', { f: true }),
  sprout: W('sprout', '🌱', 'la petite plante', 'め'),
  dog: W('dog', '🐶', 'le chien', 'いぬ'),
  cat: W('cat', '🐱', 'le chat', 'ねこ'),
  rabbit: W('rabbit', '🐰', 'le lapin', 'うさぎ'),
  bone: W('bone', '🦴', 'l’os', 'ほね'),
  fish: W('fish', '🐟', 'le poisson', 'さかな'),
  carrot: pick(food, 'carrot'),
  bowl: W('bowl', '', 'la gamelle', 'ごはん の おさら'),
  tank: W('tank', '', 'l’aquarium', 'すいそう'),
  fishFood: W('fishFood', '', 'la nourriture des poissons', 'さかな の えさ'),
  sponge: W('sponge', '🧽', 'l’éponge', 'スポンジ'),
  plate: W('plate', '', 'l’assiette', 'おさら', { f: true }),
  sink: W('sink', '', 'l’évier', 'ながし'),
  tap: W('tap', '🚰', 'le robinet', 'じゃぐち'),
  rack: W('rack', '', 'l’égouttoir', 'みずきりかご'),
  toyBox: W('toyBox', '', 'le coffre à jouets', 'おもちゃばこ'),
  shelf: W('shelf', '', 'l’étagère', 'ほんだな'),
  line: W('line', '', 'le fil à linge', 'ものほし'),
  basket: W('basket', '🧺', 'le panier', 'かご'),
  sock: W('sock', '🧦', 'la chaussette', 'くつした', { f: true }),
  blanket: W('blanket', '', 'la couverture', 'かけぶとん'),
  pillow: W('pillow', '', 'l’oreiller', 'まくら'),
  teddy: pick(house, 'teddy'),
  bed: pick(house, 'bed'),
  broom: W('broom', '🧹', 'le balai', 'ほうき'),
  dust: W('dust', '', 'la poussière', 'ほこり'),
  fridge: W('fridge', '', 'le frigo', 'れいぞうこ'),
  cupboard: W('cupboard', '', 'le placard', 'とだな'),
  fork: W('fork', '🍴', 'la fourchette', 'フォーク', { f: true }),
  table: W('table', '', 'la table', 'テーブル'),
};

export const toys = [
  pick(house, 'teddy'),
  pick(house, 'ball'),
  W('toycar', '🚗', 'la petite voiture', 'ミニカー'),
  W('puzzle', '🧩', 'le puzzle', 'パズル'),
  W('yoyo', '🪀', 'le yoyo', 'ヨーヨー'),
  W('duck', '🦆', 'le canard', 'あひる'),
  W('dice', '🎲', 'le dé', 'サイコロ'),
  W('robot', '🤖', 'le robot', 'ロボット'),
  W('doll', '🪆', 'la poupée', 'にんぎょう'),
  W('kite', '🪁', 'le cerf-volant', 'たこ'),
];

export const books = [
  W('book-red', '📕', 'le livre rouge', 'あかい ほん'),
  W('book-green', '📗', 'le livre vert', 'みどり の ほん'),
  W('book-blue', '📘', 'le livre bleu', 'あおい ほん'),
  W('book-orange', '📙', 'le livre orange', 'オレンジ の ほん'),
];

/** Clothes that go on the line (from the clothes word list). */
export const washing = ['tshirt', 'dress', 'trousers', 'socks'].map((id) => pick(clothes, id));

/** Sock colours: the French adjective agrees with « la chaussette ». */
export const sockColors = [
  { id: 'red', hex: '#e53935', fr: 'rouge', ja: 'あか' },
  { id: 'blue', hex: '#1e88e5', fr: 'bleue', ja: 'あお' },
  { id: 'yellow', hex: '#fdd835', fr: 'jaune', ja: 'きいろ' },
  { id: 'green', hex: '#43a047', fr: 'verte', ja: 'みどり' },
];

export const coldThings = [
  pick(food, 'milk'),
  pick(food, 'cheese'),
  pick(food, 'icecream'),
  pick(food, 'egg'),
  W('butter', '🧈', 'le beurre', 'バター'),
];

export const dryThings = [
  pick(food, 'bread'),
  pick(food, 'cookie'),
  pick(food, 'croissant'),
  W('tin', '🥫', 'la boîte de conserve', 'かんづめ', { f: true }),
  W('honey', '🍯', 'le miel', 'はちみつ'),
];

export const flowers = ['🌷', '🌻', '🌼', '🌹', '🌸', '🪻'];

/** Who says thank you after a chore. */
export const family = [
  W('mum', '👩', 'maman', 'ママ'),
  W('dad', '👨', 'papa', 'パパ'),
  W('granny', '👵', 'mamie', 'おばあちゃん'),
  W('grandpa', '👴', 'papi', 'おじいちゃん'),
];

export const people = ['👩', '👨', '👧', '👦', '👵', '👴'];
