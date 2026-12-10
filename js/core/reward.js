// What a star gives (every 5 rounds, core/shell.js): a celebration (never the
// same twice in a row, core/celebrations.js), a sticker out of a gift box
// into the album (js/album/), and one stop further on the trip (js/trip/) —
// on a landing spot, a landing and a second sticker (trip/landing.js).
// All of it is kept on the iPad (core/store.js), so it survives a restart.
import { addStar } from './store.js';
import { phrase } from '../data/phrases.js';
import { celebrate } from './celebrations.js';
import { openGift } from '../album/gift.js';
import { tripStep } from '../trip/store.js';
import { landing } from '../trip/landing.js';

/** A star was won in ctx.game: celebrate, give a sticker, move the trip on. */
export async function starWon(ctx, screen, game) {
  addStar(game.id);
  const trip = tripStep(game);
  ctx.say(phrase('bigWin'));
  await celebrate(screen);
  if (ctx.alive) await openGift(ctx, screen);
  if (ctx.alive && trip.landed) await landing(ctx, screen, trip.stop);
}
