// ⚽ Penalties: flick the ball toward the goal; the goalkeeper slides left and
// right. Five shots; goals are counted aloud. Sometimes a surprise.
import { h, sleep, pickOne } from '../../core/ui.js';
import { word } from '../../core/i18n.js';
import { confetti } from '../../core/celebrate.js';
import { sportsPhrase } from '../../data/phrases-sports.js';
import { allAnimals } from '../../data/words-living.js';
import { sports } from '../sports/sounds.js';
import { playerEl } from '../sports/team.js';
import { flickZone, hits } from '../sports/swipe.js';
import { buildPitch, celebrate, kickBall, aimAt } from './scene.js';
import { surprise, slipNow, splat, standUp } from './surprise.js';

const KEEPERS = ['bear', 'elephant', 'hippo', 'penguin', 'koala'].map((id) => allAnimals.find((a) => a.id === id));

export function penalty(ctx, team) {
  const o = ctx.opts;
  const goalW = ctx.lv(o.goalW || [0.6]);
  const kSpeed = ctx.lv(o.keeper || [1]);
  const saveP = ctx.lv(o.save || [0.3]);
  const rival = pickOne(KEEPERS.filter((a) => a !== team.animal));
  const s = buildPitch(goalW, { keeper: rival.e, keeperWord: rival, ball: team.ball.e });
  const me = playerEl(team.animal, team.kit);
  me.style.cssText += 'position:absolute;left:30%;top:74%;transform:translate(-50%,-50%)';
  s.pitch.append(me);
  ctx.stage.append(s.pitch);
  ctx.ask(() => sportsPhrase('kickIt'));

  let shot = 0;
  let goals = 0;
  let busy = false;
  let keeperX = 0.5;
  let t0 = performance.now();
  let frozen = false;
  let fx = {};
  const slide = (now) => {
    if (!ctx.alive) return;
    if (!frozen) {
      keeperX = 0.5 + Math.sin(((now - t0) / 1000) * kSpeed * 1.6) * goalW * 0.36;
      s.keeper.style.left = `${keeperX * 100}%`;
    }
    requestAnimationFrame(slide);
  };
  requestAnimationFrame(slide);

  return new Promise((resolve) => {
    flickZone(s.pitch, { left: 0, top: 45, width: 100, height: 55 }, {
      enabled: () => !busy,
      // touching the ball kicks it (somewhere in the goal), never names it
      onTap: (p) => { if (hits(s.ball, p) || hits(me, p)) fire((Math.random() - 0.5) * 160, -220); },
      onFlick: ({ dx, dy }) => { if (dy <= -30) fire(dx, dy); },
    });
    async function fire(dx, dy) {
      if (busy) return;
      busy = true;
      await shoot(dx, dy);
      if (shot >= 5) { // the round is over: no sixth shot (busy stays set)
        await sleep(600);
        await ctx.say(sportsPhrase('goalsTotal', goals));
        if (goals) confetti(40);
        resolve();
        return;
      }
      if (ctx.alive) fx = await surprise(ctx, s, 0.3);
      busy = false;
    }
  });

  async function shoot(dx, dy) {
    const tx = aimAt(s.pitch, dx, dy);
    const inGoal = Math.abs(tx - 0.5) < goalW / 2 - 0.02;
    const reach = Math.abs(tx - keeperX) < goalW * 0.3;
    const saved = !fx.slip && inGoal && reach && Math.random() < saveP;
    sports.kick();
    me.animate([{ rotate: '0deg' }, { rotate: '-25deg' }, { rotate: '0deg' }], { duration: 300 });
    frozen = true;
    if (fx.slip) slipNow(ctx, s);
    else {
      const diveTo = saved ? tx : (tx > keeperX ? keeperX - 0.12 : keeperX + 0.12);
      s.keeper.classList.add(diveTo < keeperX ? 'dive-l' : 'dive-r');
      s.keeper.animate([{ left: `${keeperX * 100}%` }, { left: `${diveTo * 100}%` }], { duration: 450, fill: 'forwards', easing: 'ease-out' });
    }
    const anim = kickBall(s.ball, { x1: tx, y1: saved ? 0.3 : inGoal ? 0.22 : 0.15, curve: fx.curve || 0 });
    await anim.finished.catch(() => {});
    if (!ctx.alive) return;
    const mark = s.shots.children[shot];
    shot += 1;
    if (fx.melon) await splat(ctx, s);
    if (saved) {
      mark.textContent = '🧤';
      sports.aww();
      ctx.say(sportsPhrase('saved'));
    } else if (inGoal) {
      goals += 1;
      mark.textContent = s.ballEmoji;
      celebrate(s);
      sports.cheer();
      confetti(24);
      ctx.say(sportsPhrase('goal', goals));
    } else {
      mark.textContent = '💨';
      sports.aww();
      ctx.say(sportsPhrase('wide'));
    }
    fx = {};
    await sleep(1500);
    if (!ctx.alive) return;
    celebrate(s, false);
    standUp(s);
    s.keeper.getAnimations().forEach((a) => a.cancel());
    anim.cancel();
    frozen = false;
    t0 = performance.now() - Math.random() * 2000;
  }
}
