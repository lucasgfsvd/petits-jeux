// Recipes (mechanics/recipe.js): simple dishes made step by step with the
// fingers. Every recipe has exactly FIVE steps — one round each, so five
// progress dots make one dish and one star.
// A step: { do, … } — what the child does (mechanics/recipe/steps/<do>.js):
//   add    carry each ingredient into the bowl / pot / blender (items: [{ w, n: [small, big] }], mix: colour once stirred)
//   stir   rub the spoon in the bowl or pot until it is smooth
//   knead  tap the dough n times        roll   rub the rolling pin over the dough
//   spread rub the spoon of sauce over the dough
//   top    tap (or carry) things onto the dish: n pieces (on: what the dish looks like)
//   cut    the knife over each item (or tap it): n slices each
//   wash   rub each item under the tap until it is clean
//   pour   carry the bowl / pot / blender onto the pan / bowl / glass
//   flip   wait for the bubbles, then touch the pan to flip (n pancakes)
//   bake   carry the dish into the oven, wait for the ding, open it
//   blend  touch the button n times
// n: [3-year-old's world, 5-year-old's world]. French keeps its article.

const W = (id, e, fr, ja, extra = {}) => ({ id, e, fr, ja, ...extra });

/** Ingredients, tools and pots. color: what it looks like poured or mixed. */
export const rw = {
  flour: W('flour', '🌾', 'la farine', 'こむぎこ', { color: '#fffaf0', f: true }),
  egg: W('egg', '🥚', 'l’œuf', 'たまご', { color: '#ffd54f' }),
  milk: W('milk', '🥛', 'le lait', 'ぎゅうにゅう', { color: '#ffffff' }),
  water: W('water', '💧', 'l’eau', 'おみず', { color: '#b3e5fc', f: true }),
  salt: W('salt', '🧂', 'le sel', 'しお', { color: '#ffffff' }),
  butter: W('butter', '🧈', 'le beurre', 'バター', { color: '#fff59d' }),
  sauce: W('sauce', '🥫', 'la sauce tomate', 'トマトソース', { color: '#e53935', f: true }),
  cheese: W('cheese', '🧀', 'le fromage', 'チーズ'),
  mushroom: W('mushroom', '🍄', 'le champignon', 'きのこ'),
  olive: W('olive', '🫒', 'l’olive', 'オリーブ', { f: true }),
  ham: W('ham', '🥓', 'le jambon', 'ハム'),
  pepper: W('pepper', '🫑', 'le poivron', 'ピーマン'),
  carrot: W('carrot', '🥕', 'la carotte', 'にんじん', { f: true }),
  potato: W('potato', '🥔', 'la pomme de terre', 'じゃがいも', { f: true }),
  tomato: W('tomato', '🍅', 'la tomate', 'トマト', { f: true }),
  cucumber: W('cucumber', '🥒', 'le concombre', 'きゅうり'),
  lettuce: W('lettuce', '🥬', 'la salade', 'レタス', { f: true }),
  corn: W('corn', '🌽', 'le maïs', 'コーン'),
  boiled: W('boiled', '🥚', 'l’œuf dur', 'ゆでたまご'),
  banana: W('banana', '🍌', 'la banane', 'バナナ', { f: true }),
  strawberry: W('strawberry', '🍓', 'la fraise', 'いちご', { f: true }),
  blueberry: W('blueberry', '🫐', 'la myrtille', 'ブルーベリー', { f: true }),
  honey: W('honey', '🍯', 'le miel', 'はちみつ'),
  chocolate: W('chocolate', '🍫', 'le chocolat', 'チョコレート'),
  doughball: W('doughball', '🟤', 'la boule de pâte', 'クッキー の きじ', { f: true, baked: '🍪' }),
  bread: W('bread', '🍞', 'le pain', 'パン'),
  dough: W('dough', '', 'la pâte', 'きじ', { f: true }),
  // tools and pots
  spoon: W('spoon', '🥄', 'la cuillère', 'スプーン', { f: true }),
  knife: W('knife', '🔪', 'le couteau', 'ほうちょう'),
  pin: W('pin', '', 'le rouleau', 'めんぼう'),
  bowl: W('bowl', '', 'le bol', 'ボウル'),
  pot: W('pot', '', 'la marmite', 'おなべ', { f: true }),
  blender: W('blender', '', 'le mixeur', 'ミキサー'),
  pan: W('pan', '', 'la poêle', 'フライパン', { f: true }),
  glass: W('glass', '', 'le verre', 'コップ'),
  soupbowl: W('soupbowl', '', 'l’assiette creuse', 'スープ の おさら', { f: true }),
  oven: W('oven', '', 'le four', 'オーブン'),
  button: W('button', '', 'le bouton', 'ボタン'),
};

