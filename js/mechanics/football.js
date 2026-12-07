// ⚽ Penalties: swipe the ball toward the goal; the bear goalkeeper slides
// left and right. Five shots per round; goals are counted aloud.
// opts: goalW [per level], keeper [per level: speed], save [per level: chance to save a reachable shot]
import { sleep } from '../core/ui.js';
import { word } from '../core/i18n.js';
import { confetti } from '../core/celebrate.js';
import { sportsPhrase, sportsWords } from '../data/phrases-sports.js';
import { sports } from './sports/sounds.js';
import { buildPitch } from './football/scene.js';

export function round(ctx) {
  const o = ctx.opts;
  const goalW = ctx.lv(o.goalW || [0.6]);
  const kSpeed = ctx.lv(o.keeper || [1]);
  const saveP = ctx.lv(o.save || [0.3]);
  const s = buildPitch(goalW);
  ctx.stage.append(s.pitch);
  ctx.ask(() => sportsPhrase('kickIt'));

  let shot = 0;
  let goals = 0;
  let busy = false;
  let keeperX = 0.5; // fraction of the pitch width
  let t0 = performance.now();
  let frozen = false;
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
    let start = null;
    s.pitch.addEventListener('pointerdown', (e) => {
      if (busy) return;
      e.preventDefault();
      start = { x: e.clientX, y: e.clientY };
    });
    s.pitch.addEventListener('pointerup', async (e) => {
      if (!start || busy) return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      start = null;
      if (dy > -30) { // a tap: the ball says its name
        if (Math.hypot(dx, dy) < 15 && e.target.closest('.fb-ball')) ctx.say(word(sportsWords.ball));
        return;
      }
      busy = true;
      await shoot(dx, dy);
      busy = false;
      if (shot >= 5) {
        await sleep(600);
        await ctx.say(sportsPhrase('goalsTotal', goals));
        if (goals) confetti(40);
        resolve();
      }
    });
  });

  async function shoot(dx, dy) {
    const r = s.pitch.getBoundingClientRect();
    const bx = 0.5;
    const by = 0.78;
    const gy = 0.3; // where the ball crosses the goal
    let tx = bx + (dx / r.width) * ((by - gy) / (-dy / r.height));
    tx = Math.max(0.05, Math.min(0.95, tx));
    const inGoal = Math.abs(tx - 0.5) < goalW / 2 - 0.02;
    const reach = Math.abs(tx - keeperX) < goalW * 0.3;
    const saved = inGoal && reach && Math.random() < saveP;
    sports.kick();
    frozen = true;
    // the keeper dives: toward the ball when he saves it, the other way when not
    const diveTo = saved ? tx : (tx > keeperX ? keeperX - 0.12 : keeperX + 0.12);
    s.keeper.classList.add(diveTo < keeperX ? 'dive-l' : 'dive-r');
    s.keeper.animate([{ left: `${keeperX * 100}%` }, { left: `${diveTo * 100}%` }], { duration: 450, fill: 'forwards', easing: 'ease-out' });
    const endY = saved ? 0.3 : inGoal ? 0.22 : 0.15;
    const anim = s.ball.animate([
      { left: '50%', top: `${by * 100}%`, transform: 'translate(-50%,-50%) scale(1) rotate(0)' },
      { left: `${tx * 100}%`, top: `${endY * 100}%`, transform: 'translate(-50%,-50%) scale(.55) rotate(540deg)' },
    ], { duration: 550, easing: 'ease-out', fill: 'forwards' });
    await anim.finished.catch(() => {});
    const mark = s.shots.children[shot];
    shot += 1;
    if (saved) {
      mark.textContent = '🧤';
      sports.aww();
      ctx.say(sportsPhrase('saved'));
    } else if (inGoal) {
      goals += 1;
      mark.textContent = '⚽';
      s.goal.classList.add('ripple');
      s.crowd.classList.add('cheer');
      sports.cheer();
      confetti(24);
      ctx.say(sportsPhrase('goal', goals));
    } else {
      mark.textContent = '💨';
      sports.aww();
      ctx.say(sportsPhrase('wide'));
    }
    await sleep(1500);
    if (!ctx.alive) return;
    s.goal.classList.remove('ripple');
    s.crowd.classList.remove('cheer');
    s.keeper.classList.remove('dive-l', 'dive-r');
    s.keeper.getAnimations().forEach((a) => a.cancel());
    anim.cancel();
    frozen = false;
    t0 = performance.now() - Math.random() * 2000;
  }
}
