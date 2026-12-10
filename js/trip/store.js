// The trip, kept on the iPad (store key 'trip'): a little plane on a route of
// STOPS stops; every star moves it one stop. Some stops are landing spots
// that give a bigger gift (trip/strip.js draws it on the home).
import { get, set } from '../core/store.js';

export const STOPS = 40;

/** { stop: 0…STOPS, kinds: mechanic names of the last games that moved it } */
export const tripState = () => get('trip') || { stop: 0, kinds: [] };

/** A star in this game: one stop further (the trip starts again after the last). */
export function tripStep(game) {
  const t = tripState();
  const stop = (t.stop + 1) % (STOPS + 1);
  set('trip', { stop, kinds: [game.mech, ...t.kinds].slice(0, 5) });
  return stop;
}