const A = (w, n = [1, 1]) => ({ w, n });

export const recipes = [
  {
    id: 'crepes', e: '🥞', fr: 'les crêpes', ja: 'パンケーキ',
    steps: [
      { do: 'add', into: 'bowl', items: [A('flour'), A('egg', [1, 2]), A('milk')], mix: '#f6e0a4' },
      { do: 'stir', in: 'bowl' },
      { do: 'pour', from: 'bowl', into: 'pan' },
      { do: 'flip', n: [1, 2] },
      { do: 'top', on: 'pancakes', items: ['strawberry', 'banana', 'blueberry', 'honey'], n: [3, 5] },
    ],
  },
  {
    id: 'bread', e: '🍞', fr: 'le pain', ja: 'パン',
    steps: [
      { do: 'add', into: 'bowl', items: [A('flour', [1, 2]), A('water'), A('salt')], mix: '#f1e3c6' },
      { do: 'stir', in: 'bowl' },
      { do: 'knead', n: [5, 8] },
      { do: 'bake', look: 'loaf' },
      { do: 'cut', items: ['bread'], n: [3, 5] },
    ],
  },
  {
    id: 'pizza', e: '🍕', fr: 'la pizza', ja: 'ピザ',
    steps: [
      { do: 'knead', n: [4, 6] },
      { do: 'roll' },
      { do: 'spread' },
      { do: 'top', on: 'pizza', items: ['cheese', 'mushroom', 'olive', 'ham', 'pepper'], n: [4, 6] },
      { do: 'bake', look: 'pizza' },
    ],
  },
  {
    id: 'soup', e: '🍲', fr: 'la soupe', ja: 'やさい スープ',
    steps: [
      { do: 'wash', items: ['carrot', 'potato'] },
      { do: 'cut', items: ['carrot', 'potato'], n: [2, 3] },
      { do: 'add', into: 'pot', items: [A('carrot'), A('potato'), A('water', [1, 2])], mix: '#f4a340' },
      { do: 'stir', in: 'pot' },
      { do: 'pour', from: 'pot', into: 'soupbowl' },
    ],
  },
  {
    id: 'salad', e: '🥗', fr: 'la salade', ja: 'サラダ',
    steps: [
      { do: 'wash', items: ['tomato', 'cucumber'] },
      { do: 'cut', items: ['tomato', 'cucumber'], n: [2, 3] },
      { do: 'add', into: 'bowl', items: [A('lettuce'), A('tomato'), A('cucumber')], mix: null },
      { do: 'stir', in: 'bowl' },
      { do: 'top', on: 'salad', items: ['corn', 'boiled', 'olive'], n: [3, 5] },
    ],
  },
  {
    id: 'cookies', e: '🍪', fr: 'les cookies', ja: 'クッキー',
    steps: [
      { do: 'add', into: 'bowl', items: [A('flour'), A('butter'), A('egg')], mix: '#e8c48a' },
      { do: 'stir', in: 'bowl' },
      { do: 'top', on: 'tray', items: ['doughball'], n: [4, 6] },
      { do: 'top', on: 'tray', items: ['chocolate'], n: [3, 5] },
      { do: 'bake', look: 'tray' },
    ],
  },
  {
    id: 'smoothie', e: '🥤', fr: 'le smoothie', ja: 'スムージー',
    steps: [
      { do: 'wash', items: ['strawberry'] },
      { do: 'cut', items: ['banana', 'strawberry'], n: [2, 3] },
      { do: 'add', into: 'blender', items: [A('banana'), A('strawberry'), A('milk')], mix: '#f8bbd0' },
      { do: 'blend', n: [2, 3] },
      { do: 'pour', from: 'blender', into: 'glass' },
    ],
  },
];

/** The picture of each kind of step, on the recipe card. */
export const STEP_PIC = { add: '🥣', stir: '🥄', knead: '✋', roll: '🫓', spread: '🥫', cut: '🔪', wash: '💧',
  pour: '🫗', flip: '🍳', bake: '🔥', blend: '🌀' };

/** Who tastes the dish at the end. */
export const tasters = ['🐻', '🐼', '🐰', '🐶', '🐱', '🦊', '🐸', '🐵', '🐯', '🐨'];
