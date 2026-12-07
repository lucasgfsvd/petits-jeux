// 🔺 Slalom: push the ball with a finger between pairs of cones (the next
// gate glows), each gate counted aloud, then into the empty goal.
import { h, sleep, pickOne } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { word } from '../../core/i18n.js';
import { speakable } from '../../core/spoken.js';
import { makeDraggable } from '../../core/grab.js';
import { confetti, sparkle } from '../../core/celebrate.js';
import { sportsPhrase, sportsWords } from '../../data/phrases-sports.js';
import { numbers } from '../../data/basics.js';
import { sports } from '../sports/sounds.js';
import { playerEl } from '../sports/team.js';
import { buildPitch, celebrate } from './scene.js';
import { surprise } from './surprise.js';

useStyle('fb-dribble', `
.fbd-gate { position: absolute; transform: translate(-50%, -50%); width: 26%; height: 9%; display: flex; justify-content: space-between; align-items: center;
  font-size: clamp(44px, 8.5vmin, 76px); border-radius: 20px; z-index: 1; }
.fbd-gate.next { background: rgba(255, 235, 59, .45); animation: hint .9s infinite; }
.fbd-gate.done { opacity: .45; }
.fbd-me { position: absolute; transform: translate(-50%, -50%); z-index: 2; pointer-events: none; transition: left .25s, top .25s; }
`);

const LAYOUTS = [
  [[0.3, 0.74], [0.7, 0.6], [0.35, 0.47]],
  [[0.7, 0.74], [0.3, 0.6], [0.62, 0.47]],
  [[0.5, 0.74], [0.25, 0.6], [0.72, 0.5]],
];

export function dribble(ctx, team) {
  const goalW = 0.5;
  const s = buildPitch(goalW, { ball: team.ball.e, shots: 3 });
  s.keeper.remove();
  s.pitch.querySelector('.fb-line').remove();
  const gates = pickOne(LAYOUTS).map(([x, y]) => {
    const el = h('div', { class: 'fbd-gate', style: { left: `${x * 100}%`, top: `${y * 100}%` } },
      speakable(h('span', {}, '🔺'), () => word(sportsWords.cone)), speakable(h('span', {}, '🔺'), () => word(sportsWords.cone)));
    s.pitch.append(el);
    return { el, x, y };
  });
  const me = playerEl(team.animal, team.kit, 'clamp(40px, 7vmin, 64px)');
  const meWrap = h('div', { class: 'fbd-me' }, me);
  s.pitch.append(meWrap);
  Object.assign(s.ball.style, { left: '50%', top: '90%', fontSize: 'clamp(54px, 10vmin, 90px)' });
  ctx.stage.append(s.pitch);

  let next = 0;
  let done = false;
  let surprised = false;
  const mark = () => {
    gates.forEach((g, i) => { g.el.classList.toggle('next', i === next); g.el.classList.toggle('done', i < next); });
    ctx.hintTarget = gates[next]?.el || s.goal;
  };
  mark();
  ctx.ask(() => sportsPhrase(next < gates.length ? 'dribbleIt' : 'toGoal'));

  return new Promise((resolve) => {
    const follow = () => {
      const b = s.ball.style;
      meWrap.style.left = b.left;
      meWrap.style.top = `calc(${b.top} + 9%)`;
    };
    follow();
    let lastKick = 0;
    makeDraggable(s.ball, {
      area: s.pitch,
      enabled: () => !done,
      onTap: () => ctx.say(word(team.ball)),
      onMove: () => {
        follow();
        if (performance.now() - lastKick > 260) { lastKick = performance.now(); sports.bounce(); }
        check();
      },
      onDrop: () => { check(); return true; },
    });

    async function check() {
      const r = s.pitch.getBoundingClientRect();
      const b = s.ball.getBoundingClientRect();
      const bx = (b.left + b.width / 2 - r.left) / r.width;
      const by = (b.top + b.height / 2 - r.top) / r.height;
      const g = gates[next];
      if (g && Math.abs(bx - g.x) < 0.1 && Math.abs(by - g.y) < 0.06) {
        next += 1;
        sports.ding();
        sparkle(g.el, 10);
        s.shots.children[next - 1].textContent = '🔺';
        mark();
        await ctx.say(word(numbers[next]));
        if (next === gates.length) ctx.say(sportsPhrase('toGoal'));
        else if (!surprised && Math.random() < 0.5) { surprised = true; surprise(ctx, s, 1, ['hen', 'wind']); }
      } else if (!g && !done && by < 0.4 && Math.abs(bx - 0.5) < goalW / 2) {
        done = true;
        celebrate(s);
        sports.cheer();
        confetti(40);
        await ctx.say(sportsPhrase('bigGoal'));
        await sleep(800);
        resolve();
      }
    }
  });
}
