// Home screen: language switch, the two worlds (3 and 5 years), the game tiles.
import { h } from './core/ui.js';
import { LANGS, lang, setLang, tr } from './core/i18n.js';
import { get, set, starsOf } from './core/store.js';
import { speak } from './core/speech.js';
import { sfx, unlockAudio } from './core/sfx.js';
import { smallGames } from './games/catalog-small.js';
import { bigGames } from './games/catalog-big.js';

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
      onpointerdown: tap(() => { set('world', key); renderHome(root, openGame); }),
    }, h('span', { class: 'wicon' }, w.icon), h('span', { class: 'wage' }, w.age))));

  const grid = h('div', { class: `tiles ${world}` }, ...WORLDS[world].games.map((g) => {
    const n = starsOf(g.id);
    return h('button', { class: 'tile', 'data-id': g.id, onclick: tap(() => openGame(g)) },
      h('span', { class: 'ticon' }, g.icon),
      h('span', { class: 'tname' }, tr(g.name)),
      n ? h('span', { class: 'tstars' }, `⭐${n > 1 ? n : ''}`) : null);
  }));

  root.replaceChildren(h('div', { class: 'home' },
    h('header', { class: 'top' }, worldBar, langBar), grid));
}
