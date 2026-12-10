// The parent page: opened by holding a world button for 2 s. Lists the games
// by time played and by quick exits (js/core/playlog.js), and has the voice
// and music switches. Written for adults: text is fine here, the children never need it.
import { h } from './core/ui.js';
import { tr } from './core/i18n.js';
import { get, set } from './core/store.js';
import { playLog, clearLog } from './core/playlog.js';
import { useStyle } from './core/style.js';
import { parentText as T } from './data/phrases-parent.js';

useStyle('parent', `
.parent { height: 100%; overflow-y: auto; -webkit-overflow-scrolling: touch; padding: calc(var(--safe-top) + 16px) 20px 40px; background: #fff; font-size: 20px; }
.parent h1 { font-size: 30px; margin: 0 0 8px; display: flex; align-items: center; gap: 16px; }
.parent h2 { font-size: 24px; margin: 26px 0 8px; }
.parent table { border-collapse: collapse; width: 100%; }
.parent td, .parent th { padding: 6px 8px; border-bottom: 1px solid #eee; text-align: right; }
.parent td:first-child, .parent th:first-child { text-align: left; }
.parent .pbtn { font-size: 22px; padding: 10px 18px; border-radius: 16px; background: #f3f0ea; box-shadow: var(--shadow); margin-right: 12px; }
.parent .pback { font-size: 40px; width: 72px; height: 72px; border-radius: 22px; background: #f3f0ea; }
.parent .note { color: #777; font-size: 17px; }
`);

const HOLD_MS = 2000;
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function table(rows, nameOf) {
  const c = T('cols');
  return h('table', {},
    h('tr', {}, ...c.map((x) => h('th', {}, x))),
    ...rows.map((g) => h('tr', { class: 'prow' }, h('td', {}, nameOf(g.id)), h('td', {}, mmss(g.seconds)),
      h('td', {}, g.opens), h('td', {}, g.rounds), h('td', {}, g.quick))));
}

/** Draw the parent page into root; back() returns home. games: every catalog entry. */
export function renderParent(root, games, back) {
  const byId = new Map(games.map((g) => [g.id, g]));
  const nameOf = (id) => (byId.get(id) ? `${byId.get(id).icon} ${tr(byId.get(id).name)} (${id.startsWith('b-') ? 5 : 3})` : id);
  const log = playLog();
  const draw = () => renderParent(root, games, back);
  const voiceOn = get('voice') !== false;
  const musicOn = get('music') !== false; // the background music (core/music.js)
  root.replaceChildren(h('div', { class: 'parent' },
    h('h1', {}, h('button', { class: 'pback', 'aria-label': 'back', onclick: back }, '⬅️'), T('title')),
    h('p', {},
      h('button', { class: 'pbtn pvoice', onclick: () => { set('voice', !voiceOn); draw(); } }, `🔊 ${T('voice')} : ${voiceOn ? T('on') : T('off')}`),
      h('button', { class: 'pbtn pmusic', onclick: () => { set('music', !musicOn); draw(); } }, `🎵 ${T('music')} : ${musicOn ? T('on') : T('off')}`),
      h('button', { class: 'pbtn', onclick: () => { clearLog(); draw(); } }, T('clear'))),
    log.length ? [
      h('h2', {}, T('byTime')), table([...log].sort((a, b) => b.seconds - a.seconds), nameOf),
      h('h2', {}, T('byQuick')), table(log.filter((g) => g.quick).sort((a, b) => b.quick - a.quick), nameOf),
    ] : h('p', {}, T('empty')),
    h('p', { class: 'note' }, T('hint'))));
}

/** Holding a world button (.world) for 2 s calls open(). */
export function watchParentHold(open) {
  let timer = null;
  const clear = () => { clearTimeout(timer); timer = null; };
  document.addEventListener('pointerdown', (e) => {
    clear();
    if (e.target.closest?.('.home .world')) timer = setTimeout(() => { timer = null; open(); }, HOLD_MS);
  }, true);
  for (const ev of ['pointerup', 'pointercancel']) document.addEventListener(ev, clear, true);
}
