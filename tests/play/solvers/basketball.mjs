// Basketball (js/mechanics/basketball/*): every mode is the same throw. Put a
// finger on the ball, push it up toward a hoop and only let go once the dotted
// path turns gold (the game's own "it goes in" sign); if it never does, slide
// back to where the finger came down and let go (no throw). The hippo only
// takes a fruit while its mouth is open, so wait until it has just opened.
// The flying hoop moves: aim at where it is now, again on every try.
import { menus, box } from './sports-kit.mjs';

export const timeout = 120000;

const G = 2.4; // court heights per s² (basketball/aim.js)
const K = 6.5; // throw speed per court height of gesture
const MAX = 0.38; // longest gesture that counts

/** Where the ball can drop in, in client px: each rim's opening (the hippo's mouth). */
const openings = (hand) => hand.page.evaluate(() => {
  const hp = document.querySelector('.game .hp');
  const els = hp ? [hp] : [...document.querySelectorAll('.game .bb-rim')];
  return els.map((el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: hp ? r.top + r.height / 2 : r.top };
  });
});

/** The ball's centre once it has stopped moving (null while it flies or is hidden). */
async function restingBall(hand) {
  const a = await box(hand, '.bb-ball');
  await hand.sleep(80);
  const b = await box(hand, '.bb-ball');
  if (!a || !b || Math.hypot(a.cx - b.cx, a.cy - b.cy) > 1) return null;
  return b;
}

/** The finger gesture (px) that throws from (x0, y0) down through (hx, hy), peaking `lift` court heights above it. */
function gesture(x0, y0, hx, hy, H, lift) {
  const d = (y0 - hy) / H;
  const vy = -Math.sqrt(2 * G * (d + lift));
  const t = (-vy + Math.sqrt(vy * vy - 2 * G * d)) / G;
  const vx = (hx - x0) / (H * t);
  if (!(Math.hypot(vx, vy) <= K * MAX)) return null; // too far for one throw (or no way up)
  return { dx: (vx / K) * H, dy: (vy / K) * H };
}

/** Wait (in the page) until the hippo's mouth shuts and opens again. */
const mouthJustOpened = (hand) => hand.page.evaluate(() => new Promise((ok) => {
  const hp = document.querySelector('.game .hp');
  let shut = false;
  const end = Date.now() + 6000;
  const look = () => {
    if (!hp?.isConnected || Date.now() > end) return ok(false);
    if (hp.classList.contains('shut')) shut = true;
    else if (shut) return ok(true);
    setTimeout(look, 25);
  };
  look();
}));

export async function step(hand) {
  if (await menus(hand)) return;
  const court = await box(hand, '.bb-court');
  if (!court) return hand.tap(await hand.hint());
  const ball = await restingBall(hand);
  if (!ball) return;
  if ((await hand.one('.hp')) && !(await mouthJustOpened(hand))) return;

  const m = hand.page.mouse;
  const down = { x: ball.cx, y: ball.cy };
  await m.move(down.x, down.y);
  await m.down();
  await m.move(down.x, down.y - 20, { steps: 2 }); // picked up: the dots appear
  const H = court.height;
  let good = false;
  for (const lift of [0.12, 0.08, 0.18, 0.05, 0.26]) {
    // the nearest hoop first: a long throw may clip another hoop's rim on the way
    for (const o of (await openings(hand)).sort((a, b) => Math.abs(a.x - ball.cx) - Math.abs(b.x - ball.cx))) {
      const g = gesture(ball.cx, ball.cy, o.x, o.y, H, lift);
      if (!g) continue;
      await m.move(down.x + g.dx, down.y + g.dy, { steps: 2 });
      good = await hand.page.evaluate(() => !!document.querySelector('.game .bb-aim.good'));
      if (good) break;
    }
    if (good) break;
  }
  if (!good) await m.move(down.x, down.y, { steps: 3 }); // back home: no throw
  await m.up();
  await hand.sleep(good ? 600 : 100);
}
