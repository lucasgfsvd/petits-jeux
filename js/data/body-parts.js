// The parts of the body for "Mon corps" (からだ, js/mechanics/bodyparts.js),
// their words, where they are on the drawn child (figure units: 200 × 420,
// bodyparts/figure.js) and the sentences. Japanese avoids the particle は.
// at: one spot per part ([x, y], both sides for pairs), r: its touch radius.
// big: only in the 5-year-old world. Legs are not asked by touch (あし
// also means foot); they are a piece of the body to build.
import { lang } from '../core/i18n.js';
import { pickOne } from '../core/ui.js';

const P = (id, fr, ja, at, r, big = false) => ({ id, fr, ja, at, r, big });

export const PARTS = [
  P('head', 'la tête', 'あたま', [[100, 75]], 44),
  P('hair', 'les cheveux', 'かみのけ', [[100, 36], [66, 50], [134, 50]], 14),
  P('eyes', 'les yeux', 'め', [[84, 72], [116, 72]], 9),
  P('nose', 'le nez', 'はな', [[100, 87]], 8),
  P('mouth', 'la bouche', 'くち', [[100, 103]], 9),
  P('ears', 'les oreilles', 'みみ', [[56, 80], [144, 80]], 10),
  P('arms', 'les bras', 'うで', [[52, 192], [148, 192]], 14),
  P('hands', 'les mains', 'て', [[36, 274], [164, 274]], 14),
  P('belly', 'le ventre', 'おなか', [[100, 200]], 28),
  P('knees', 'les genoux', 'ひざ', [[84, 322], [116, 322]], 11),
  P('feet', 'les pieds', 'あし', [[80, 378], [120, 378]], 16),
  P('eyebrows', 'les sourcils', 'まゆげ', [[84, 58], [116, 58]], 7, true),
  P('cheeks', 'les joues', 'ほっぺ', [[76, 95], [124, 95]], 8, true),
  P('chin', 'le menton', 'あご', [[100, 117]], 7, true),
  P('neck', 'le cou', 'くび', [[100, 134]], 9, true),
  P('shoulders', 'les épaules', 'かた', [[72, 158], [128, 158]], 11, true),
  P('elbows', 'les coudes', 'ひじ', [[46, 216], [154, 216]], 9, true),
  P('fingers', 'les doigts', 'ゆび', [[36, 292], [164, 292]], 8, true),
  P('navel', 'le nombril', 'おへそ', [[100, 224]], 6, true),
  P('toes', 'les orteils', 'あし の ゆび', [[80, 387], [120, 387]], 7, true),
];

// The pieces of the body to put together (build way): box = [x, y, w, h].
// small: the 3-year-olds' pieces (arms come with the body, legs as a pair).
export const PIECES = {
  small: [
    { id: 'head', fr: 'la tête', ja: 'あたま', groups: ['head'], box: [44, 20, 112, 104] },
    { id: 'body', fr: 'le ventre', ja: 'おなか', groups: ['torso', 'armL', 'armR'], box: [18, 108, 164, 194] },
    { id: 'legs', fr: 'les jambes', ja: 'あし', groups: ['legL', 'legR'], box: [56, 278, 88, 116] },
  ],
  big: [
    { id: 'head', fr: 'la tête', ja: 'あたま', groups: ['head'], box: [44, 20, 112, 104] },
    { id: 'body', fr: 'le ventre', ja: 'おなか', groups: ['torso'], box: [60, 108, 80, 184] },
    { id: 'armL', fr: 'le bras', ja: 'うで', groups: ['armL'], box: [18, 146, 58, 154] },
    { id: 'armR', fr: 'le bras', ja: 'うで', groups: ['armR'], box: [124, 146, 58, 154] },
    { id: 'legL', fr: 'la jambe', ja: 'あし', groups: ['legL'], box: [56, 278, 46, 116] },
    { id: 'legR', fr: 'la jambe', ja: 'あし', groups: ['legR'], box: [98, 278, 46, 116] },
  ],
};

// The children drawn: skin, hair colour and style, swimsuit colour.
export const LOOKS = [
  { skin: '#f6d1b3', hair: '#6d4c41', style: 'short', suit: '#1e88e5' },
  { skin: '#8d5b3e', hair: '#212121', style: 'puffs', suit: '#e91e63' },
  { skin: '#ffe0bd', hair: '#f9a825', style: 'long', suit: '#43a047' },
  { skin: '#c68e63', hair: '#3e2723', style: 'short', suit: '#fb8c00' },
  { skin: '#e8b996', hair: '#b71c1c', style: 'long', suit: '#7e57c2' },
];

// The two ways to play (corner button): touch the named part, build the body.
export const WAYS = [
  { id: 'touch', pic: '👆', name: { fr: 'Touche', ja: 'さわる' } },
  { id: 'build', pic: '🧩', name: { fr: 'Construis', ja: 'くみたて' } },
];

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const S = {
  // first instructions: one action, at most 45 characters in French
  touch: { fr: (p) => `Touche ${p.fr} !`, ja: (p) => `${p.ja} を さわって！` },
  build: { fr: 'Remets le corps en place !', ja: 'からだ を くみたてよう！' },
  named: { fr: (p) => `${cap(p.fr)} !`, ja: (p) => `${p.ja}！` },
  other: { fr: (p) => `Ça, c’est ${p.fr} !`, ja: (p) => `それ、 ${p.ja} だよ！` },
  built: { fr: ['Le voilà tout entier !', 'Bravo, tout est en place !'], ja: ['できた！ げんき いっぱい！', 'ぜんぶ くっついた！'] },
  done: { fr: ['Bravo, tu connais ton corps !', 'Super !'], ja: ['からだ の めいじん！', 'すごい！'] },
};

/** bpSay('touch', part) → a sentence; bpSay('built') → a random variant. */
export function bpSay(key, ...args) {
  const p = S[key][lang()];
  if (typeof p === 'function') return p(...args);
  return Array.isArray(p) ? pickOne(p) : p;
}
