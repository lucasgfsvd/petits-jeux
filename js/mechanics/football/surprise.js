// Funny surprises on the football pitch, before a shot (about one shot in
// four): a dog steals the ball and brings it back, a hen crosses the pitch,
// the ball turns into a watermelon, the keeper slips on his bottom, a gust of wind.
// surprise() plays the event and returns its effect on the next shot.
import { h, sleep, pickOne } from '../../core/ui.js';
import { sportsPhrase } from '../../data/phrases-sports.js';
import { funny } from '../sports/funny.js';

const actor = (s, e, x, y) => {
  const el = h('div', { class: 'fb-actor', style: { left: `${x}%`, top: `${y}%` } }, e);
  s.pitch.append(el);
  return el;
};
const walk = (el, frames, ms) => el.animate(frames.map(([x, y, flip]) => ({ left: `${x}%`, top: `${y}%`, transform: `translate(-50%,-50%) scaleX(${flip || 1})` })),
  { duration: ms, fill: 'forwards' }).finished.catch(() => {});

const EVENTS = {
  async dog(ctx, s) {
    const dog = actor(s, '🐕', -10, 80);
    funny.bark();
    ctx.say(sportsPhrase('dogBall'));
    await walk(dog, [[-10, 80, -1], [44, 80, -1]], 1200);
    s.ball.style.visibility = 'hidden';
    dog.textContent = '🐕⚽';
    await walk(dog, [[44, 80, -1], [80, 60, -1], [60, 50, 1], [20, 66, 1], [44, 80, -1]], 2600);
    dog.textContent = '🐕';
    s.ball.style.visibility = '';
    funny.bark();
    await ctx.say(sportsPhrase('dogBack'));
    await walk(dog, [[44, 80, -1], [115, 80, -1]], 1000);
    dog.remove();
    return {};
  },
  async hen(ctx, s) {
    const hen = actor(s, '🐔', 108, 58);
    funny.cluck();
    ctx.say(sportsPhrase('hen'));
    await walk(hen, [[108, 58], [70, 56], [55, 60], [30, 56], [-10, 58]], 3200);
    hen.remove();
    return {};
  },
  async melon(ctx, s) {
    funny.slide(true);
    s.ball.textContent = '🍉';
    await ctx.say(sportsPhrase('melon'));
    return { melon: true };
  },
  async slip(ctx, s) {
    return { slip: true }; // played when the ball is kicked: see slipNow()
  },
  async wind(ctx, s) {
    const leaves = actor(s, '🍃🍂🍃', -15, 55);
    funny.whoosh();
    ctx.say(sportsPhrase('wind'));
    await walk(leaves, [[-15, 55], [50, 45], [115, 35]], 1600);
    leaves.remove();
    return { curve: pickOne([-0.18, 0.18]) };
  },
};

/** Maybe play a surprise (chance 0…1); returns { melon, slip, curve }. */
export async function surprise(ctx, s, chance = 0.25, kinds = Object.keys(EVENTS)) {
  if (Math.random() >= chance || !ctx.alive) return {};
  return EVENTS[pickOne(kinds)](ctx, s);
}

/** The keeper slips on his bottom as the ball comes. */
export function slipNow(ctx, s) {
  funny.slide();
  s.keeper.classList.add('slip');
  setTimeout(() => { funny.thud(); if (ctx.alive) ctx.say(sportsPhrase('slip')); }, 450);
}

/** After a watermelon shot: splat, then the ball is a ball again. */
export async function splat(ctx, s) {
  funny.splat();
  s.ball.textContent = '💥🍉';
  await ctx.say(sportsPhrase('splat'));
  await sleep(300);
  s.ball.textContent = s.ballEmoji;
}

/** Put the keeper back on his feet. */
export function standUp(s) {
  s.keeper.classList.remove('slip', 'dive-l', 'dive-r');
}
