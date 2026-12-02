// Fruits and food.
const F = (id, e, fr, ja) => ({ id, e, fr, ja });

export const fruits = [
  F('apple', '🍎', 'la pomme', 'りんご'),
  F('banana', '🍌', 'la banane', 'バナナ'),
  F('grapes', '🍇', 'le raisin', 'ぶどう'),
  F('strawberry', '🍓', 'la fraise', 'いちご'),
  F('orange', '🍊', 'l’orange', 'オレンジ'),
  F('pear', '🍐', 'la poire', 'なし'),
  F('watermelon', '🍉', 'la pastèque', 'すいか'),
  F('cherry', '🍒', 'la cerise', 'さくらんぼ'),
  F('lemon', '🍋', 'le citron', 'レモン'),
  F('pineapple', '🍍', 'l’ananas', 'パイナップル'),
  F('peach', '🍑', 'la pêche', 'もも'),
  F('kiwi', '🥝', 'le kiwi', 'キウイ'),
  F('melon', '🍈', 'le melon', 'メロン'),
  F('coconut', '🥥', 'la noix de coco', 'ココナッツ'),
  F('blueberry', '🫐', 'la myrtille', 'ブルーベリー'),
];

export const food = [
  F('bread', '🍞', 'le pain', 'パン'),
  F('cheese', '🧀', 'le fromage', 'チーズ'),
  F('egg', '🥚', 'l’œuf', 'たまご'),
  F('milk', '🥛', 'le lait', 'ぎゅうにゅう'),
  F('cake', '🍰', 'le gâteau', 'ケーキ'),
  F('icecream', '🍦', 'la glace', 'アイス'),
  F('pizza', '🍕', 'la pizza', 'ピザ'),
  F('rice', '🍚', 'le riz', 'ごはん'),
  F('carrot', '🥕', 'la carotte', 'にんじん'),
  F('tomato', '🍅', 'la tomate', 'トマト'),
  F('corn', '🌽', 'le maïs', 'とうもろこし'),
  F('broccoli', '🥦', 'le brocoli', 'ブロッコリー'),
  F('croissant', '🥐', 'le croissant', 'クロワッサン'),
  F('fries', '🍟', 'les frites', 'ポテト'),
  F('cookie', '🍪', 'le biscuit', 'クッキー'),
  F('sushi', '🍣', 'le sushi', 'おすし'),
  F('onigiri', '🍙', 'l’onigiri', 'おにぎり'),
  F('candy', '🍬', 'le bonbon', 'あめ'),
  F('chocolate', '🍫', 'le chocolat', 'チョコレート'),
];

export const allFood = [...fruits, ...food];
