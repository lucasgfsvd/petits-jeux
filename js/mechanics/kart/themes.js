// The four kart tracks: each a theme (colours, things beside the road) and its
// own loop shape (control points on a 10 × 7 grid, smoothed into a spline).
// Original look: plain coloured roads, emoji scenery, nothing from other games.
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
];

/** The karts: a colour (spoken, from basics.js) and an animal driver. */
export const KART_COLORS = [['red', 'dog'], ['blue', 'cat'], ['yellow', 'lion'], ['green', 'frog'], ['pink', 'pig'], ['purple', 'panda']];
