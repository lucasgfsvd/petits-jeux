// 👫 Two players on one iPad: one flicks the ball from the bottom, the other
// slides a finger along the top to move the goalkeeper. Three shots each,
// then they swap. Both are congratulated with their scores at the end.
import { h, sleep, pickOne } from '../../core/ui.js';
import { word } from '../../core/i18n.js';
import { makeDraggable } from '../../core/grab.js';
import { confetti, sparkle } from '../../core/celebrate.js';
import { sportsPhrase } from '../../data/phrases-sports.js';
import { sports } from '../sports/sounds.js';
import { PLAYERS, playerEl } from '../sports/team.js';
import { flickZone } from '../sports/swipe.js';
import { buildPitch, celebrate, kickBall, aimAt } from './scene.js';
import { surprise, slipNow, splat, standUp } from './surprise.js';

const PER_PLAYER = 3;

export function duel(ctx, team) {
  const goalW = 0.62;
  const other = { animal: pickOne(PLAYERS.filter((a) => a !== team.animal)), kit: { hex: '#fafafa' } };
  const players = [{ ...team, goals: 0 }, { ...other, goals: 0 }];
  const s = buildPitch(goalW, { ball: team.ball.e, shots: PER_PLAYER * 2 });
  const shooterEl = h('div', { style: { position: 'absolute', left: '30%', top: '76%', transform: 'translate(-50%,-50%)' } });
  s.pitch.append(shooterEl);
  ctx.stage.append(s.pitch);

  let turn = 0; // shots taken
  let keeperX = 0.5;
  let busy = false;
  let fx = {};
  const shooter = () => players[turn < PER_PLAYER ? 0 : 1];
  const goalie = () => players[turn < PER_PLAYER ? 1 : 0];
  const dress = () => {
    s.keeper.firstChild.replaceWith(playerEl(goalie().animal, goalie().kit));
    shooterEl.replaceChildren(playerEl(shooter().animal, shooter().kit));
  };
  dress();
  const moveKeeper = (p) => {
    if (busy) return;
    const r = s.pitch.getBoundingClientRect();
    keeperX = Math.max(0.5 - goalW / 2 + 0.05, Math.min(0.5 + goalW / 2 - 0.05, (p.x - r.left) / r.width));
    s.keeper.style.left = `${keeperX * 100}%`;
  };
  const top = h('div', { style: { position: 'absolute', left: 0, top: '9%', width: '100%', height: '36%', zIndex: 6 } });
  s.pitch.append(top);
  makeDraggable(top, { mode: 'none', onMove: (_, p) => moveKeeper(p), onTap: (_, p) => moveKeeper(p) });

  ctx.ask(() => (turn ? sportsPhrase('yourTurn', word(shooter().animal)) : sportsPhrase('duelIntro')));

  return new Promise((resolve) => {
    flickZone(s.pitch, { left: 0, top: 45, width: 100, height: 55 }, {
      enabled: () => !busy,
      onFlick: async ({ dx, dy }) => {
        if (dy > -30) return;
        busy = true;
        await shoot(aimAt(s.pitch, dx, dy));
        if (!ctx.alive) return;
        if (turn === PER_PLAYER * 2) {
          const [a, b] = players;
          await ctx.say(sportsPhrase('duelEnd', word(a.animal), a.goals, word(b.animal), b.goals));
          confetti(50);
          resolve();
          return;
        }
        if (turn === PER_PLAYER) {
          sports.whistle();
          dress();
          await ctx.say(sportsPhrase('swap'));
        }
        fx = await surprise(ctx, s, 0.25, ['hen', 'melon', 'slip', 'wind']);
        await ctx.say(sportsPhrase('yourTurn', word(shooter().animal)));
        busy = false;
      },
    });
  });

  async function shoot(tx) {
    sports.kick();
    if (fx.slip) slipNow(ctx, s);
    const inGoal = Math.abs(tx - 0.5) < goalW / 2 - 0.02;
    const anim = kickBall(s.ball, { x1: tx, y1: 0.26, ms: 900, curve: fx.curve || 0 });
    await anim.finished.catch(() => {});
    if (!ctx.alive) return;
    const saved = !fx.slip && inGoal && Math.abs(tx - keeperX) < 0.11;
    const mark = s.shots.children[turn];
    turn += 1;
    if (fx.melon) await splat(ctx, s);
    if (saved) {
      mark.textContent = '🧤';
      sparkle(s.keeper, 12);
      sports.cheer();
      await ctx.say(sportsPhrase('saved'));
    } else if (inGoal) {
      const p = players[turn <= PER_PLAYER ? 0 : 1];
      p.goals += 1;
      mark.textContent = p.animal.e;
      celebrate(s);
      sports.cheer();
      await ctx.say(sportsPhrase('goal', p.goals));
    } else {
      mark.textContent = '💨';
      sports.aww();
      await ctx.say(sportsPhrase('wide'));
    }
    fx = {};
    await sleep(500);
    celebrate(s, false);
    standUp(s);
    anim.cancel();
  }
}
