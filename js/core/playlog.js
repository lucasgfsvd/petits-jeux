// What the children really played, kept on this iPad only (never sent
// anywhere): per game, how often it was opened, seconds played, rounds won
// and quick exits (left within 30 s). The parent page (js/parent.js) reads it.
import { get, set } from './store.js';

const QUICK_S = 30;
let open = null; // { id, t } — the game playing now

const log = () => get('playlog') || {};

function update(id, fn) {
  const all = log();
  const g = all[id] || { opens: 0, seconds: 0, rounds: 0, quick: 0, last: 0 };
  fn(g);
  set('playlog', { ...all, [id]: g });
}

/** A game was opened. */
export function logOpen(id) {
  logClose();
  open = { id, t: Date.now() };
  update(id, (g) => { g.opens += 1; g.last = Date.now(); });
}

/** A round was won in the game playing now. */
export function logRound(id) {
  update(id, (g) => { g.rounds += 1; });
}

/** The game playing now was left (home button, or the app hidden). */
export function logClose() {
  if (!open) return;
  const { id, t } = open;
  open = null;
  const s = Math.round((Date.now() - t) / 1000);
  update(id, (g) => {
    g.seconds += s;
    if (s < QUICK_S) g.quick += 1;
  });
}

/** [{ id, opens, seconds, rounds, quick, last }] */
export const playLog = () => Object.entries(log()).map(([id, g]) => ({ id, ...g }));

/** The last n games opened, most recent first (ids). */
export const recentIds = (n) => playLog().sort((a, b) => b.last - a.last).slice(0, n).map((g) => g.id);

export function clearLog() {
  open = null;
  set('playlog', {});
}

// The iPad may close the app without the home button: count the time anyway,
// and start counting again when it comes back.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && open) {
    const id = open.id;
    logClose();
    open = { id, t: 0, paused: true };
  } else if (document.visibilityState === 'visible' && open?.paused) {
    open = { id: open.id, t: Date.now() };
  }
});
