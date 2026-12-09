// The generic solver: tap the element the game would make glow as the answer
// (ctx.hintTarget). Covers choose() cards, find-it scenes, tap-in-order,
// calendars, crowns, bushes… any mechanic that keeps hintTarget current.
export async function step(hand) {
  await hand.tap(await hand.hint());
}

// Answers a child can tap, in the mechanics this solver plays.
const ANSWERS = ['.choices .card', '.sk-obj', '.ord-bubble', '.ord-size', '.ino-card', '.cal-cell',
  '.tr-crown', '.yw-month', '.ci-shape', '.hide-spot'].join(', ');

/** Tap an answer that is not the glowing one (when the mechanic has such answers). */
export async function wrong(hand) {
  const hint = await hand.hint();
  if (!hint) return false;
  for (const el of await hand.all(ANSWERS)) {
    if (await el.evaluate((a, h) => a === h || a.contains(h) || h.contains(a), hint)) continue;
    if (await hand.tap(el)) return true;
  }
  return false;
}
