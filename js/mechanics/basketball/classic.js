// 🏀 One hoop: five baskets, counted aloud. The hoop sways at higher levels.
// opts: tol [per level: aim tolerance], move [per level: hoop sway]
import { sportsPhrase, sportsWords } from '../../data/phrases-sports.js';
import { buildCourt } from './court.js';
import { playThrows } from './throw.js';
import { swayLoop } from './sway.js';

export function classic(ctx, team) {
  const c = buildCourt({ ball: team.ball.e, team });
  ctx.stage.append(c.court);
  ctx.ask(() => sportsPhrase('throwIt'));
  const play = playThrows(ctx, c, { tol: ctx.lv(ctx.opts.tol || [0.12]), ballWord: team.ball || sportsWords.basketball });
  const sway = ctx.lv(ctx.opts.move || [0]);
  if (sway) swayLoop(ctx, c.hoops[0], play.state, (t) => 0.5 + Math.sin(t / 1600) * sway);
  return play.done;
}
