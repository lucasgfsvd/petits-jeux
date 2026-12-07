// 🎯 Targets in the goal: three coloured rings, each with an animal in the
// middle. "Shoot at the red target!" or "Shoot at the frog!": colours and
// animal names. A wrong target just says what it is. Three hits per round.
import { h, sleep, sample, shuffle, pickOne } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { word } from '../../core/i18n.js';
import { speakable } from '../../core/spoken.js';
import { confetti, sparkle } from '../../core/celebrate.js';
import { sportsPhrase, colorAdj } from '../../data/phrases-sports.js';
import { colors } from '../../data/basics.js';
import { allAnimals } from '../../data/words-living.js';
import { sports } from '../sports/sounds.js';
import { funny } from '../sports/funny.js';
import { flickZone, hits } from '../sports/swipe.js';
import { buildPitch, celebrate, kickBall, aimAt } from './scene.js';
import { surprise } from './surprise.js';

useStyle('fb-targets', `
.fbt { position: absolute; top: 27%; width: 15vmin; height: 15vmin; transform: translate(-50%, -50%); border-radius: 50%; display: grid; place-items: center;
  font-size: 8vmin; border: 1.6vmin solid; box-shadow: inset 0 0 0 1.4vmin #fff; z-index: 2; transition: transform .3s, opacity .3s; }
.fbt.pop { transform: translate(-50%, -50%) scale(1.6); opacity: 0; }
`);

const XS = [0.32, 0.5, 0.68];
const ANIMALS = ['cat', 'dog', 'rabbit', 'frog', 'pig', 'lion', 'monkey', 'panda'].map((id) => allAnimals.find((a) => a.id === id));
const COLS = colors.slice(0, 7);

export function targets(ctx, team) {
  const s = buildPitch(0.66, { ball: team.ball.e, shots: 3 });
  s.keeper.remove();
  ctx.stage.append(s.pitch);
  let rings = [];
  let want = null;
  let byColour = true;
  let busy = false;
  let hit = 0;

  function newSet() {
    rings.forEach((r) => r.el.remove());
    const cs = sample(COLS, 3);
    const as = sample(ANIMALS, 3);
    rings = shuffle([0, 1, 2]).map((i, k) => {
      const c = cs[i];
      const a = as[i];
      const el = h('div', { class: 'fbt', style: { left: `${XS[k] * 100}%`, borderColor: c.hex, background: c.hex } }, a.e);
      speakable(el, () => sportsPhrase('target', colorAdj(c, true), word(a)));
      s.pitch.append(el);
      return { el, c, a, x: XS[k] };
    });
    want = pickOne(rings);
    ctx.hintTarget = want.el;
    byColour = !byColour;
    ctx.ask(() => (byColour ? sportsPhrase('aimColor', colorAdj(want.c, true)) : sportsPhrase('aimAnimal', word(want.a))));
  }

  return new Promise((resolve) => {
    flickZone(s.pitch, { left: 0, top: 45, width: 100, height: 55 }, {
      enabled: () => !busy,
      // touching the ball kicks it at one of the targets, never names it
      onTap: (p) => { if (hits(s.ball, p)) fire(pickOne(rings).x); },
      onFlick: ({ dx, dy }) => { if (dy <= -30) fire(aimAt(s.pitch, dx, dy, 0.5, 0.78, 0.27)); },
    });
    async function fire(tx) {
      if (busy) return;
      busy = true;
      const ring = rings.reduce((a, b) => (Math.abs(b.x - tx) < Math.abs(a.x - tx) ? b : a));
      const near = Math.abs(ring.x - tx) < 0.14;
      sports.kick();
      const anim = kickBall(s.ball, { x1: near ? ring.x : tx, y1: near ? 0.27 : 0.15 });
      await anim.finished.catch(() => {});
      if (!ctx.alive) return;
      if (!near) {
        sports.aww();
        await ctx.say(sportsPhrase('wide'));
      } else if (ring === want) {
        ring.el.classList.add('pop');
        sparkle(ring.el, 12);
        funny.boing();
        celebrate(s);
        sports.cheer();
        s.shots.children[hit].textContent = '🎯';
        hit += 1;
        await ctx.say(sportsPhrase('target', colorAdj(ring.c, true), word(ring.a)));
        celebrate(s, false);
      } else {
        ring.el.animate([{ rotate: '0deg' }, { rotate: '-20deg' }, { rotate: '20deg' }, { rotate: '0deg' }], { duration: 500 });
        sports.bump();
        await ctx.say(sportsPhrase('target', colorAdj(ring.c, true), word(ring.a)));
      }
      anim.cancel();
      if (!ctx.alive) return;
      if (hit >= 3) {
        confetti(40);
        await sleep(400);
        resolve();
        return;
      }
      if (ring === want) {
        await surprise(ctx, s, 0.3, ['dog', 'hen', 'wind']);
        newSet();
      } else ctx.repeat();
      busy = false;
    }
    newSet();
  });
}
