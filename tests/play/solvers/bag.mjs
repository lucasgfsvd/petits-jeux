// A bag (js/mechanics/bag.js) is other games, one per round: play each round
// with the solver of the game on screen now (read from the page, as a child
// sees which game it is).
import { solverFor } from '../registry.mjs';

export const timeout = 60000;

const nowPlaying = (hand) => hand.page.evaluate(() => window.__pj.ctx?.game.mech);

export async function step(hand) {
  const mech = await nowPlaying(hand);
  if (!mech || mech === 'bag') { await hand.sleep(200); return; } // between two rounds
  await (await solverFor(mech)).step(hand);
}

export async function wrong(hand) {
  const mech = await nowPlaying(hand);
  const s = mech && mech !== 'bag' ? await solverFor(mech) : null;
  return s?.wrong ? s.wrong(hand) : false;
}
