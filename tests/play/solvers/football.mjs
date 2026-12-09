// Football (js/mechanics/football/*): pick the bouncing "how to play" tile,
// then play the chosen game like a child would —
//   penalty / duel: flick the ball up toward the goal (beside the keeper);
//   targets: flick the ball at the target the game asks for (the glowing one);
//   keeper: touch the side of the goal the ball is shot to (as it flies);
//   dribble: push the ball through each gate in turn, then into the goal.
// A round is five shots (six in the duel) plus surprises, so rounds are long.
import { menus, flick, box, boxes } from './sports-kit.mjs';

export const timeout = 90000;

export async function step(hand) {
  if (await menus(hand)) return;
  const pitch = await box(hand, '.fb-pitch');
  if (!pitch) return hand.tap(await hand.hint()); // anything else: what the game would make glow
  const at = (fx, fy) => ({ x: pitch.left + pitch.width * fx, y: pitch.top + pitch.height * fy });

  if (await hand.one('.fbk-side')) return hand.tap(await hand.hint()); // keeper: ignored until the shot is on its way
  const gates = await boxes(hand, '.fbd-gate');
  if (gates.length) return dribble(hand, gates);

  // the flick zone reads the direction from where the ball sits (0.5, 0.78)
  const from = at(0.5, 0.78);
  const want = await hand.hint();
  const ring = (await hand.one('.fbt')) && want ? await want.boundingBox() : null;
  if (ring) return flick(hand, from, { x: ring.x + ring.width / 2, y: ring.y + ring.height / 2 });
  hand.state.side = -(hand.state.side || 1); // left, then right: away from a keeper in the middle
  return flick(hand, from, at(0.5 + 0.17 * hand.state.side, 0.3));
}

/** One push through every gate still to pass, then into the goal. */
async function dribble(hand, gates) {
  const ball = await box(hand, '.fb-ball');
  const goal = await box(hand, '.fb-goal');
  if (!ball || !goal) return;
  const path = [{ x: ball.cx, y: ball.cy }];
  for (const g of gates) if (!/\bdone\b/.test(g.cls)) path.push({ x: g.cx, y: g.cy });
  path.push({ x: goal.cx, y: goal.cy });
  const m = hand.page.mouse;
  await m.move(path[0].x, path[0].y);
  await m.down();
  for (const p of path.slice(1)) {
    await m.move(p.x, p.y, { steps: 10 });
    await hand.sleep(60); // stay on the gate a moment, like a finger does
  }
  await m.up();
  await hand.sleep(400);
}
