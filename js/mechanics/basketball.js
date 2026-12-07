// 🏀 Basketball, five ways to play: one hoop, three hoops worth 1-2-3 points,
// a hungry hippo to feed with fruit, a hoop carried by a flying bird, and
// night basketball that lights the stars. First the locker room (animal, ball,
// shirt), then a big picture for each round; every second round earns a prize.
import { pickMode } from '../core/modes.js';
import { sportsPhrase, basketballModes } from '../data/phrases-sports.js';
import { pickTeam, givePrize } from './sports/locker.js';
import { classic } from './basketball/classic.js';
import { multi } from './basketball/multi.js';
import { hippo } from './basketball/hippo.js';
import { moving } from './basketball/moving.js';
import { night } from './basketball/night.js';

const PLAY = { classic, multi, hippo, moving, night };
const TILE_COLOURS = ['#ffe0b2', '#c5cae9', '#d1c4e9', '#b3e5fc', '#37474f'];

export async function round(ctx) {
  if (!ctx.team) {
    ctx.team = await pickTeam(ctx, 'basketball');
    ctx.stage.replaceChildren();
  }
  if (!ctx.alive) return;
  const mode = await pickMode(ctx, basketballModes, () => sportsPhrase('pickGame'), TILE_COLOURS);
  if (!ctx.alive) return;
  await PLAY[mode.id](ctx, ctx.team);
  ctx.played = (ctx.played || 0) + 1;
  if (ctx.alive && ctx.played % 2 === 1) await givePrize(ctx, 'basketball', ctx.team);
}
