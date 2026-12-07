// The child's team for football and basketball: an animal player, a ball and
// a shirt colour. Balls and shirts are earned (one prize per finished round,
// remembered on the iPad); the choice is remembered too.
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { get, set } from '../../core/store.js';
import { allAnimals } from '../../data/words-living.js';
import { colors } from '../../data/basics.js';
import { sports as sportStickers } from '../../data/stickers/play.js';

useStyle('sports-team', `
.sp-player { position: relative; display: inline-flex; flex-direction: column; align-items: center; line-height: 1; }
.sp-player .face { font-size: 1em; position: relative; z-index: 1; }
.sp-player .shirt { width: 1.05em; height: .62em; margin-top: -.14em; border: .04em solid rgba(0,0,0,.35);
  clip-path: polygon(0 18%, 26% 0, 74% 0, 100% 18%, 88% 46%, 78% 40%, 78% 100%, 22% 100%, 22% 40%, 12% 46%); }
`);

export const PLAYERS = ['fox', 'rabbit', 'cat', 'dog', 'panda', 'lion', 'frog', 'pig', 'tiger', 'monkey']
  .map((id) => allAnimals.find((a) => a.id === id)).filter(Boolean);

const ballWord = (e) => sportStickers.find((s) => s.e === e);
const colour = (id) => colors.find((c) => c.id === id);

const HOME_BALL = { football: '⚽', basketball: '🏀' };
const OTHER_BALL = { football: '🏀', basketball: '⚽' };
// What each finished round earns, in order.
const LADDER = (sport) => [['ball', '🏐'], ['kit', 'blue'], ['ball', '🏈'], ['kit', 'yellow'], ['ball', '🎾'],
  ['kit', 'green'], ['ball', '⚾'], ['kit', 'pink'], ['kit', 'purple'], ['ball', OTHER_BALL[sport]]];

const won = (sport) => (get('sportsPrizes') || {})[sport] || 0;

/** The balls and shirts this sport has so far. */
export function owned(sport) {
  const got = LADDER(sport).slice(0, won(sport));
  return {
    balls: [HOME_BALL[sport], ...got.filter(([k]) => k === 'ball').map(([, v]) => v)].map(ballWord),
    kits: ['red', ...got.filter(([k]) => k === 'kit').map(([, v]) => v)].map(colour),
  };
}

/** Unlock the next prize; returns { kind, item } or null when all are won. */
export function earnPrize(sport) {
  const k = won(sport);
  const next = LADDER(sport)[k];
  if (!next) return null;
  set('sportsPrizes', { ...(get('sportsPrizes') || {}), [sport]: k + 1 });
  return next[0] === 'ball' ? { kind: 'ball', item: ballWord(next[1]) } : { kind: 'kit', item: colour(next[1]) };
}

/** The remembered team (falls back to the first of everything). */
export function loadTeam(sport) {
  const s = (get('sportsTeam') || {})[sport] || {};
  const own = owned(sport);
  return {
    animal: PLAYERS.find((a) => a.id === s.animal) || PLAYERS[0],
    ball: own.balls.find((b) => b.e === s.ball) || own.balls[0],
    kit: own.kits.find((c) => c.id === s.kit) || own.kits[0],
  };
}

export function saveTeam(sport, t) {
  set('sportsTeam', { ...(get('sportsTeam') || {}), [sport]: { animal: t.animal.id, ball: t.ball.e, kit: t.kit.id } });
}

/** An animal player wearing a shirt. size: CSS font size. */
export function playerEl(animal, kit, size = 'clamp(54px, 10vmin, 96px)') {
  return h('div', { class: 'sp-player', style: { fontSize: size } },
    h('span', { class: 'face' }, animal.e),
    h('span', { class: 'shirt', style: { background: kit.hex } }));
}
