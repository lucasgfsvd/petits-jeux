// 🧤 You are the goalkeeper: an animal striker shoots to the left, the middle
// or the right; touch that side of the goal to dive. Slow balls and a shadow
// showing where it goes at the first level. Five shots, saves counted aloud.
import { h, sleep, pickOne } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { speakable } from '../../core/spoken.js';
import { word } from '../../core/i18n.js';
import { confetti, sparkle } from '../../core/celebrate.js';
import { sportsPhrase } from '../../data/phrases-sports.js';
import { allAnimals } from '../../data/words-living.js';
import { sports } from '../sports/sounds.js';
import { playerEl } from '../sports/team.js';
import { buildPitch, celebrate, kickBall } from './scene.js';
import { surprise, splat, standUp } from './surprise.js';

useStyle('fb-keeper-mode', `
.fbk-side { position: absolute; top: 9%; height: 40%; width: 33.4%; z-index: 6; background: transparent; border-radius: 20px; }
.fbk-side:active { background: rgba(255,255,255,.18); }
.fbk-shadow { position: absolute; transform: translate(-50%, -50%); width: 12vmin; height: 12vmin; border-radius: 50%; border: 6px dashed #fff; opacity: .9; animation: hint .6s infinite; z-index: 1; }
.fbk-striker { position: absolute; left: 50%; top: 88%; transform: translate(-50%, -50%); z-index: 2; }
`);

const LANES = [0.3, 0.5, 0.7];
const STRIKERS = ['bear', 'elephant', 'monkey', 'hippo', 'tiger', 'koala'].map((id) => allAnimals.find((a) => a.id === id));

export function keeper(ctx, team) {
  const ms = ctx.lv([1900, 1500, 1200]);
  const showShadow = ctx.level === 0;
  const s = buildPitch(0.62, { keeper: playerEl(team.animal, team.kit), keeperWord: team.animal, ball: team.ball.e });
  const striker = pickOne(STRIKERS.filter((a) => a !== team.animal));
  const st = speakable(h('div', { class: 'fbk-striker' }, playerEl(striker, { hex: '#eeeeee' })), () => word(striker));
  s.pitch.append(st);
  s.ball.style.top = '74%';
  ctx.stage.append(s.pitch);
  ctx.ask(() => sportsPhrase('keepIt'));

  let dive = null; // lane index the child chose for this shot
  const sides = LANES.map((x, i) => {
    const b = h('button', { class: 'fbk-side', style: { left: `${i * 33.3}%` } });
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (dive != null || !armed) return;
      dive = i;
      sports.kick();
      s.keeper.classList.toggle('dive-l', i === 0);
      s.keeper.classList.toggle('dive-r', i === 2);
      s.keeper.animate([{ left: '50%' }, { left: `${x * 100}%` }], { duration: 250, fill: 'forwards', easing: 'ease-out' });
    });
    s.pitch.append(b);
    return b;
  });
  let armed = false;

  return (async () => {
    await sleep(1200);
    let saves = 0;
    for (let k = 0; k < 5 && ctx.alive; k++) {
      const fx = k ? await surprise(ctx, s, 0.3, ['dog', 'hen', 'melon']) : {};
      if (!ctx.alive) return;
      const lane = Math.floor(Math.random() * 3);
      ctx.hintTarget = sides[lane];
      const shadow = showShadow ? h('div', { class: 'fbk-shadow', style: { left: `${LANES[lane] * 100}%`, top: '30%' } }) : null;
      if (shadow) s.pitch.append(shadow);
      dive = null;
      armed = true;
      st.animate([{ top: '96%' }, { top: '88%' }], { duration: 500 });
      await sleep(500);
      sports.kick();
      const anim = kickBall(s.ball, { x0: 0.5, y0: 0.74, x1: LANES[lane], y1: 0.3, ms, s1: 0.6 });
      await anim.finished.catch(() => {});
      armed = false;
      shadow?.remove();
      if (!ctx.alive) return;
      const mark = s.shots.children[k];
      if (dive === lane) {
        saves += 1;
        mark.textContent = '🧤';
        if (fx.melon) await splat(ctx, s);
        sports.cheer();
        sparkle(s.keeper, 12);
        ctx.say(sportsPhrase('stopped', saves));
      } else {
        mark.textContent = '⚽';
        anim.cancel();
        kickBall(s.ball, { x0: LANES[lane], y0: 0.3, x1: LANES[lane], y1: 0.2, ms: 250, s1: 0.5 });
        celebrate(s);
        sports.aww();
        if (fx.melon) await splat(ctx, s);
        ctx.say(sportsPhrase('letIn'));
      }
      await sleep(1700);
      if (!ctx.alive) return;
      celebrate(s, false);
      standUp(s);
      s.keeper.getAnimations().forEach((a) => a.cancel());
      s.ball.getAnimations().forEach((a) => a.cancel());
    }
    await ctx.say(sportsPhrase('savesTotal', saves));
    confetti(40);
  })();
}
