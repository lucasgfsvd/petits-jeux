// 🏀 Basketball, five ways to play that take turns by themselves, straight
// onto the court (no menu to get through): one hoop, three hoops worth
// 1-2-3 points, a hungry hippo to feed with fruit, a hoop carried by a flying
// bird, and night basketball that lights the stars. Every third round earns
// a prize (a new ball or shirt). The throw itself is in basketball/throw.js.
import { word } from '../core/i18n.js';
import { basketballModes } from '../data/phrases-sports.js';
import { loadTeam } from './sports/team.js';
import { givePrize } from './sports/locker.js';
import { classic } from './basketball/classic.js';
import { multi } from './basketball/multi.js';
import { hippo } from './basketball/hippo.js';
import { moving } from './basketball/moving.js';
import { night } from './basketball/night.js';

const PLAY = { classic, multi, hippo, moving, night };

export async function round(ctx) {
  ctx.team ??= loadTeam('basketball');
  ctx.played ??= 0;
  const mode = basketballModes[ctx.played % basketballModes.length];
  if (ctx.played) await ctx.say(word(mode.name)); // the first round: the game's name was just said
  if (!ctx.alive) return;
  // the showing hand: the ball pushed up to the hoop (or the hippo's mouth)
  ctx.how = () => {
    const ball = ctx.stage.querySelector('.bb-ball');
    const to = ctx.stage.querySelector('.hp-mouth') || ctx.stage.querySelector('.bb-hoop');
    return ball && to && { move: 'drag', from: ball, to };
  };
  await PLAY[mode.id](ctx, ctx.team);
  ctx.played += 1;
  if (ctx.alive && ctx.played % 3 === 0) await givePrize(ctx, 'basketball', ctx.team);
}
