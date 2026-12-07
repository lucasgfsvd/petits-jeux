// The kitchen: dishes and their ingredients.
// mode: 'stack' (layers pile up: burger, cake, ice cream), 'flat' (toppings land
// where dropped on a round base: pizza), 'pieces' (each base makes a new piece,
// toppings go on the pieces: sushi).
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
];

/** The hungry customers. */
export const customers = ['🐻', '🐼', '🐰', '🐶', '🐱', '🦊', '🐸', '🐵', '🐯', '🐨'];
