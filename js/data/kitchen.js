// The kitchen: dishes and their ingredients.
// mode: 'stack' (layers pile up: burger, cake, ice cream), 'flat' (toppings land
// where dropped on a round base: pizza), 'pieces' (each base makes a new piece,
// toppings go on the pieces: sushi), 'skewer' (each piece slides onto a stick:
// fruit skewer). A flat dish may name its base look: base 'saladbowl' / 'soupbowl'.
// An ingredient: { id, icon (emoji, or swatch colour), fr, ja, f (feminine l'…),
//   layer: CSS look of its layer (stack/flat), topping: true (sits on top),
//   base: true (pieces mode: makes a new piece), order: true (can be in an order) }

const I = (id, icon, fr, ja, extra = {}) => ({ id, icon, fr, ja, ...extra });

export const dishes = [
  {
    id: 'burger', e: '🍔', fr: 'le burger', ja: 'ハンバーガー', mode: 'stack',
    ingredients: [
      I('bun', '🍞', 'le pain', 'パン', { layer: 'bun' }),
      I('patty', '🥩', 'la viande', 'おにく', { layer: 'patty', order: true }),
      I('cheese', '🧀', 'le fromage', 'チーズ', { layer: 'cheese', order: true }),
      I('salad', '🥬', 'la salade', 'レタス', { layer: 'salad', order: true }),
      I('tomato', '🍅', 'la tomate', 'トマト', { layer: 'tomato', order: true }),
      I('onion', '🧅', 'l’oignon', 'たまねぎ', { layer: 'onion' }),
      I('pickle', '🥒', 'le cornichon', 'ピクルス', { layer: 'pickle', order: true }),
      I('egg', '🍳', 'l’œuf', 'めだまやき', { layer: 'egg' }),
    ],
  },
  {
    id: 'pizza', e: '🍕', fr: 'la pizza', ja: 'ピザ', mode: 'flat',
    ingredients: [
      I('sauce', '🥫', 'la sauce tomate', 'トマトソース', { layer: 'sauce' }),
      I('mozza', '🧀', 'le fromage', 'チーズ', { layer: 'mozza' }),
      I('mushroom', '🍄', 'le champignon', 'マッシュルーム', { topping: true, order: true }),
      I('olive', '🫒', 'l’olive', 'オリーブ', { topping: true, order: true, f: true }),
      I('ham', '🥓', 'le jambon', 'ハム', { topping: true, order: true }),
      I('pepper', '🫑', 'le poivron', 'ピーマン', { topping: true, order: true }),
      I('pineapple', '🍍', 'l’ananas', 'パイナップル', { topping: true, order: true }),
      I('corn', '🌽', 'le maïs', 'コーン', { topping: true }),
      I('basil', '🌿', 'le basilic', 'バジル', { topping: true }),
    ],
  },
  {
    id: 'sushi', e: '🍣', fr: 'les sushis', ja: 'おすし', mode: 'pieces',
    ingredients: [
      I('rice', '🍚', 'le riz', 'ごはん', { base: true }),
      I('salmon', { swatch: '#ff8a65', stripes: true }, 'le saumon', 'サーモン', { topping: true, layer: 'salmon', order: true }),
      I('tuna', { swatch: '#e53935' }, 'le thon', 'まぐろ', { topping: true, layer: 'tuna', order: true }),
      I('omelette', { swatch: '#ffd54f' }, 'l’omelette', 'たまご', { topping: true, layer: 'omelette', order: true, f: true }),
      I('shrimp', '🦐', 'la crevette', 'えび', { topping: true, layer: 'shrimp', order: true }),
      I('cucumber', '🥒', 'le concombre', 'きゅうり', { topping: true, layer: 'cucumber' }),
      I('avocado', '🥑', 'l’avocat', 'アボカド', { topping: true, layer: 'avocado' }),
    ],
  },
  {
    id: 'cake', e: '🎂', fr: 'le gâteau', ja: 'ケーキ', mode: 'stack',
    ingredients: [
      I('sponge', { swatch: '#f6d38b' }, 'le biscuit', 'スポンジ', { layer: 'sponge' }),
      I('choco', '🍫', 'le chocolat', 'チョコレート', { layer: 'choco' }),
      I('cream', { swatch: '#fffdf5' }, 'la crème', 'クリーム', { layer: 'cream' }),
      I('strawberry', '🍓', 'la fraise', 'いちご', { topping: true, order: true }),
      I('cherry', '🍒', 'la cerise', 'さくらんぼ', { topping: true, order: true }),
      I('blueberry', '🫐', 'la myrtille', 'ブルーベリー', { topping: true, order: true }),
      I('candle', '🕯️', 'la bougie', 'ろうそく', { topping: true, order: true }),
    ],
  },
  {
    id: 'icecream', e: '🍨', fr: 'la glace', ja: 'アイスクリーム', mode: 'stack', base: 'cone',
    ingredients: [
      I('vanilla', { swatch: '#fff3c4' }, 'la vanille', 'バニラ', { layer: 'scoop-vanilla', order: true, f: true }),
      I('chocolate', { swatch: '#6d4c41' }, 'le chocolat', 'チョコ', { layer: 'scoop-choco', order: true }),
      I('strawb', { swatch: '#f48fb1' }, 'la fraise', 'いちご', { layer: 'scoop-strawberry', order: true }),
      I('mint', { swatch: '#a5d6a7' }, 'la menthe', 'ミント', { layer: 'scoop-mint', order: true }),
      I('cherry2', '🍒', 'la cerise', 'さくらんぼ', { topping: true }),
      I('wafer', '🍪', 'le biscuit', 'クッキー', { topping: true }),
    ],
  },
  {
    id: 'salad', e: '🥗', fr: 'la salade', ja: 'サラダ', mode: 'flat', base: 'saladbowl',
    ingredients: [
      I('lettuce', '🥬', 'la laitue', 'レタス', { layer: 'leaves', f: true }),
      I('tomato', '🍅', 'la tomate', 'トマト', { topping: true, order: true }),
      I('cucumber', '🥒', 'le concombre', 'きゅうり', { topping: true, order: true }),
      I('carrot', '🥕', 'la carotte', 'にんじん', { topping: true, order: true }),
      I('egg', '🥚', 'l’œuf', 'たまご', { topping: true, order: true }),
      I('corn', '🌽', 'le maïs', 'コーン', { topping: true }),
      I('olive', '🫒', 'l’olive', 'オリーブ', { topping: true, f: true }),
    ],
  },
  {
    id: 'pancakes', e: '🥞', fr: 'les crêpes', ja: 'パンケーキ', mode: 'stack',
    ingredients: [
      I('pancake', { swatch: '#e9b25f' }, 'la crêpe', 'パンケーキ', { layer: 'pancake', order: true }),
      I('honey', '🍯', 'le miel', 'はちみつ', { layer: 'syrup' }),
      I('butter', '🧈', 'le beurre', 'バター', { topping: true }),
      I('strawberry', '🍓', 'la fraise', 'いちご', { topping: true, order: true }),
      I('banana', '🍌', 'la banane', 'バナナ', { topping: true, order: true }),
      I('blueberry', '🫐', 'la myrtille', 'ブルーベリー', { topping: true, order: true }),
    ],
  },
  {
    id: 'sandwich', e: '🥪', fr: 'le sandwich', ja: 'サンドイッチ', mode: 'stack',
    ingredients: [
      I('bread', '🍞', 'le pain', 'パン', { layer: 'bread' }),
      I('ham', { swatch: '#f8a5b5' }, 'le jambon', 'ハム', { layer: 'ham', order: true }),
      I('cheese', '🧀', 'le fromage', 'チーズ', { layer: 'cheese', order: true }),
      I('salad', '🥬', 'la salade', 'レタス', { layer: 'salad', order: true }),
      I('tomato', '🍅', 'la tomate', 'トマト', { layer: 'tomato', order: true }),
      I('egg', '🍳', 'l’œuf', 'たまご', { layer: 'egg' }),
    ],
  },
  {
    id: 'soup', e: '🍲', fr: 'la soupe', ja: 'スープ', mode: 'flat', base: 'soupbowl',
    ingredients: [
      I('broth', { swatch: '#f4a340' }, 'le bouillon', 'スープ', { layer: 'broth' }),
      I('carrot', '🥕', 'la carotte', 'にんじん', { topping: true, order: true }),
      I('potato', '🥔', 'la pomme de terre', 'じゃがいも', { topping: true }),
      I('broccoli', '🥦', 'le brocoli', 'ブロッコリー', { topping: true, order: true }),
      I('pea', '🫛', 'le petit pois', 'まめ', { topping: true }),
      I('mushroom', '🍄', 'le champignon', 'きのこ', { topping: true, order: true }),
      I('onion', '🧅', 'l’oignon', 'たまねぎ', { topping: true }),
    ],
  },
  {
    id: 'skewer', e: '🍡', fr: 'la brochette de fruits', ja: 'フルーツ の くし', mode: 'skewer',
    ingredients: [
      I('strawberry', '🍓', 'la fraise', 'いちご', { order: true }),
      I('banana', '🍌', 'la banane', 'バナナ', { order: true }),
      I('grape', '🍇', 'le raisin', 'ぶどう', { order: true }),
      I('kiwi', '🥝', 'le kiwi', 'キウイ', { order: true }),
      I('pineapple', '🍍', 'l’ananas', 'パイナップル', { order: true }),
      I('melon', '🍈', 'le melon', 'メロン'),
      I('cherry', '🍒', 'la cerise', 'さくらんぼ'),
    ],
  },
];

