// The throwing game every basketball mode shares: flick the ball up; it flies
// to the hoop it was aimed at (generous for small hands, pulled in when close),
// swishes in or clanks off the rim. Runs until `goal` baskets.
// Hooks: tol (aim tolerance), accept(hoop) (e.g. the hippo's mouth is open),
// onIn(hoop, n), onOut(hoop), nextBall() (the next thing to throw), kinds (surprises).
import { sleep } from '../../core/ui.js';
import { word } from '../../core/i18n.js';
import { sparkle, confetti } from '../../core/celebrate.js';
import { sportsPhrase } from '../../data/phrases-sports.js';
import { sports } from '../sports/sounds.js';
import { flickZone, hits } from '../sports/swipe.js';
import { placeBall, arc } from './court.js';
import { surprise, afterShot } from './surprise.js';

export const HOME = { x: 0.5, y: 0.8 };

export function playThrows(ctx, c, { goal = 5, tol = 0.12, accept, onIn, onOut, nextBall, kinds, ballWord } = {}) {
  const state = { busy: false, baskets: 0 };
  placeBall(c.ball, HOME.x, HOME.y);
  let thing = nextBall?.() || null; // a word to say for the thrown thing
  let fx = {};
  const done = new Promise((resolve) => {
    flickZone(c.court, { left: 0, top: 50, width: 100, height: 50 }, {
      enabled: () => !state.busy,
      onTap: (p) => {
        if (hits(c.ball, p)) ctx.say(word(thing || ballWord));
        else if (c.me && hits(c.me, p)) ctx.say(word(c.team.animal));
      },
      onFlick: async ({ dx, dy }) => {
        if (dy > -30) return;
        state.busy = true;
        await shoot(dx / -dy);
        if (!ctx.alive) return;
        if (state.baskets >= goal) { confetti(50); resolve(); return; }
        fx = await surprise(ctx, c, 0.25, kinds);
        thing = nextBall?.() || null;
        state.busy = false;
      },
    });
  });
  return { state, done };

  async function shoot(slope) {
    const r = c.court.getBoundingClientRect();
    const aim = (hp) => HOME.x + slope * ((HOME.y - hp.rimY) * r.height) / r.width;
    const hoop = c.hoops.reduce((a, b) => (Math.abs(aim(b) - b.x) / b.w < Math.abs(aim(a) - a.x) / a.w ? b : a));
    let tx = aim(hoop);
    const off = tx - hoop.x;
    const aimOk = Math.abs(off) < tol * (hoop.w / 0.26);
    if (aimOk) tx = hoop.x + off * 0.3; // help it in
    sports.kick();
    c.me?.animate([{ translate: '0 0' }, { translate: '0 -18%' }, { translate: '0 0' }], { duration: 400 });
    const y1 = hoop.rimY - 0.04;
    await arc(c.ball, { x0: HOME.x, y0: HOME.y, x1: tx, y1, lift: 0.18, ms: 800 }, () => ctx.alive);
    if (!ctx.alive) return;
    const inIt = aimOk && (accept ? accept(hoop) : true);
    if (inIt) {
      state.baskets += 1;
      sports.swish();
      hoop.net.classList.remove('swish');
      void hoop.net.offsetWidth;
      hoop.net.classList.add('swish');
      await arc(c.ball, { x0: tx, y0: y1, x1: hoop.x, y1: hoop.rimY + 0.14, lift: 0, ms: 300, s0: 0.55, s1: 0.5 }, () => ctx.alive);
      c.score.children[state.baskets - 1].textContent = fx.melon ? '🍉' : c.ballEmoji;
      sparkle(hoop.el, 12);
      await afterShot(ctx, c, fx);
      await (onIn ? onIn(hoop, state.baskets) : ctx.say(sportsPhrase('basket', state.baskets)));
    } else {
      sports.clank();
      const away = tx < hoop.x ? -0.25 : 0.25;
      await arc(c.ball, { x0: tx, y0: y1, x1: tx + away, y1: 0.85, lift: 0.06, ms: 650, s0: 0.55, s1: 0.9 }, () => ctx.alive);
      sports.bounce();
      await afterShot(ctx, c, fx);
      await (onOut ? onOut(hoop, aimOk) : ctx.say(sportsPhrase('rim')));
    }
    fx = {};
    await sleep(500);
    if (!ctx.alive) return;
    c.ball.textContent = c.ballEmoji;
    placeBall(c.ball, HOME.x, HOME.y);
  }
}
