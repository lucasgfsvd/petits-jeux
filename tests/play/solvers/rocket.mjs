// Rocket (js/mechanics/rocket.js): put the four loose parts on the rocket
// (one tapped, the next dragged onto it, by turns), tap the astronaut, the
// pump and the big red button, then in space touch three things and the 🌍
// to fly home. The stars way: carry the rocket onto the glowing star
// (ctx.hintTarget), or touch the star so the rocket flies to it, by turns.
// The countdown, flight and landing take a while.
export const timeout = 60000;

export async function step(hand) {
  const ship = await hand.one('.rs-ship');
  if (ship) {
    const star = await hand.hint();
    if (!star) return;
    const n = (hand.state.stars = (hand.state.stars || 0) + 1);
    if (n % 2) await hand.drag(ship, star, { steps: 10 });
    else await hand.tap(star);
    await hand.sleep(500);
    return;
  }
  const part = await hand.one('.rk-part.loose:not(.busy)');
  if (part) {
    const n = (hand.state.parts = (hand.state.parts || 0) + 1);
    if (n % 2) await hand.tap(part);
    else await hand.drag(part, await hand.one('.rk-rocket'), { steps: 10 });
    return;
  }
  const things = await hand.all('.rk-thing');
  if (things.length) {
    const met = (hand.state.met = hand.state.met || 0);
    if (met < 3 && things[met]) {
      await hand.tap(things[met]);
      hand.state.met = met + 1;
      return;
    }
    await hand.tap(await hand.one('.rk-home'));
    return;
  }
  // astronaut, pump, launch button (the hint is stale or gone otherwise)
  if (await hand.one('.rk-astro:not(.walk-in), .rk-pump, .rk-go')) await hand.tap(await hand.hint());
}
