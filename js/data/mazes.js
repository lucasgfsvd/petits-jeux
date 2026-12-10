// Mazes for the maze game (js/mechanics/maze.js), drawn by hand, one row per
// string: '#' a hedge, '.' a path, 'S' where the animal starts, 'G' its food
// or home. Every cell is one big square (88 px or more on the iPad), so a
// small world maze has 2 or 3 turns; a big world one has more, and dead ends.
// The game flips them at random, so each one comes in four ways.

export const smallMazes = [
  [
    'S..####',
    '##.####',
    '#..####',
    '##....G',
  ],
  [
    '#S#####',
    '#.#...G',
    '#.#.###',
    '#...###',
  ],
  [
    'S#####G',
    '.#####.',
    '.##.##.',
    '.......',
  ],
  [
    'S...###',
    '###.###',
    '##....G',
  ],
  [
    '###S###',
    '#.....#',
    '#####.#',
    'G.....#',
  ],
  [
    'S....##',
    '####.##',
    '##...##',
    '####..G',
  ],
];

export const bigMazes = [
  [
    'S.#........',
    '#.#.######.',
    '#...#....#.',
    '###.#.##.#.',
    '#...#..#...',
    '#.####.###G',
  ],
  [
    'S#.........',
    '.#.#####.#.',
    '.#.#...#.#.',
    '.###.#.###.',
    '.....#....G',
  ],
  [
    'S..#.......',
    '##.#######.',
    '.#...#.....',
    '.###.#.###.',
    '.......#..G',
  ],
  [
    'S....#.....',
    '####.###.#.',
    '...#.#...#.',
    '.###.#.###.',
    '.......#..G',
  ],
  [
    'S#.......#.',
    '.###.#.#.#.',
    '...#.#.#.#.',
    '##.###.#.#.',
    '.......#..G',
  ],
];

const P = (id, animal, a, aJa, goal, g, gJa, kind = 'eat') => ({ id, animal, goal, kind, who: { fr: a, ja: aJa }, to: { fr: g, ja: gJa } });

/** Who walks the maze, and what waits at the end. */
export const mazeFriends = [
  P('mouse', '🐭', 'la souris', 'ねずみ', '🧀', 'le fromage', 'チーズ'),
  P('rabbit', '🐰', 'le lapin', 'うさぎ', '🥕', 'la carotte', 'にんじん'),
  P('dog', '🐶', 'le chien', 'いぬ', '🦴', 'l’os', 'ほね'),
  P('cat', '🐱', 'le chat', 'ねこ', '🐟', 'le poisson', 'さかな'),
  P('bee', '🐝', 'l’abeille', 'はち', '🌻', 'la fleur', 'はな'),
  P('bear', '🐻', 'l’ours', 'くま', '🍯', 'le miel', 'はちみつ'),
  P('monkey', '🐵', 'le singe', 'さる', '🍌', 'la banane', 'バナナ'),
  P('chick', '🐤', 'le poussin', 'ひよこ', '🏠', 'la maison', 'おうち', 'home'),
];
