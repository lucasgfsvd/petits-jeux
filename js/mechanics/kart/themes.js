// The eight kart tracks: each a theme (colours, things beside the road) and its
// own loop shape (control points on a 10 × 7 grid, smoothed into a spline;
// roads that pass each other stay at least 1.3 apart so their kerbs never
// touch). Original look: plain coloured roads, emoji scenery, nothing from
// other games. Played in this order (core/modes.js nextOf).
export const THEMES = [
  {
    id: 'beach', icon: '🏖️', name: { fr: 'la plage', ja: 'うみ' },
    ground: '#ffe0a3', dots: '#f5cf86', road: '#9e9e9e', kerbA: '#29b6f6', kerbB: '#ffffff', line: '#ffffff',
    scenery: ['🌴', '🌴', '🐚', '🦀', '⛱️', '🏄', '🐬', '🌊'],
    points: [[2, 1], [5, 0.8], [8, 1], [9.4, 2.6], [8.6, 4.4], [9.2, 6], [6.4, 6.2], [5, 4.6], [3.4, 6.2], [1, 5.6], [0.7, 3.2]],
  },
  {
    id: 'snow', icon: '⛄', name: { fr: 'la neige', ja: 'ゆき' },
    ground: '#f4f9ff', dots: '#dbe9f7', road: '#78909c', kerbA: '#e53935', kerbB: '#ffffff', line: '#e3f2fd',
    scenery: ['🌲', '🌲', '⛄', '🐧', '🏔️', '❄️', '🦌', '🛷'],
    points: [[1, 1], [5, 0.8], [9, 1.2], [9.3, 4], [7.2, 6.2], [5.6, 4], [4.4, 4], [2.8, 6.2], [0.8, 4.6]],
  },
  {
    id: 'city', icon: '🏙️', name: { fr: 'la ville', ja: 'まち' },
    ground: '#a5d6a7', dots: '#94c996', road: '#546e7a', kerbA: '#fdd835', kerbB: '#37474f', line: '#ffffff',
    scenery: ['🏢', '🏠', '🌳', '🏫', '🏥', '🌳', '🚦', '🏪'],
    points: [[1, 1], [5, 1.1], [9, 1], [9.2, 2.8], [7.4, 3.7], [9.2, 4.8], [9, 6.3], [5, 6.2], [1, 6.4], [1.6, 3.6]],
  },
  {
    id: 'space', icon: '🚀', name: { fr: 'l’espace', ja: 'うちゅう' },
    ground: '#1a2350', dots: '#ffffff', road: '#7e57c2', kerbA: '#ff80ab', kerbB: '#80deea', line: '#fff59d',
    scenery: ['🪐', '🌙', '✨', '🛸', '🌍', '☄️', '🛰️', '👩‍🚀'],
    points: [[1.5, 1], [4, 2], [6.5, 0.8], [9.2, 2.2], [7.8, 3.9], [9, 6.2], [5, 5.4], [1, 6.4], [2.2, 3.8]],
  },
  {
    id: 'jungle', icon: '🦜', name: { fr: 'la jungle', ja: 'ジャングル' },
    ground: '#43a047', dots: '#2e7d32', road: '#a1795a', kerbA: '#ffb300', kerbB: '#4e342e', line: '#ffe0b2',
    scenery: ['🌳', '🌿', '🐒', '🦜', '🌺', '🐘', '🍌', '🦥'],
    // a long wiggly snake: waves along the top and along the bottom
    points: [[1, 1.4], [2.5, 0.8], [4, 1.8], [5.5, 0.8], [7, 1.8], [8.6, 0.9], [9.3, 2.8], [9.2, 4.6],
      [8.4, 6.3], [6.8, 5.3], [5.2, 6.3], [3.6, 5.3], [2, 6.3], [0.8, 5], [0.9, 3]],
  },
  {
    id: 'volcano', icon: '🌋', name: { fr: 'le volcan', ja: 'かざん' },
    ground: '#5d4037', dots: '#ff7043', road: '#37474f', kerbA: '#ff5722', kerbB: '#ffeb3b', line: '#ffab40',
    scenery: ['🌋', '🔥', '🪨', '🦖', '🦕', '🪨', '💎', '🌋'],
    // up one slope, round the crater at the top, down the other, back along the foot
    points: [[1.2, 6.2], [0.8, 4.6], [2.8, 2.8], [4.1, 0.9], [5, 2], [5.9, 0.9], [7.2, 2.8], [9.2, 4.6], [8.8, 6.2], [5, 6.4]],
  },
  {
    id: 'candy', icon: '🍭', name: { fr: 'le pays des bonbons', ja: 'おかし の くに' },
    ground: '#fce4ec', dots: '#f8bbd0', road: '#8d5b4c', kerbA: '#ff4081', kerbB: '#ffffff', line: '#fff59d',
    scenery: ['🍭', '🍬', '🧁', '🍩', '🍫', '🍦', '🎂', '🍪'],
    // a lollipop: a round loop and its long stick
    points: [[5.6, 2.6], [8, 2.6], [9.3, 3.5], [8, 4.4], [5.8, 4.4], [4.8, 5.9], [2.8, 6.4], [1, 5.2],
      [0.8, 3], [1.8, 1.2], [3.6, 0.8], [5, 1.4]],
  },
  {
    id: 'sea', icon: '🐠', name: { fr: 'le fond de la mer', ja: 'うみ の そこ' },
    ground: '#1565c0', dots: '#64b5f6', road: '#e8cf96', kerbA: '#ff7043', kerbB: '#ffffff', line: '#ffffff',
    scenery: ['🐠', '🐙', '🪸', '🐢', '🐡', '🦑', '🐚', '🫧'],
    // two round bubbles side by side, pinched in the middle
    points: [[1, 3.6], [1.6, 1.2], [3.6, 0.9], [5, 2.4], [6.4, 0.9], [8.4, 1.2], [9.2, 3.6], [8.4, 6],
      [6.4, 6.3], [5, 4.8], [3.6, 6.3], [1.6, 6]],
  },
];

/** The karts: a colour (spoken, from basics.js) and an animal driver. */
export const KART_COLORS = [['red', 'dog'], ['blue', 'cat'], ['yellow', 'lion'], ['green', 'frog'], ['pink', 'pig'], ['purple', 'panda']];
