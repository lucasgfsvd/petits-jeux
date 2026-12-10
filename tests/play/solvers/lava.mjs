// Floor is lava (js/mechanics/lava.js), played like a child: look at what
// glows (ctx.hintTarget: the thing to climb on next) and either touch it or
// carry the animal onto it — turn about, so both ways are tested. Small
// world: the next animal still on the rug; big world: the one animal, while
// it is not busy dancing or hopping. Wrong (big world): touch a thing two
// hops ahead — the animal falls short into the lava, dances, comes back.
export const timeout = 45000;

const big = (hand) => hand.page.evaluate(() => !!window.__pj.ctx?.opts.big);

export async function step(hand) {
  const hint = await hand.hint();
  if (!hint) return hand.sleep(250);
  hand.state.k = (hand.state.k || 0) + 1;
  const isBig = await big(hand);
  const hero = await hand.one(isBig ? '.lava-hero:not(.hot)' : '.k-rug .lava-hero');
  if (hero && hand.state.k % 2 === 0) await hand.drag(hero, hint, { steps: 10 });
  else await hand.tap(hint);
  return hand.sleep(isBig ? 700 : 500);
}

export async function wrong(hand) {
  if (!(await big(hand))) return false; // the small world has no wrong move: any glowing thing is right
  const hero = await hand.one('.lava-hero');
  if (!hero) return false;
  const at = Number(await hero.evaluate((el) => el.dataset.at || 0));
  const far = await hand.one(`.lava-spot[data-i="${at + 2}"]`);
  return far ? hand.tap(far) : false;
}
