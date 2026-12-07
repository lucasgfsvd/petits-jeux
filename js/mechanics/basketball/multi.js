// 1️⃣2️⃣3️⃣ Three hoops: a low big one worth one point, a middle one worth
// two, a small high one worth three. Points added up aloud over five baskets.
import { sleep } from '../../core/ui.js';
import { sportsPhrase } from '../../data/phrases-sports.js';
import { buildCourt, makeHoop } from './court.js';
import { playThrows } from './throw.js';

const HOOPS = [{ x: 0.2, top: 0.24, w: 0.24, pts: 1 }, { x: 0.5, top: 0.13, w: 0.21, pts: 2 }, { x: 0.8, top: 0.04, w: 0.18, pts: 3 }];

export async function multi(ctx, team) {
  const hoops = HOOPS.map((o) => Object.assign(makeHoop({ ...o, label: String(o.pts), say: () => sportsPhrase('ptsWord', o.pts) }), { pts: o.pts }));
  const c = buildCourt({ hoops, ball: team.ball.e, team });
  ctx.stage.append(c.court);
  ctx.ask(() => sportsPhrase('multiAsk'));
  let total = 0;
  await playThrows(ctx, c, {
    tol: ctx.lv(ctx.opts.tol || [0.12]) * 1.1,
    ballWord: team.ball,
    onIn: (hoop) => { total += hoop.pts; return ctx.say(sportsPhrase('points', hoop.pts, total)); },
  }).done;
  await sleep(300);
  await ctx.say(sportsPhrase('pointsTotal', total));
}
