// ⚽ Football, five ways to play: penalties against an animal keeper, being
// the keeper yourself, shooting at coloured targets, a slalom between cones,
// and two players on one iPad. First the locker room (animal, ball, shirt),
// then a big picture for each round; every second round earns a new ball or shirt.
import { pickMode } from '../core/modes.js';
import { sportsPhrase, footballModes } from '../data/phrases-sports.js';
import { pickTeam, givePrize } from './sports/locker.js';
import { penalty } from './football/penalty.js';
import { keeper } from './football/keeper.js';
import { targets } from './football/targets.js';
import { dribble } from './football/dribble.js';
import { duel } from './football/duel.js';

const PLAY = { penalty, keeper, targets, dribble, duel };
const TILE_COLOURS = ['#c8e6c9', '#bbdefb', '#ffe0b2', '#f8bbd0', '#e1bee7'];

export async function round(ctx) {
  if (!ctx.team) {
    ctx.team = await pickTeam(ctx, 'football');
    ctx.stage.replaceChildren();
  }
  if (!ctx.alive) return;
  const mode = await pickMode(ctx, footballModes, () => sportsPhrase('pickGame'), TILE_COLOURS);
  if (!ctx.alive) return;
  await PLAY[mode.id](ctx, ctx.team);
  ctx.played = (ctx.played || 0) + 1;
  if (ctx.alive && ctx.played % 2 === 1) await givePrize(ctx, 'football', ctx.team);
}
