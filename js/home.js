// Home screen: language switch, the two worlds (3 and 5 years), and the
// shelves of tiles (home-grid.js).
import { h } from './core/ui.js';
import { LANGS, lang, setLang } from './core/i18n.js';
import { get, set } from './core/store.js';
import { speak } from './core/speech.js';
import { sfx, unlockAudio } from './core/sfx.js';
import { smallGames } from './games/catalog-small.js';
import { bigGames } from './games/catalog-big.js';
import { homeContent } from './home-grid.js';
import { albumButton } from './album/button.js';
import { renderAlbum } from './album/view.js';
import { tripStrip } from './trip/strip.js';
import { nextGame } from './trip/next.js';
import { homeFox } from './fox/home-fox.js';

let folder = null; // the folder open on the home screen (kept while a game plays)

export const WORLDS = {
  small: { icon: '🐥', age: '3', games: smallGames },
  big: { icon: '🦁', age: '5', games: bigGames },
};

const tap = (fn) => (e) => {
  e.preventDefault();
  unlockAudio();
  sfx.tap();
  fn();
};

export function renderHome(root, openGame) {
  const world = WORLDS[get('world')] ? get('world') : 'small';

  const langBar = h('div', { class: 'langs' }, ...Object.entries(LANGS).map(([code, L]) =>
    h('button', {
      class: `lang${code === lang() ? ' on' : ''}`,
      'aria-label': L.name,
      onpointerdown: tap(() => {
        setLang(code);
        document.documentElement.lang = code;
        speak(L.name);
        renderHome(root, openGame);
      }),
    }, L.flag)));

  const worldBar = h('div', { class: 'worlds' }, ...Object.entries(WORLDS).map(([key, w]) =>
    h('button', {
      class: `world${key === world ? ' on' : ''}`,
      onpointerdown: tap(() => { set('world', key); folder = null; renderHome(root, openGame); }),
    }, h('span', { class: 'wicon' }, w.icon), h('span', { class: 'wage' }, w.age))));

  const next = nextGame(world, WORLDS[world].games); // what the trip suggests: its card bounces
  const grid = homeContent({
    world,
    next: next?.id,
    games: WORLDS[world].games,
    folder,
    tap,
    go: {
      game: (g) => openGame(g),
      folder: (id) => { folder = id; renderHome(root, openGame); },
    },
  });

  root.replaceChildren(h('div', { class: 'home' },
    h('header', { class: 'top' }, worldBar, albumButton(() => renderAlbum(root, () => renderHome(root, openGame))), langBar),
    h('div', { class: 'trip-row' }, homeFox(tap), tripStrip({ next, tap, go: (g) => openGame(g) })), grid));
}
