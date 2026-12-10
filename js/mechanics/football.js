// ⚽ Football, five ways to play: penalties against an animal keeper, being
// the keeper yourself, shooting at coloured targets, a slalom between cones,
// and two players on one iPad. The next way starts at once (corner button
// to change it, core/modes.js; the saved player is used, no setup screen);
// every third round earns a new ball or shirt.
import { playWay } from '../core/modes.js';
import { footballModes } from '../data/phrases-sports.js';
import { givePrize } from './sports/locker.js';
import { loadTeam } from './sports/team.js';
import { penalty } from './football/penalty.js';
import { keeper } from './football/keeper.js';
import { targets } from './football/targets.js';
import { dribble } from './football/dribble.js';
import { duel } from './football/duel.js';

const PLAY = { penalty, keeper, targets, dribble, duel };
const TILE_COLOURS = ['#c8e6c9', '#bbdefb', '#ffe0b2', '#f8bbd0', '#e1bee7'];

export async function round(ctx) {
  ctx.team ??= loadTeam('football');
  const mode = playWay(ctx, footballModes, { colors: TILE_COLOURS });
  // the showing hand: the ball flicked at what glows (or the goal); the keeper taps a side
  ctx.how = mode.id === 'keeper' ? null : () => {
    const ball = ctx.stage.querySelector('.fb-ball');
    const to = ctx.hintTarget?.isConnected ? ctx.hintTarget : ctx.stage.querySelector('.fb-goal');
    return ball && to && { move: 'drag', from: ball, to };
  };
  await PLAY[mode.id](ctx, ctx.team);
  ctx.played = (ctx.played || 0) + 1;
  if (ctx.alive && ctx.played % 3 === 0) await givePrize(ctx, 'football', ctx.team);
}
