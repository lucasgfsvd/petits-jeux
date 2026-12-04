// Calendar words: days, months, seasons, times of day, dates, yearly events.
// French weeks start on Monday, like a French calendar.

const D = (id, fr, ja, short) => ({ id, fr, ja, short });
export const days = [
  D('mon', 'lundi', 'げつようび', { fr: 'L', ja: 'げつ' }),
  D('tue', 'mardi', 'かようび', { fr: 'M', ja: 'か' }),
  D('wed', 'mercredi', 'すいようび', { fr: 'M', ja: 'すい' }),
  D('thu', 'jeudi', 'もくようび', { fr: 'J', ja: 'もく' }),
  D('fri', 'vendredi', 'きんようび', { fr: 'V', ja: 'きん' }),
  D('sat', 'samedi', 'どようび', { fr: 'S', ja: 'ど' }),
  D('sun', 'dimanche', 'にちようび', { fr: 'D', ja: 'にち' }),
];

// `season` is the index in `seasons` (northern hemisphere: Dec–Feb is winter).
const M = (n, e, fr, ja, season) => ({ id: `m${n}`, n, e, fr, ja, season });
export const months = [
  M(1, '🎿', 'janvier', 'いちがつ', 3),
  M(2, '🧣', 'février', 'にがつ', 3),
  M(3, '🌱', 'mars', 'さんがつ', 0),
  M(4, '🐣', 'avril', 'しがつ', 0),
  M(5, '🌷', 'mai', 'ごがつ', 0),
  M(6, '🍓', 'juin', 'ろくがつ', 1),
  M(7, '🍉', 'juillet', 'しちがつ', 1),
  M(8, '☀️', 'août', 'はちがつ', 1),
  M(9, '🍇', 'septembre', 'くがつ', 2),
  M(10, '🍄', 'octobre', 'じゅうがつ', 2),
  M(11, '🌰', 'novembre', 'じゅういちがつ', 2),
  M(12, '❄️', 'décembre', 'じゅうにがつ', 3),
];

export const seasons = [
  { id: 'spring', e: '🌸', fr: 'le printemps', ja: 'はる', hex: '#f8bbd0' },
  { id: 'summer', e: '🏖️', fr: 'l’été', ja: 'なつ', hex: '#fff59d' },
  { id: 'autumn', e: '🍂', fr: 'l’automne', ja: 'あき', hex: '#ffcc80' },
  { id: 'winter', e: '⛄', fr: 'l’hiver', ja: 'ふゆ', hex: '#b3e5fc' },
];

// Times of day, and things we do then (the 3-year-old's "when?" game).
export const dayparts = [
  { id: 'morning', e: '🌅', fr: 'le matin', ja: 'あさ' },
  { id: 'afternoon', e: '🌞', fr: 'l’après-midi', ja: 'ひる' },
  { id: 'evening', e: '🌆', fr: 'le soir', ja: 'ゆうがた' },
  { id: 'night', e: '🌙', fr: 'la nuit', ja: 'よる' },
];
const A = (id, e, when, fr, ja) => ({ id, e, when, fr, ja });
export const dayActivities = [
  A('breakfast', '🥣', 'morning', 'Quand est-ce qu’on prend le petit-déjeuner ?', 'あさごはん、いつ たべる？'),
  A('sunrise', '🌄', 'morning', 'Quand est-ce que le soleil se lève ?', 'おひさま が のぼる の、いつ？'),
  A('park', '🛝', 'afternoon', 'Quand est-ce qu’on joue au parc après l’école ?', 'がっこう の あと、こうえん で あそぶ の、いつ？'),
  A('snack', '🍪', 'afternoon', 'Quand est-ce qu’on prend le goûter ?', 'おやつ、いつ たべる？'),
  A('dinner', '🍲', 'evening', 'Quand est-ce qu’on dîne ?', 'ばんごはん、いつ たべる？'),
  A('sunset', '🌇', 'evening', 'Quand est-ce que le soleil se couche ?', 'おひさま が しずむ の、いつ？'),
  A('sleep', '🛌', 'night', 'Quand est-ce qu’on dort ?', 'ねる の、いつ？'),
  A('stars', '✨', 'night', 'Quand est-ce qu’on voit les étoiles ?', 'ほし が みえる の、いつ？'),
];

// Day of the month as spoken: French "le 14", Japanese irregular readings.
const JA_DATE = ['', 'ついたち', 'ふつか', 'みっか', 'よっか', 'いつか', 'むいか', 'なのか', 'ようか', 'ここのか', 'とおか',
  'じゅういちにち', 'じゅうににち', 'じゅうさんにち', 'じゅうよっか', 'じゅうごにち', 'じゅうろくにち', 'じゅうしちにち',
  'じゅうはちにち', 'じゅうくにち', 'はつか', 'にじゅういちにち', 'にじゅうににち', 'にじゅうさんにち', 'にじゅうよっか',
  'にじゅうごにち', 'にじゅうろくにち', 'にじゅうしちにち', 'にじゅうはちにち', 'にじゅうくにち', 'さんじゅうにち', 'さんじゅういちにち'];
/** { fr: 'le 14' | 'le 1er', ja: 'じゅうよっか' } */
export const dateWord = (d) => ({ fr: d === 1 ? 'le 1er' : `le ${d}`, ja: JA_DATE[d] });

// Events on the year wheel. `months` = the month numbers that count as right.
const E = (id, e, months_, fr, ja) => ({ id, e, months: months_, fr, ja });
export const yearEvents = [
  E('newyear', '🎍', [1], 'le Nouvel An', 'おしょうがつ'),
  E('dolls', '🎎', [3], 'la fête des poupées', 'ひなまつり'),
  E('blossom', '🌸', [4], 'les cerisiers en fleurs', 'おはなみ'),
  E('children', '🎏', [5], 'la fête des enfants', 'こどもの ひ'),
  E('tanabata', '🎋', [7], 'Tanabata', 'たなばた'),
  E('holidays', '🏖️', [7, 8], 'les grandes vacances', 'なつやすみ'),
  E('halloween', '🎃', [10], 'Halloween', 'ハロウィン'),
  E('christmas', '🎄', [12], 'Noël', 'クリスマス'),
];
