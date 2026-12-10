// The trip, kept on the iPad (store key 'trip'): a little plane on a route of
// STOPS stops; every star moves it one stop. Every 10th stop is a landing
// spot (an island, a city, a castle, the rocket base) that gives a bigger
// gift (trip/landing.js); trip/strip.js draws it on the home.
import { get, set } from '../core/store.js';

export const STOPS = 40;

/** The landing spots: stop → its picture (their sentences: data/phrases-trip.js). */
export const SPOTS = { 10: { id: 'island', icon: '🏝️' }, 20: { id: 'city', icon: '🏙️' }, 30: { id: 'castle', icon: '🏰' }, 40: { id: 'base', icon: '🚀' } };

/** { stop: 0…STOPS, kinds: mechanic names of the last games that moved it } */
export const tripState = () => get('trip') || { stop: 0, kinds: [] };

/** The stop after this one (after the last, the trip starts again at 1). */
export const nextStop = (stop) => (stop >= STOPS ? 1 : stop + 1);

/** A star in this game: one stop further. Returns { stop, landed } (landed: a landing spot). */
export function tripStep(game) {
  const t = tripState();
  const stop = nextStop(t.stop);
  set('trip', { stop, kinds: [game.mech, ...t.kinds].slice(0, 5) });
  return { stop, landed: !!SPOTS[stop] };
}