/**
 * Silly things for the odd bowl: one of them sits next to the real
 * ingredients, and a plate with it makes the customer laugh (kitchen/react.js).
 * not: the dishes where it would not be odd.
 */
export const oddities = [
  I('icecream', '🍦', 'la glace', 'アイス', { f: true, not: ['icecream', 'cake', 'pancakes', 'skewer'] }),
  I('fish', '🐟', 'le poisson', 'おさかな', { not: ['sushi', 'soup', 'salad'] }),
  I('candy', '🍬', 'le bonbon', 'キャンディ', { not: ['cake', 'icecream'] }),
  I('lollipop', '🍭', 'la sucette', 'ペロペロキャンディ', { not: ['cake', 'icecream'] }),
  I('chili', '🌶️', 'le piment', 'とうがらし', { not: ['pizza', 'soup'] }),
  I('cookie', '🍪', 'le cookie', 'クッキー', { not: ['icecream', 'cake', 'pancakes'] }),
  I('popcorn', '🍿', 'le pop-corn', 'ポップコーン', { not: [] }),
].map((o) => ({ ...o, odd: true, topping: true }));

/** The hungry customers. */
export const customers = ['🐻', '🐼', '🐰', '🐶', '🐱', '🦊', '🐸', '🐵', '🐯', '🐨'];
