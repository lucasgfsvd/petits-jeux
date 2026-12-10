// Entry point: home ⇄ game, offline cache, iPad touch hardening.
import { renderHome, WORLDS } from './home.js';
import { reachableIds } from './home-grid.js';
import { openGame } from './core/shell.js';
import { lang } from './core/i18n.js';
import { startUpdates, onHomeShown } from './core/updates.js';
import { renderParent, watchParentHold } from './parent.js';

const root = document.getElementById('app');
document.documentElement.lang = lang();

function home() {
  onHomeShown();
  renderHome(root, (game) => openGame(game, root, home));
}

// No pinch-zoom, no long-press menus, no rubber-band scrolling outside the tile grid.
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('touchmove', (e) => {
  if (!e.target.closest('.tiles, .shelves, .studio-grid, .studio-tabs, .studio-bottom')) e.preventDefault();
}, { passive: false });

// Parents: hold 🐥 or 🦁 for 2 s to see what was played (js/parent.js).
watchParentHold(() => renderParent(root, [...WORLDS.small.games, ...WORLDS.big.games], home));

startUpdates(() => !!root.querySelector('.home'));

// Test hook: open any game directly, list the games each world shows.
window.__pj = {
  ids: (world) => reachableIds(world, WORLDS[world].games),
  open: (id) => {
    const g = [...WORLDS.small.games, ...WORLDS.big.games].find((x) => x.id === id);
    if (g) { window.__pj.game = g; openGame(g, root, home); } // tests read the opened game (a bag's ctx.game changes per round)
    return !!g;
  },
};

home();
