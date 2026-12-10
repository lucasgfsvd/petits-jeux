// The home's picture cards: a big picture that moves a little where that is
// cheap (the fox hops, the kart drives, the balloon floats…), the name small
// underneath for parents, the stars won. Folders look like a stack of cards.
import { h } from './core/ui.js';
import { tr } from './core/i18n.js';
import { starsOf } from './core/store.js';
import { useStyle } from './core/style.js';

useStyle('home-cards', `
.tile { width: var(--card-w); height: calc(var(--card-w) * 1.08); flex: none; aspect-ratio: auto; scroll-snap-align: start; }
.tile .ticon { font-size: calc(var(--card-w) * .5); line-height: 1.1; }
.tile .tname { font-size: 16px; font-weight: 700; opacity: .75; }
.tile.folder { background: #fff8e1 !important; box-shadow: 6px 6px 0 #ffcc80, 12px 12px 0 #ffe0b2; }
.pv-hop .ticon { animation: pv-hop 1.4s ease-in-out infinite; }
.pv-drive .ticon { animation: pv-drive 2.2s ease-in-out infinite; }
.pv-float .ticon { animation: pv-float 2.6s ease-in-out infinite; }
.pv-bob .ticon { animation: pv-bob 1.8s ease-in-out infinite; }
.pv-spin .ticon { animation: pv-spin 3s linear infinite; }
.pv-sway .ticon { animation: pv-sway 1.6s ease-in-out infinite; }
.pv-up .ticon { animation: pv-up 2.4s ease-in-out infinite; }
@keyframes pv-hop { 0%, 60%, 100% { translate: 0 0; } 30% { translate: 0 -22%; } }
@keyframes pv-drive { 0%, 100% { translate: -14% 0; } 50% { translate: 14% 0; } }
@keyframes pv-float { 0%, 100% { translate: 0 6%; } 50% { translate: 0 -8%; } }
@keyframes pv-bob { 0%, 100% { rotate: -6deg; } 50% { rotate: 6deg; translate: 0 6%; } }
@keyframes pv-spin { to { rotate: 360deg; } }
@keyframes pv-sway { 0%, 100% { rotate: -8deg; } 50% { rotate: 8deg; } }
@keyframes pv-up { 0%, 100% { translate: 0 8%; } 50% { translate: 0 -12%; } }
.tile.next-up { box-shadow: 0 0 0 6px #ffb300, var(--shadow); }
.tile.folder.next-up { box-shadow: 0 0 0 6px #ffb300, 6px 6px 0 #ffcc80, 12px 12px 0 #ffe0b2; }
.tile.next-up .ticon { animation: next-up 1.1s ease-in-out infinite !important; }
@keyframes next-up { 0%, 100% { translate: 0 0; scale: 1; } 30% { translate: 0 -18%; scale: 1.06 .96; } 55% { translate: 0 0; scale: 1.08 .9; } 70% { scale: .97 1.04; } }
@media (prefers-reduced-motion: reduce) { .tile .ticon { animation: none !important; } }
`);

// game id (without s-/b-) → its little moving preview
const PREVIEW = {
  jump: 'hop', kart: 'drive', cars: 'drive', balloons: 'float', 'balloon-numbers': 'float', 'balloon-letters': 'float',
  fishing: 'bob', football: 'spin', basketball: 'hop', rocket: 'up', dino: 'sway', dance: 'sway', memory: 'bob', money: 'bob',
};

/** A game card (opens on click, so scrolling a row never opens one); next: the trip suggests it (it bounces). */
export function gameCard(g, onOpen, next = false) {
  const n = starsOf(g.id);
  const pv = PREVIEW[g.id.slice(2)];
  return h('button', { class: `tile${pv ? ` pv-${pv}` : ''}${next ? ' next-up' : ''}`, 'data-id': g.id, onclick: onOpen },
    h('span', { class: 'ticon' }, g.icon),
    h('span', { class: 'tname' }, tr(g.name)),
    n ? h('span', { class: 'tstars' }, `⭐${n > 1 ? n : ''}`) : null);
}

/** A folder card (a stack): onOpen shows its games; next: it holds the game the trip suggests. */
export const folderCard = (entry, onOpen, next = false) => h('button', { class: `tile folder${next ? ' next-up' : ''}`, 'data-folder': entry.id, onclick: onOpen },
  h('span', { class: 'ticon' }, entry.icon), h('span', { class: 'tname' }, tr(entry.name)));
