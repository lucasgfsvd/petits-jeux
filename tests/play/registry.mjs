// Which solver plays which mechanic: tests/play/solvers/<mech>.mjs when it
// exists, else the generic hint solver (solvers/hint.mjs). To support a new
// mechanic, add solvers/<mech>.mjs exporting step(hand) (one move toward
// solving the round; the runner repeats it until the progress dots advance),
// optionally wrong(hand) (a wrong move that must NOT advance the round), and
// for toys toy(hand) (returns true when touching it visibly reacted).
import { existsSync } from 'node:fs';

/** Mechanics without a solver yet: listed as such, never failed. */
export const NO_SOLVER = new Set(['dance', 'simon']);

const cache = new Map();

export async function solverFor(mech) {
  if (NO_SOLVER.has(mech)) return null;
  if (!cache.has(mech)) {
    const own = new URL(`./solvers/${mech}.mjs`, import.meta.url);
    cache.set(mech, await import(existsSync(own) ? own : new URL('./solvers/hint.mjs', import.meta.url)));
  }
  return cache.get(mech);
}
