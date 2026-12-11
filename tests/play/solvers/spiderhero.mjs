// Super Araignée (js/mechanics/spiderhero.js), played like a child: look at
// the thief to catch now (ctx.hintTarget: the named one, or the nearest) and
// either drag the hero onto it or tap it (the hero swings there) — turn
// about, so both ways are tested. Wrong (the big world's naming rounds): tap
// another thief, which hops aside — "pas moi !" — and is not caught.
export const timeout = 60000;

export async function step(hand) {
  const hint = await hand.hint();
  if (!hint) return hand.sleep(250);
  hand.state.k = (hand.state.k || 0) + 1;
  const hero = await hand.one('.sh-hero');
  // the hero takes no touch of its own: a drag from it starts on the city under it
  const from = hero && await hero.evaluate((el) => { const b = el.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
  if (from && hand.state.k % 2 === 0) await hand.drag(from, hint, { steps: 12 });
  else await hand.tap(hint);
  return hand.sleep(700);
}

export async function wrong(hand) {
  const other = await hand.one('.sh-vil:not(.wanted):not(.wrapped)');
  const named = await hand.one('.sh-vil.wanted');
  if (!named || !other) return false; // catch-them-all rounds: every thief is right
  return hand.tap(other);
}
