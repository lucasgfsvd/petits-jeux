// The car town's map, in percent of the town (so it fits landscape and
// portrait): roads, river, buildings, vehicles and the mission list.
import { vehicles as baseVehicles } from './words-things.js';

const W = (fr, ja) => ({ fr, ja });
const base = new Map(baseVehicles.map((v) => [v.id, v]));

// Vehicles that only live in the town (their words; emoji are set below).
const extraWords = {
  garbage: W('le camion poubelle', 'ごみしゅうしゅうしゃ'),
  towtruck: W('la dépanneuse', 'レッカーしゃ'),
  schoolbus: W('le bus scolaire', 'スクールバス'),
  postvan: W('la camionnette de la poste', 'ゆうびんしゃ'),
  lorry: W('le poids lourd', 'おおきな トラック'),
  moped: W('le scooter', 'スクーター'),
  speedboat: W('le hors-bord', 'モーターボート'),
  smallplane: W('le petit avion', 'こがた ひこうき'),
};
export const vehicleWord = (id) => base.get(id) || extraWords[id];

// Roads: horizontal { y, from, to } and vertical { x, from, to } (centre lines).
export const ROADS = {
  h: [{ y: 30, from: 0, to: 100 }, { y: 74, from: 0, to: 100 }],
  v: [{ x: 22, from: 0, to: 100 }, { x: 48, from: 0, to: 100 }, { x: 84, from: 30, to: 100 }],
  roundabout: { x: 48, y: 30 },
  river: { from: 62, to: 70 }, // a river from top to bottom; roads cross it on bridges
  runway: { left: 72, right: 97, top: 7, bottom: 16 },
  railway: { y: 94 },
};

// [id, emoji, badge, x, y, word]
const B = (id, e, badge, x, y, word) => ({ id, e, badge, x, y, word });
export const BUILDINGS = [
  B('firestation', '🏢', '🧑‍🚒', 10, 14, W('la caserne des pompiers', 'しょうぼうしょ')),
  B('hospital', '🏥', null, 35, 14, W('l’hôpital', 'びょういん')),
  B('school', '🏫', null, 56, 14, W('l’école', 'がっこう')),
  B('house1', '🏠', null, 10, 46, W('la maison', 'いえ')),
  B('house2', '🏡', null, 10, 62, W('la maison', 'いえ')),
  B('police', '🏢', '👮', 35, 46, W('le commissariat', 'けいさつしょ')),
  B('garage', '🏭', '🔧', 56, 50, W('le garage', 'しゅうりこうじょう')),
  B('post', '🏤', null, 76, 46, W('la poste', 'ゆうびんきょく')),
  B('shop1', '🏪', null, 94, 46, W('le magasin', 'おみせ')),
  B('shop2', '🏬', null, 94, 62, W('le magasin', 'おみせ')),
  B('busstop', '🚏', null, 12, 84, W('l’arrêt de bus', 'バスてい')),
  B('house3', '🏠', null, 34, 84, W('la maison', 'いえ')),
  B('harbour', '⚓', null, 57, 86, W('le port', 'みなと')),
  B('house4', '🏡', null, 77, 84, W('la maison', 'いえ')),
];

// Scenery that does nothing but look nice.
export const DECOR = [['🌳', 30, 62], ['🌳', 41, 62], ['⛲', 36, 58], ['🌷', 4, 54], ['🌲', 94, 84], ['🏗️', 28, 8], ['🌳', 76, 62]];

// Draggable vehicles: [id, emoji, x, y, faces left (mirror when driven right), badge, css filter]
const V = (id, e, x, y, left = true, badge = null, filter = null) => ({ id, e, x, y, left, badge, filter, word: vehicleWord(id) });
export const VEHICLES = [
  V('firetruck', '🚒', 22, 16), V('ambulance', '🚑', 36, 30), V('police', '🚓', 48, 58),
  V('car', '🚗', 6, 30), V('taxi', '🚕', 57, 30), V('bus', '🚎', 92, 30),
  V('truck', '🚚', 30, 74), V('tractor', '🚜', 6, 74), V('motorbike', '🏍️', 22, 58),
  V('bike', '🚲', 42, 86, false), V('scooter', '🛴', 26, 88),
  V('garbage', '🚚', 92, 74, true, '♻️', 'hue-rotate(80deg)'), V('towtruck', '🛻', 58, 74, true, '🪝'),
  V('schoolbus', '🚌', 4, 88, true, '🎒'), V('postvan', '🚐', 84, 52, true, '✉️'),
  V('lorry', '🚛', 84, 88), V('moped', '🛵', 74, 74),
  V('speedboat', '🚤', 66, 58, false), V('boat', '⛵', 66, 82, false),
  V('smallplane', '🛩️', 88, 22, false), V('helicopter', '🚁', 40, 6), V('rocket', '🚀', 96, 88, false),
];

// The thief runs along the roads, round and round, until caught.
export const THIEF_ROUTE = [[94, 46], [84, 46], [84, 74], [48, 74], [48, 30], [22, 30], [22, 74], [48, 74], [48, 30], [84, 30], [84, 46]];

// Missions. at: a building id (or [x, y]); marker: what appears there;
// vehicle: who must come; to: where the vehicle then brings it (or null).
const M = (id, vehicle, at, marker, to = null, extra = {}) => ({ id, vehicle, at, marker, to, ...extra });
export const MISSIONS = [
  M('fire', 'firetruck', ['house1', 'house2', 'shop1', 'shop2', 'house3', 'house4'], '🔥', null, { effect: 'spray' }),
  M('thief', 'police', 'shop1', '🦹', 'police', { moving: true }),
  M('hurt', 'ambulance', [[42, 54], [12, 54]], '🤕', 'hospital'),
  M('breakdown', 'towtruck', [[36, 74], [75, 30]], '🚙', 'garage', { badge: '💥' }),
  M('trash', 'garbage', ['shop2', 'house2', 'house4'], '🗑️', null, { effect: 'collect' }),
  M('school', 'schoolbus', 'busstop', '🧒', 'school', { badge: '👧' }),
  M('letters', 'postvan', ['house3', 'house1', 'house4'], '✉️', 'post'),
  M('harbour', 'boat', 'harbour', '🧍‍♀️', null, { effect: 'board' }),
];
