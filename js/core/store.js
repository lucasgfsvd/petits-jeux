// Small persistent store (language, stars per game, the parent's voice and
// music switches: 'voice' / 'music', on unless false). Survives offline;
// falls back to memory when storage is blocked.
const KEY = 'petits-jeux-v1';
let state = { lang: 'fr', stars: {} };

try {
  const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
  state = { ...state, ...saved };
} catch { /* private mode: keep defaults */ }

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ }
}

export const get = (k) => state[k];

export function set(k, v) {
  state[k] = v;
  save();
}

export function addStar(gameId) {
  const stars = { ...state.stars, [gameId]: (state.stars[gameId] || 0) + 1 };
  set('stars', stars);
  return stars[gameId];
}

export const starsOf = (gameId) => state.stars[gameId] || 0;
