// The car town's missions (sentences in phrases-cars.js). Each: who must come
// (vehicle), where (at: a building id, an [x, y] spot, or a list to pick
// from), what appears there (marker, badge), where the vehicle then brings it
// (to: a building id or a list, else null), and when it can happen
// (when: 'day' | 'night', else both).
const M = (id, vehicle, at, marker, to = null, extra = {}) => ({ id, vehicle, at, marker, to, ...extra });
const HOUSES = ['house1', 'house2', 'house3', 'house4'];

export const MISSIONS = [
  M('fire', 'firetruck', ['house1', 'house2', 'shop1', 'shop2', 'house3', 'house4'], '🔥', null, { effect: 'spray' }),
  M('thief', 'police', 'shop1', '🦹', 'police', { moving: true }),
  M('hurt', 'ambulance', [[42, 54], [12, 54]], '🤕', 'hospital'),
  M('breakdown', 'towtruck', [[36, 74], [75, 30]], '🚙', 'garage', { badge: '💥' }),
  M('trash', 'garbage', ['shop2', 'house2', 'house4'], '🗑️', null),
  M('school', 'schoolbus', 'busstop', '🧒', 'school', { badge: '👧', when: 'day' }),
  M('letters', 'postvan', ['house3', 'house1', 'house4'], '✉️', 'post', { when: 'day' }),
  M('harbour', 'boat', 'harbour', '🧍‍♀️', null),
  M('taxi', 'taxi', ['house1', 'house3', 'house4'], '🧓', 'harbour', { badge: '🧳' }),
  M('parcel', 'truck', 'post', '📦', HOUSES),
  M('carrots', 'tractor', [[58, 40], [30, 38]], '🥕', 'shop1', { when: 'day' }),
  M('pizza', 'moped', 'shop2', '🍕', HOUSES),
  M('swimmer', 'speedboat', [[66, 18], [66, 42]], '🏊', 'harbour'),
  M('kitten', 'helicopter', [[30, 55], [41, 55], [76, 55]], '🐈', ['house2', 'house4']),
  M('busride', 'bus', 'busstop', '🧑‍🤝‍🧑', 'shop1'),
  M('wheels', 'lorry', 'harbour', '🛞', 'garage', { badge: '🛞' }),
  M('sick', 'ambulance', HOUSES, '🤒', 'hospital', { when: 'night' }),
  M('star', 'rocket', [[88, 40], [16, 40], [58, 40]], '🌟', null, { when: 'night' }),
];

/** The missions that can happen now ('day' | 'night'). */
export const missionsFor = (time) => MISSIONS.filter((m) => !m.when || m.when === time);

// The thief runs along the roads, round and round, until caught.
export const THIEF_ROUTE = [[94, 46], [84, 46], [84, 74], [48, 74], [48, 30], [22, 30], [22, 74], [48, 74], [48, 30], [84, 30], [84, 46]];
