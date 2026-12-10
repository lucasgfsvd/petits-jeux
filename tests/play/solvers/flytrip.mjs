// My trip by plane (js/mechanics/flytrip.js), played like a child: tap the
// glowing thing (the destination picture; in the big world the named one of
// two, then the three things to discover), or, when the game shows a slide
// (ctx.how: the plane along the dotted line), slide the plane along those
// points with the finger down. Flights, landings and stamps take a while.
export const timeout = 60000;

/** The slide the game would show now: points on screen, or null. */
const slide = (hand) => hand.ctx((c) => {
  const how = typeof c.how === 'function' ? c.how() : c.how;
  return how?.move === 'swipe' ? how.points.map((p) => ({ x: p.x, y: p.y })) : null;
});

export async function step(hand) {
  const hint = await hand.hint();
  if (hint && await hand.tap(hint)) { await hand.sleep(300); return; }
  const points = await slide(hand);
  if (points?.length) {
    await hand.stroke(points, { steps: 4 });
    await hand.sleep(300);
    return;
  }
  await hand.sleep(400); // flying, landing or stamping: watch
}

/** Big world: tap the destination that was not named (it must not take off). */
export async function wrong(hand) {
  const hint = await hand.hint();
  if (!hint) return false;
  for (const el of await hand.all('.ft-dest')) {
    if (await el.evaluate((a, h) => a === h, hint)) continue;
    if (await hand.tap(el)) return true;
  }
  return false;
}
