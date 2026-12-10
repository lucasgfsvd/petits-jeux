// The places of "Mon voyage en avion" (mechanics/flytrip.js): where each one
// sits on the cartoon map (map units 1000 × 600, mechanics/flytrip/map.js),
// its picture (an emoji, or `art`: a drawing in flytrip/art.js), who welcomes
// the plane (host + how it moves), and the three things to discover in the
// big world: a food, an animal and how people say hello there (spoken in the
// child's own language: French letters, Japanese kana). Places with nobody
// living there say how cold it is instead (hello: null).
// name: with its article (sentences); to: "go to…" in French; label: under the picture.

const P = (id, x, y, pic, bg, name, to, label, host, food, animal, hello) =>
  ({ id, x, y, pic, bg, name, to, label, host, food, animal, hello });

export const PLACES = [
  P('paris', 482, 162, { art: 'tower' }, '#ffe0b2',
    { fr: 'Paris', ja: 'パリ' }, 'à Paris', { fr: 'Paris', ja: 'パリ' },
    { pic: '🐱', hat: 'beret', move: 'wave' },
    { pic: '🥐', fr: 'le croissant', ja: 'クロワッサン' },
    { pic: '🐓', fr: 'le coq', ja: 'おんどり' },
    { fr: 'Bonjour', ja: 'ボンジュール' }),
  P('japan', 906, 196, { art: 'fuji' }, '#fce4ec',
    { fr: 'le Japon', ja: 'にほん' }, 'au Japon', { fr: 'Japon', ja: 'にほん' },
    { pic: '🐒', move: 'wave' },
    { pic: '🍙', fr: 'l’onigiri', ja: 'おにぎり' },
    { pic: '🦌', fr: 'le cerf', ja: 'しか' },
    { fr: 'Konnichiwa', ja: 'こんにちは' }),
  P('newyork', 318, 158, { art: 'statue' }, '#e0f2f1',
    { fr: 'New York', ja: 'ニューヨーク' }, 'à New York', { fr: 'New York', ja: 'ニューヨーク' },
    { pic: '🐶', move: 'wave' },
    { pic: '🌭', fr: 'le hot-dog', ja: 'ホットドッグ' },
    { pic: '🐿️', fr: 'l’écureuil', ja: 'りす' },
    { fr: 'Hello', ja: 'ハロー' }),
  P('egypt', 548, 228, { art: 'pyramids' }, '#fff8e1',
    { fr: 'l’Égypte', ja: 'エジプト' }, 'en Égypte', { fr: 'Égypte', ja: 'エジプト' },
    { pic: '🐪', move: 'nod' },
    { pic: '🧆', fr: 'le falafel', ja: 'ファラフェル' },
    { pic: '🐊', fr: 'le crocodile', ja: 'わに' },
    { fr: 'Marhaba', ja: 'マルハバ' }),
  P('australia', 852, 422, { emoji: '🦘' }, '#ffccbc',
    { fr: 'l’Australie', ja: 'オーストラリア' }, 'en Australie', { fr: 'Australie', ja: 'オーストラリア' },
    { pic: '🦘', move: 'bounce' },
    { pic: '🍖', fr: 'le barbecue', ja: 'バーベキュー' },
    { pic: '🐨', fr: 'le koala', ja: 'コアラ' },
    { fr: 'Hello', ja: 'ハロー' }),
  P('antarctica', 500, 572, { emoji: '🐧' }, '#e3f2fd',
    { fr: 'l’Antarctique', ja: 'なんきょく' }, 'en Antarctique', { fr: 'Antarctique', ja: 'なんきょく' },
    { pic: '🐧', move: 'slide' },
    { pic: '🐟', fr: 'le poisson', ja: 'さかな' },
    { pic: '🦭', fr: 'le phoque', ja: 'あざらし' },
    null),
  P('savanna', 570, 332, { emoji: '🦒' }, '#fff59d',
    { fr: 'la savane', ja: 'サバンナ' }, 'dans la savane', { fr: 'Savane', ja: 'サバンナ' },
    { pic: '🦁', move: 'bounce' },
    { pic: '🥭', fr: 'la mangue', ja: 'マンゴー' },
    { pic: '🦒', fr: 'la girafe', ja: 'きりん' },
    { fr: 'Jambo', ja: 'ジャンボ' }),
  P('amazon', 312, 352, { emoji: '🦜' }, '#c8e6c9',
    { fr: 'l’Amazonie', ja: 'アマゾン' }, 'en Amazonie', { fr: 'Amazonie', ja: 'アマゾン' },
    { pic: '🦜', move: 'flap' },
    { pic: '🍍', fr: 'l’ananas', ja: 'パイナップル' },
    { pic: '🐒', fr: 'le singe', ja: 'さる' },
    { fr: 'Olá', ja: 'オラ' }),
  P('china', 762, 192, { emoji: '🐼' }, '#dcedc8',
    { fr: 'la Chine', ja: 'ちゅうごく' }, 'en Chine', { fr: 'Chine', ja: 'ちゅうごく' },
    { pic: '🐼', move: 'wave' },
    { pic: '🥟', fr: 'les raviolis', ja: 'ギョーザ' },
    { pic: '🐅', fr: 'le tigre', ja: 'とら' },
    { fr: 'Ni hao', ja: 'ニーハオ' }),
  P('india', 690, 278, { emoji: '🐘' }, '#ffe0b2',
    { fr: 'l’Inde', ja: 'インド' }, 'en Inde', { fr: 'Inde', ja: 'インド' },
    { pic: '🐘', move: 'nod' },
    { pic: '🍛', fr: 'le curry', ja: 'カレー' },
    { pic: '🦚', fr: 'le paon', ja: 'くじゃく' },
    { fr: 'Namaste', ja: 'ナマステ' }),
  P('north', 402, 66, { emoji: '🐻‍❄️' }, '#e1f5fe',
    { fr: 'le pôle Nord', ja: 'ほっきょく' }, 'au pôle Nord', { fr: 'Pôle Nord', ja: 'ほっきょく' },
    { pic: '🐻‍❄️', move: 'wave' },
    { pic: '🐟', fr: 'le poisson', ja: 'さかな' },
    { pic: '🦊', fr: 'le renard blanc', ja: 'しろい きつね' },
    null),
];

/** Where the plane starts on a first trip (the family's home side of the map). */
export const HOME = 'paris';

export const placeById = (id) => PLACES.find((p) => p.id === id) || PLACES[0];
