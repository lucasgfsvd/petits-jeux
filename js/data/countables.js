// Things to put in the counting basket: emoji, French (one / many) and Japanese.
const C = (e, one, many, ja) => ({ e, fr: { one, many }, ja });

export const countables = [
  C('🍎', 'une pomme', 'pommes', 'りんご'),
  C('🍌', 'une banane', 'bananes', 'バナナ'),
  C('🍓', 'une fraise', 'fraises', 'いちご'),
  C('🍊', 'une orange', 'oranges', 'オレンジ'),
  C('🥕', 'une carotte', 'carottes', 'にんじん'),
  C('🐟', 'un poisson', 'poissons', 'さかな'),
  C('🐤', 'un poussin', 'poussins', 'ひよこ'),
  C('⭐', 'une étoile', 'étoiles', 'ほし'),
  C('🌸', 'une fleur', 'fleurs', 'はな'),
  C('🎈', 'un ballon', 'ballons', 'ふうせん'),
  C('🍪', 'un biscuit', 'biscuits', 'クッキー'),
  C('🧸', 'un nounours', 'nounours', 'くま の ぬいぐるみ'),
  C('🚗', 'une voiture', 'voitures', 'くるま'),
  C('🐞', 'une coccinelle', 'coccinelles', 'てんとうむし'),
  C('🥚', 'un œuf', 'œufs', 'たまご'),
  C('🍇', 'une grappe de raisin', 'grappes de raisin', 'ぶどう'),
];
