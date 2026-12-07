// Funny surprises on the basketball court, before a throw: the ball turns
// into a watermelon (splat!), a monkey hangs from a hoop and swings away,
// a gust of wind blows leaves across, or the ball turns bouncy (boing boing).
import { h, sleep, pickOne } from '../../core/ui.js';
import { sportsPhrase } from '../../data/phrases-sports.js';
import { funny } from '../sports/funny.js';

const actor = (c, e, x, y) => {
  const el = h('div', { class: 'bb-actor', style: { left: `${x}%`, top: `${y}%` } }, e);
  c.court.append(el);
  return el;
};
const move = (el, frames, ms) => el.animate(frames.map(([x, y, rot = 0]) => ({ left: `${x}%`, top: `${y}%`, rotate: `${rot}deg` })),
  { duration: ms, fill: 'forwards' }).finished.catch(() => {});

const EVENTS = {
  async melon(ctx, c) {
    funny.slide(true);
    c.ball.textContent = '🍉';
    await ctx.say(sportsPhrase('melon'));
    return { melon: true };
  },
  async monkey(ctx, c) {
    const hoop = pickOne(c.hoops);
    const x = hoop.x * 100;
    const y = hoop.rimY * 100 + 6;
    const m = actor(c, '🐒', x, -15);
    await move(m, [[x, -15], [x, y, -20], [x, y - 3, 20], [x, y, -20]], 1400);
    ctx.say(sportsPhrase('monkey'));
    funny.boing();
    hoop.net.classList.add('swish');
    await sleep(900);
    await move(m, [[x, y], [x + 30, y - 30, 40], [x + 60, -20, 80]], 1100);
    hoop.net.classList.remove('swish');
    m.remove();
    return {};
  },
  async wind(ctx, c) {
    const leaves = actor(c, '🍃🍂🍃', -15, 45);
    funny.whoosh();
    ctx.say(sportsPhrase('wind'));
    await move(leaves, [[-15, 45, 0], [50, 30, 180], [115, 20, 360]], 1600);
    leaves.remove();
    return {};
  },
  async boing() {
    return { boing: true }; // played after the throw: see afterShot()
  },
};

/** Maybe play a surprise before a throw; returns its effect. */
export async function surprise(ctx, c, chance = 0.25, kinds = Object.keys(EVENTS)) {
  if (Math.random() >= chance || !ctx.alive || !kinds?.length) return {};
  return EVENTS[pickOne(kinds)](ctx, c);
}

/** What a surprise does once the ball has landed (in or out). */
export async function afterShot(ctx, c, fx) {
  if (fx.melon) {
    funny.splat();
    c.ball.textContent = '💥';
    await ctx.say(sportsPhrase('splat'));
  }
  if (fx.boing) {
    for (let i = 0; i < 3; i++) funny.boing(i * 0.35);
    c.ball.animate([{ translate: '0 0' }, { translate: '0 -120px' }, { translate: '0 0' }, { translate: '0 -70px' }, { translate: '0 0' }, { translate: '0 -30px' }, { translate: '0 0' }],
      { duration: 1100, easing: 'ease-in-out' });
    await ctx.say(sportsPhrase('boing'));
  }
}
