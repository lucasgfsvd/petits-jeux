// Entry point: home ⇄ game, offline cache, iPad touch hardening.
import { renderHome } from './home.js';
import { openGame } from './core/shell.js';
import { lang } from './core/i18n.js';

const root = document.getElementById('app');
document.documentElement.lang = lang();

function home() {
  renderHome(root, (game) => openGame(game, root, home));
}

// No pinch-zoom, no long-press menus, no rubber-band scrolling outside the tile grid.
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('touchmove', (e) => {
  if (!e.target.closest('.tiles')) e.preventDefault();
}, { passive: false });

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch((err) => console.warn('offline cache', err));
}

home();
